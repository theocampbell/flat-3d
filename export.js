const fs = require('fs'); const { build } = require('./geo.js');
const r = build();
const cols = { upstairs: [0.83,0.84,0.85], landing: [0.96,0.95,0.93], glass: [0.75,0.85,0.9], baby: [0.95,0.78,0.65], flat: [0.89,0.89,0.86], bath: [0.98,0.98,0.98], tile: [0.95,0.94,0.9], tileFix: [0.95,0.94,0.9], tileApron: [0.95,0.94,0.9], tilefloor: [0.91,0.9,0.87], kitchen: [0.95,0.94,0.91], splash: [0.87,0.91,0.89], passage: [1,0.31,0], facade: [0.83,0.84,0.85], cupboard: [0.89,0.86,0.8], coats: [0.33,0.38,0.43], door: [0.55,0.42,0.29], stair: [0.73,0.52,0.31], shelf: [0.85,0.64,0.42], steel: [1,0.31,0], slab: [0.73,0.74,0.76], walls: [0.83,0.84,0.85], context: [0.6,0.62,0.65] };
let obj = '# Flat 3D - stair 5th-6th floor, variant 15 risers / 2 posts, with bookshelf\n# units: metres. X along load-bearing wall from party wall, Y up, Z into the room\nmtllib flat_3d.mtl\n';
let vi = 1, n = {};
for (const p of r.parts) {
  const nm = p.name.replace(/[^A-Za-z0-9]+/g, '_'); n[nm] = (n[nm] || 0) + 1;
  const mt = p.col != null ? 'c' + p.col.toString(16).padStart(6, '0') : p.group;
  if (p.col != null && !cols[mt]) cols[mt] = [(p.col >> 16 & 255) / 255, (p.col >> 8 & 255) / 255, (p.col & 255) / 255];
  obj += `o ${p.group}_${nm}_${n[nm]}\nusemtl ${mt}\n`;
  for (const t of p.tris) { for (const v of t) obj += `v ${(v[0]/100).toFixed(4)} ${(v[2]/100).toFixed(4)} ${(v[1]/100).toFixed(4)}\n`; obj += `f ${vi} ${vi+2} ${vi+1}\n`; vi += 3; }
}
let mtl = ''; for (const k in cols) mtl += `newmtl ${k}\nKd ${cols[k].map(v => (+v).toFixed(3)).join(' ')}\n${['slab','walls','facade'].includes(k)?'d 0.35\n':''}\n`;
fs.writeFileSync('flat_3d.obj', obj); fs.writeFileSync('flat_3d.mtl', mtl);
console.log(r.parts.length, 'objects', (vi-1)/3, 'faces');
