/** even random number from a place */
export const hash01 = (x, y, z) => { const h = Math.sin(x * 9127.1 + y * 6311.7 + z * 7474.7) * 43758.5453; return h - Math.floor(h); };
