// Attrappe der Grafikkarte für Browsertests, die keine Bilder prüfen. Der ganze Zeichenweg des Spiels läuft mit (Fehler darin
// lassen den Test scheitern), nur gemalt wird nicht: Das spart je Laden gut die Hälfte der Zeit und danach jedes 8. Bild.
// Tests, die auf die 3D-Fläche sehen, öffnen mit { grafik: true } (helpers.js).
module.exports = () => {
  const echt = HTMLCanvasElement.prototype.getContext, ZAHL = { 34921: 16, 34930: 16, 35660: 16, 35661: 32, 3379: 8192, 34076: 8192, 36347: 1024, 36349: 1024, 36348: 30, 36183: 4, 34047: 16, 34024: 8192 };
  const machen = (canvas) => {
    const K = WebGL2RenderingContext.prototype, gl = Object.create(K), eigen = {
      canvas, drawingBufferWidth: canvas.width, drawingBufferHeight: canvas.height,
      getContextAttributes: () => ({ alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'default' }),
      getParameter: (p) => (p === 7938 ? 'WebGL 2.0' : p === 35724 ? 'WebGL GLSL ES 3.00' : p === 3088 || p === 2978 ? new Int32Array([0, 0, canvas.width, canvas.height]) : ZAHL[p] || 0),
      getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }), getExtension: () => null, getSupportedExtensions: () => [],
      getProgramParameter: (p, k) => (k === 35718 || k === 35721 ? 0 : true), getShaderParameter: () => true, getProgramInfoLog: () => '', getShaderInfoLog: () => '', getShaderSource: () => '',
      getError: () => 0, isContextLost: () => false, checkFramebufferStatus: () => 36053, getUniformLocation: () => null, getAttribLocation: () => -1, getUniformBlockIndex: () => 0, clientWaitSync: () => 37146
    };
    for (const k of Object.getOwnPropertyNames(K)) { const d = Object.getOwnPropertyDescriptor(K, k); if (k in eigen || typeof d.value !== 'function') continue; eigen[k] = /^create/.test(k) ? () => ({}) : () => {}; }
    for (const k of Object.keys(eigen)) Object.defineProperty(gl, k, { value: eigen[k], writable: true });
    return gl;
  };
  HTMLCanvasElement.prototype.getContext = function (art, ...a) { return /^webgl/.test(art) ? this.__attrappe || (this.__attrappe = machen(this)) : echt.call(this, art, ...a); };
};
