#!/usr/bin/env python3
"""Interaction checks for keyboard and state behaviour. Run with the dev server on :8765.
    python3 tools/checks.py
"""
import subprocess, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = "http://localhost:8765"

CHECKS = {
    "menus and targets (/)": ("/", [], r"""
(async()=>{const r=[];const t=document.querySelector('[data-menu]');const m=()=>document.getElementById(t.getAttribute('aria-controls'));
t.click();r.push('open:'+!m().hidden);
t.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));r.push('firstItem:'+document.activeElement.textContent);
document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));r.push('escClosed:'+m().hidden+' focusBack:'+(document.activeElement===t));
t.click();document.body.click();r.push('outsideClosed:'+m().hidden);
const small=[...document.querySelectorAll('a,button,input,select,summary')].filter(e=>e.offsetParent&&!e.closest('.prose,.define__body,.hero__intro,.section-head p,.table-note,.faq__a,.m'))
 .map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.height),Math.round(b.width),e.textContent.trim().slice(0,30)]}).filter(([h,w])=>h<44||w<44);
r.push('targets<44:'+JSON.stringify(small));
r.push('h1s:'+document.querySelectorAll('h1').length+' title:'+document.title);return r.join('\n')})()"""),
    "demo tabs (/demo/)": ("/demo/", [], r"""
(()=>{const tabs=[...document.querySelectorAll('[role=tab]')];tabs[0].focus();
tabs[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
const a=['arrowFocus:'+document.activeElement.id,'sel2:'+tabs[1].getAttribute('aria-selected'),'panel2Visible:'+!document.getElementById('panel-2').hidden];
tabs[1].dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));a.push('end:'+document.activeElement.id);
document.querySelector('#panel-6 [data-next]').click();a.push('nextWraps:'+document.activeElement.id+' p1:'+!document.getElementById('panel-1').hidden);
return a.join('\n')})()"""),
    "form (/book-a-demo/)": ("/book-a-demo/", [], r"""
(async()=>{const f=document.getElementById('demo-form');f.requestSubmit();await new Promise(r=>setTimeout(r,100));
const s=document.getElementById('error-summary');const a=['summaryShown:'+!s.hidden,'summaryFocused:'+(document.activeElement===s),'items:'+s.querySelectorAll('li').length,'invalid:'+f.querySelectorAll('[aria-invalid=true]').length];
f.name.value='Ana';f.email.value='bad';f.company.value='X';f.role.value='Other';f.crm.value='Salesforce';f.consent.checked=true;f.requestSubmit();await new Promise(r=>setTimeout(r,100));
a.push('emailMsg:'+document.querySelector('#email-err span').textContent);
f.email.value='ana@example.com';f.requestSubmit();await new Promise(r=>setTimeout(r,100));
a.push('status:'+document.getElementById('form-status').textContent);return a.join('\n')})()"""),
    "mobile sheet (/, 390px)": ("/", ["--w", "390", "--h", "844", "--mobile"], r"""
(()=>{const b=document.querySelector('[data-sheet-toggle]');b.click();const s=document.getElementById('sheet');
const r=['open:'+!s.hidden,'mainInert:'+document.querySelector('main').inert,'focus:'+document.activeElement.textContent,'label:'+b.getAttribute('aria-label')];
document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));r.push('escClosed:'+s.hidden+' focusBack:'+(document.activeElement===b));
r.push('horizontalScroll:'+(document.documentElement.scrollWidth>innerWidth));return r.join('\n')})()"""),
    "mobile overflow (/product/, 320px)": ("/product/", ["--w", "320", "--h", "700", "--mobile"], r"""
'horizontalScroll:'+(document.documentElement.scrollWidth>innerWidth)+' width:'+document.documentElement.scrollWidth"""),
    "reduced motion (/)": ("/", ["--reduce"], r"""
(()=>{const hidden=[...document.querySelectorAll('[data-reveal],[data-hero-anim],h1,h2')].filter(e=>parseFloat(getComputedStyle(e).opacity)<0.99).length;
const st=document.querySelector('.stage');return 'hiddenElements:'+hidden+' stageStatic:'+('static' in st.dataset)+' gsapTweens:'+(window.gsap?gsap.globalTimeline.getChildren().length:'n/a')})()"""),
}

for name, (path, extra, js) in CHECKS.items():
    print("==", name)
    out = subprocess.run([sys.executable, os.path.join(HERE, "cdp.py"), "errors", BASE + path, "--wait", "3", "--js", js.strip()] + extra,
                         capture_output=True, text=True).stdout
    print("\n".join(l for l in out.splitlines() if "GL Driver" not in l))
