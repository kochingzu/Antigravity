/* ==========================================================================
   Lightweight Standards-Compliant QR Code SVG Generator (Byte Mode, ECC M)
   Supports QR Versions 1–10 (up to 213 UTF-8 bytes), zero external deps.
   ========================================================================== */
(function (global) {
  'use strict';

  // GF(256) lookup tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      EXP[i] = EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version tables for ECC Level M: [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignPositions]
  const VERSIONS_M = [
    null,
    { total: 26,  ec: 10, g1b: 1, g1d: 16, g2b: 0, g2d: 0,  align: [] },
    { total: 44,  ec: 16, g1b: 1, g1d: 28, g2b: 0, g2d: 0,  align: [6, 18] },
    { total: 70,  ec: 26, g1b: 1, g1d: 44, g2b: 0, g2d: 0,  align: [6, 22] },
    { total: 100, ec: 18, g1b: 2, g1d: 32, g2b: 0, g2d: 0,  align: [6, 26] },
    { total: 134, ec: 24, g1b: 2, g1d: 43, g2b: 0, g2d: 0,  align: [6, 30] },
    { total: 172, ec: 16, g1b: 4, g1d: 27, g2b: 0, g2d: 0,  align: [6, 34] },
    { total: 196, ec: 18, g1b: 4, g1d: 31, g2b: 0, g2d: 0,  align: [6, 22, 38] },
    { total: 242, ec: 22, g1b: 2, g1d: 38, g2b: 2, g2d: 39, align: [6, 24, 42] },
    { total: 292, ec: 22, g1b: 3, g1d: 36, g2b: 2, g2d: 37, align: [6, 26, 46] },
    { total: 346, ec: 26, g1b: 4, g1d: 43, g2b: 1, g2d: 44, align: [6, 28, 50] }
  ];

  // Format info bits for ECC M (00) + mask 0..7 (precomputed standard BCH(15,5) ^ 0x5412)
  const FORMAT_INFO_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // Version info bits for versions 7..10
  const VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3
  };

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v < VERSIONS_M.length; v++) {
      const info = VERSIONS_M[v];
      const dataCap = info.g1b * info.g1d + info.g2b * info.g2d;
      const charCountBits = v <= 9 ? 8 : 16;
      const neededBits = 4 + charCountBits + byteLen * 8;
      if (Math.ceil(neededBits / 8) <= dataCap) return v;
    }
    return 10;
  }

  function buildCodewords(bytes, version) {
    const info = VERSIONS_M[version];
    const dataCap = info.g1b * info.g1d + info.g2b * info.g2d;
    const charCountBits = version <= 9 ? 8 : 16;
    const bits = [];

    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }

    // Mode indicator: Byte (0100)
    pushBits(0b0100, 4);
    pushBits(bytes.length, charCountBits);
    for (const b of bytes) pushBits(b, 8);

    // Terminator (up to 4 zero bits)
    const maxBits = dataCap * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dataBytes.push(byte);
    }

    const pad = [0xec, 0x11];
    let p = 0;
    while (dataBytes.length < dataCap) {
      dataBytes.push(pad[p % 2]);
      p++;
    }

    // Split into blocks and compute RS ECC
    const blocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < info.g1b; i++) {
      const blk = dataBytes.slice(offset, offset + info.g1d);
      offset += info.g1d;
      blocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, info.ec)));
    }
    for (let i = 0; i < info.g2b; i++) {
      const blk = dataBytes.slice(offset, offset + info.g2d);
      offset += info.g2d;
      blocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, info.ec)));
    }

    // Interleave data codewords, then EC codewords
    const finalBytes = [];
    const maxDataLen = Math.max(info.g1d, info.g2d);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of blocks) {
        if (i < blk.length) finalBytes.push(blk[i]);
      }
    }
    for (let i = 0; i < info.ec; i++) {
      for (const ec of ecBlocks) {
        finalBytes.push(ec[i]);
      }
    }
    return finalBytes;
  }

  function createMatrix(size) {
    return Array.from({ length: size }, () => new Int8Array(size)); // 0 empty, 1 light, 2 dark
  }

  function placeFunctionPatterns(matrix, isFunc, version) {
    const size = matrix.length;

    function setMod(r, c, dark) {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      matrix[r][c] = dark ? 2 : 1;
      isFunc[r][c] = 1;
    }

    function drawFinder(top, left) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = top + r, cc = left + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6);
          const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setMod(rr, cc, inOuter || inInner);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const pos = VERSIONS_M[version].align;
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const cr = pos[i], cc = pos[j];
        if (isFunc[cr][cc]) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
            setMod(cr + r, cc + c, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setMod(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0);
    }

    // Dark module
    setMod(size - 8, 8, true);

    // Reserve format info areas
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) { isFunc[8][i] = 1; matrix[8][i] = 1; }
      if (!isFunc[i][8]) { isFunc[i][8] = 1; matrix[i][8] = 1; }
    }
    for (let i = size - 8; i < size; i++) {
      if (!isFunc[8][i]) { isFunc[8][i] = 1; matrix[8][i] = 1; }
      if (!isFunc[i][8]) { isFunc[i][8] = 1; matrix[i][8] = 1; }
    }

    // Version info for v >= 7
    if (version >= 7) {
      const vBits = VERSION_INFO[version];
      for (let i = 0; i < 18; i++) {
        const dark = ((vBits >> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setMod(a, b, dark);
        setMod(b, a, dark);
      }
    }
  }

  function placeData(matrix, isFunc, codewords) {
    const size = matrix.length;
    const bitStream = [];
    for (const cw of codewords) {
      for (let i = 7; i >= 0; i--) bitStream.push((cw >> i) & 1);
    }

    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5; // skip vertical timing column
      for (let v = 0; v < size; v++) {
        const r = upward ? size - 1 - v : v;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!isFunc[r][c]) {
            const bit = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
            matrix[r][c] = bit ? 2 : 1;
          }
        }
      }
      upward = !upward;
    }
  }

  function applyMask(baseMatrix, isFunc, maskId) {
    const size = baseMatrix.length;
    const out = baseMatrix.map((row) => Int8Array.from(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFunc[r][c]) continue;
        let invert = false;
        switch (maskId) {
          case 0: invert = (r + c) % 2 === 0; break;
          case 1: invert = r % 2 === 0; break;
          case 2: invert = c % 3 === 0; break;
          case 3: invert = (r + c) % 3 === 0; break;
          case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
          case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
          case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
          case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        }
        if (invert) out[r][c] = out[r][c] === 2 ? 1 : 2;
      }
    }

    // Write format info
    const fmt = FORMAT_INFO_M[maskId];
    const fmtBits = [];
    for (let i = 14; i >= 0; i--) fmtBits.push((fmt >> i) & 1);
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    const coords2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    for (let i = 0; i < 15; i++) {
      const val = fmtBits[i] ? 2 : 1;
      out[coords1[i][0]][coords1[i][1]] = val;
      out[coords2[i][0]][coords2[i][1]] = val;
    }
    return out;
  }

  function penaltyScore(mat) {
    const size = mat.length;
    let penalty = 0;
    // Rule 1: runs of 5+
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) run++;
        else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) run++;
        else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) penalty += 3;
      }
    }
    // Rule 4: balance
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) if (mat[r][c] === 2) dark++;
    }
    const pct = (dark * 100) / (size * size);
    penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return penalty;
  }

  function generateQRMatrix(text) {
    const bytes = utf8Bytes(String(text || 'https://www.ebookservice.tw/'));
    const version = pickVersion(bytes.length);
    const size = version * 4 + 17;
    const base = createMatrix(size);
    const isFunc = createMatrix(size);
    placeFunctionPatterns(base, isFunc, version);
    const codewords = buildCodewords(bytes, version);
    placeData(base, isFunc, codewords);

    let bestMat = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const candidate = applyMask(base, isFunc, m);
      const score = penaltyScore(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestMat = candidate;
      }
    }
    return bestMat;
  }

  function renderQRSVG(text, color) {
    const mat = generateQRMatrix(text);
    const size = mat.length;
    const quiet = 2;
    const total = size + quiet * 2;
    const fill = color || '#215241';
    let pathD = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c] === 2) {
          pathD += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR Code for ${escapeAttr(text)}"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${pathD}" fill="${fill}"/></svg>`;
  }

  function escapeAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  global.CloudLibQR = {
    renderSVG: renderQRSVG,
    generateMatrix: generateQRMatrix
  };
})(window);
