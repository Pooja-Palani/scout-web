// Sculpts Scout's body off the main thread (dog.js), so the hero stays responsive while it builds.
import { sculptDog, sculptEar } from './dog.js';
onmessage = (e) => {
  const d = sculptDog(e.data.cell), ear = sculptEar();
  postMessage({ d, ear }, [d.positions.buffer, d.normals.buffer, d.colors.buffer, d.index.buffer, d.skinIndex.buffer, d.skinWeight.buffer,
    ear.positions.buffer, ear.normals.buffer, ear.colors.buffer, ear.index.buffer]);
};
