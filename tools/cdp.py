#!/usr/bin/env python3
"""Tiny Chrome DevTools Protocol client (standard library only) for local QA:
screenshots in real time, console errors, and running axe-core.

    python3 tools/cdp.py shot URL out.png [--w 1440 --h 900 --wait 3 --scroll 0 --full --reduce]
    python3 tools/cdp.py errors URL
    python3 tools/cdp.py axe URL [--axe /path/axe.min.js]
"""
import base64, json, os, socket, struct, subprocess, sys, time, urllib.request, argparse

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


class WS:
    def __init__(self, url):
        assert url.startswith("ws://")
        hostport, path = url[5:].split("/", 1)
        host, port = hostport.split(":")
        self.s = socket.create_connection((host, int(port)))
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.send((f"GET /{path} HTTP/1.1\r\nHost: {hostport}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                     f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.s.recv(1)
        self.id = 0
        self.events = []

    def _recv_exact(self, n):
        b = b""
        while len(b) < n:
            c = self.s.recv(n - len(b))
            if not c:
                raise EOFError
            b += c
        return b

    def recv(self):
        data = b""
        while True:
            h = self._recv_exact(2)
            fin, op, ln = h[0] & 0x80, h[0] & 0x0F, h[1] & 0x7F
            if ln == 126:
                ln = struct.unpack(">H", self._recv_exact(2))[0]
            elif ln == 127:
                ln = struct.unpack(">Q", self._recv_exact(8))[0]
            data += self._recv_exact(ln)
            if fin:
                return json.loads(data.decode("utf-8", "replace"))

    def send(self, method, params=None, timeout=60):
        self.id += 1
        msg = json.dumps({"id": self.id, "method": method, "params": params or {}}).encode()
        mask = os.urandom(4)
        hdr = bytes([0x81])
        n = len(msg)
        if n < 126:
            hdr += bytes([0x80 | n])
        elif n < 65536:
            hdr += bytes([0x80 | 126]) + struct.pack(">H", n)
        else:
            hdr += bytes([0x80 | 127]) + struct.pack(">Q", n)
        self.s.send(hdr + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(msg)))
        end = time.time() + timeout
        while time.time() < end:
            m = self.recv()
            if m.get("id") == self.id:
                if "error" in m:
                    raise RuntimeError(m["error"])
                return m.get("result", {})
            self.events.append(m)
        raise TimeoutError(method)

    def pump(self, seconds):
        self.s.settimeout(0.1)
        end = time.time() + seconds
        while time.time() < end:
            try:
                self.events.append(self.recv())
            except (socket.timeout, BlockingIOError):
                pass
        self.s.settimeout(None)


def launch(port=9333):
    p = subprocess.Popen([CHROME, "--headless=new", f"--remote-debugging-port={port}", "--use-angle=swiftshader",
                          "--enable-unsafe-swiftshader", "--hide-scrollbars", "--disable-gpu-vsync", "--disable-frame-rate-limit", "--no-first-run", "--no-default-browser-check",
                          f"--user-data-dir=/tmp/scout-cdp-{port}", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try:
            tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json"))
            page = [t for t in tabs if t["type"] == "page"][0]
            return p, WS(page["webSocketDebuggerUrl"].replace("localhost", "127.0.0.1"))
        except Exception:
            time.sleep(0.2)
    raise RuntimeError("chrome did not start")


def open_page(ws, url, w, h, reduce=False, wait=3.0, mobile=False, media=""):
    ws.send("Runtime.enable"); ws.send("Page.enable"); ws.send("Log.enable"); ws.send("Network.enable"); ws.send("Network.setCacheDisabled", {"cacheDisabled": True})
    ws.send("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": float(os.environ.get("CDP_DPR", "1")), "mobile": mobile})
    feats = [{"name": "prefers-reduced-motion", "value": "reduce" if reduce else "no-preference"}]
    for kv in filter(None, media.split(",")):  # e.g. prefers-reduced-transparency=reduce,prefers-contrast=more
        k, v = kv.split("="); feats.append({"name": k.strip(), "value": v.strip()})
    ws.send("Emulation.setEmulatedMedia", {"features": feats})
    ws.send("Page.navigate", {"url": url})
    ws.pump(wait)


def ev(ws, expr):
    r = ws.send("Runtime.evaluate", {"expression": expr, "awaitPromise": True, "returnByValue": True})
    return r.get("result", {}).get("value")


def errors(ws):
    out = []
    for e in ws.events:
        m = e.get("method")
        if m == "Runtime.exceptionThrown":
            d = e["params"]["exceptionDetails"]
            out.append("EXC " + (d.get("exception", {}).get("description") or d.get("text", ""))[:400])
        elif m == "Runtime.consoleAPICalled" and e["params"]["type"] in ("error", "warning"):
            out.append(e["params"]["type"].upper() + " " + " ".join(str(a.get("value", a.get("description", ""))) for a in e["params"]["args"])[:400])
        elif m == "Log.entryAdded" and e["params"]["entry"]["level"] in ("error", "warning"):
            out.append("LOG " + e["params"]["entry"]["text"][:300] + " " + e["params"]["entry"].get("url", ""))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd"); ap.add_argument("url"); ap.add_argument("out", nargs="?")
    ap.add_argument("--w", type=int, default=1440); ap.add_argument("--h", type=int, default=900)
    ap.add_argument("--wait", type=float, default=3); ap.add_argument("--after", type=float, default=0); ap.add_argument("--scroll", type=int, default=0)
    ap.add_argument("--full", action="store_true"); ap.add_argument("--reduce", action="store_true")
    ap.add_argument("--mobile", action="store_true"); ap.add_argument("--axe", default="/tmp/axe.min.js")
    ap.add_argument("--js", default="")
    ap.add_argument("--media", default="", help="extra emulated media features, name=value,name=value")
    a = ap.parse_args()
    proc, ws = launch()
    try:
        open_page(ws, a.url, a.w, a.h, a.reduce, a.wait, a.mobile, a.media)
        if a.js:
            print(ev(ws, a.js))
            if a.after: ws.pump(a.after)
        if a.cmd == "shot":
            if a.full:
                # scroll through so scroll-triggered reveals play, then capture the whole page
                hgt = ev(ws, "document.documentElement.scrollHeight")
                y = 0
                while y < hgt:
                    ev(ws, f"window.scrollTo(0,{y})"); ws.pump(0.35); y += a.h // 2
                ws.pump(1.5)
                ev(ws, "window.scrollTo(0,0)"); ws.pump(0.6)
                hgt = ev(ws, "document.documentElement.scrollHeight")
                r = ws.send("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True,
                                                       "clip": {"x": 0, "y": 0, "width": a.w, "height": hgt, "scale": 1}})
            else:
                if a.scroll:
                    ev(ws, f"window.scrollTo(0,{a.scroll})"); ws.pump(2.0)
                r = ws.send("Page.captureScreenshot", {"format": "png"})
            open(a.out, "wb").write(base64.b64decode(r["data"]))
            print("saved", a.out)
        if a.cmd == "axe":
            src = open(a.axe).read()
            ws.send("Runtime.evaluate", {"expression": src})
            res = ev(ws, """axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})
              .then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,n:v.nodes.length,
                 nodes:v.nodes.slice(0,4).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').split('\\n').slice(1,2).join(''))})))""")
            print(json.dumps(res, indent=1))
        errs = errors(ws)
        print("\n".join(errs) if errs else "no console errors")
    finally:
        try:
            ws.send("Browser.close", timeout=5)
        except Exception:
            pass
        proc.kill()


if __name__ == "__main__":
    main()
