/* ===== VIDÉO PORTFOLIO, SON : ÉCRIRE ET LIRE UN WAV FLOAT32 (6/12/2026, charte-son) =====
   Le format des sons de la vidéo (réglages communs) : WAVE_FORMAT_IEEE_FLOAT, 32 bits, entrelacé. Lecture : float32 ou PCM 16/24 bits. */
'use strict';
const fs = require('fs');
function wav(can, sr) {
  const nc = can.length, n = can[0].length, data = n * nc * 4, b = Buffer.alloc(44 + data);
  b.write('RIFF', 0); b.writeUInt32LE(36 + data, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(3, 20); b.writeUInt16LE(nc, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * nc * 4, 28); b.writeUInt16LE(nc * 4, 32); b.writeUInt16LE(32, 34);
  b.write('data', 36); b.writeUInt32LE(data, 40);
  let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) { b.writeFloatLE(can[c][i], o); o += 4; }
  return b;
}
function lire(f) {
  const b = Buffer.isBuffer(f) ? f : fs.readFileSync(f); let o = 12, fmt = null, can = null, sr = 0;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4), t = b.readUInt32LE(o + 4), d = o + 8;
    if (id === 'fmt ') fmt = { code: b.readUInt16LE(d), nc: b.readUInt16LE(d + 2), sr: b.readUInt32LE(d + 4), bits: b.readUInt16LE(d + 14) };
    if (id === 'data' && fmt) {
      const { nc, bits } = fmt, oct = bits / 8, n = Math.floor(t / (nc * oct)); sr = fmt.sr; can = Array.from({ length: nc }, () => new Float32Array(n));
      const flottant = fmt.code === 3 || (fmt.code === 0xfffe && bits === 32);
      for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) { const p = d + (i * nc + c) * oct;
        can[c][i] = flottant ? b.readFloatLE(p) : bits === 16 ? b.readInt16LE(p) / 32768 : bits === 24 ? b.readIntLE(p, 3) / 8388608 : b.readInt32LE(p) / 2147483648; }
    }
    o = d + t + (t & 1);
  }
  if (!can) throw new Error('WAV illisible');
  return { can, sr };
}
module.exports = { wav, lire };
