// Sculpts Scout's body off the main thread (dog.js), so the hero stays responsive while it builds.
import { sculptDog } from './dog.js';
onmessage = (e) => {
  const d = sculptDog(e.data.cell);
  postMessage({ d }, [d.positions.buffer, d.normals.buffer, d.colors.buffer, d.index.buffer, d.skinIndex.buffer, d.skinWeight.buffer]);
};
