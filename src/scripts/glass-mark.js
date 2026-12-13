// The chrome mark on the landing, About and the 404. Without a GPU the browser draws WebGL on the CPU, and the page waits
// on every frame of the mark: on PageSpeed's test machines that kept the main thread busy for the whole test. So the
// scene and three.js load only when the browser grants a WebGL2 context that runs on a GPU. Otherwise no canvas is made,
// and the still of the first frame (img.flatm) stays: the same picture, not moving.
const gl = document.createElement("canvas").getContext("webgl2", { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
if (gl) import("./glass-scene.js").then(({ mount }) => mount(gl));
