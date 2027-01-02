const ECC_M_CODEWORDS = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
const ECC_M_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];

function rawDataModules(version: number) {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    result -= (25 * align - 10) * align - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

function dataCodewords(version: number) {
  return Math.floor(rawDataModules(version) / 8) - ECC_M_CODEWORDS[version] * ECC_M_BLOCKS[version];
}

function reedSolomonMultiply(x: number, y: number) {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function reedSolomonDivisor(degree: number) {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      result[j] = reedSolomonMultiply(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = reedSolomonMultiply(root, 0x02);
  }
  return result;
}

function reedSolomonRemainder(data: Uint8Array, divisor: Uint8Array) {
  const result = new Uint8Array(divisor.length);
  for (const byte of data) {
    const factor = byte ^ result[0];
    result.copyWithin(0, 1);
    result[result.length - 1] = 0;
    for (let i = 0; i < result.length; i += 1) {
      result[i] ^= reedSolomonMultiply(divisor[i], factor);
    }
  }
  return result;
}

function alignmentPositions(version: number) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const size = version * 4 + 17;
  const positions = [6];
  for (let pos = size - 7; positions.length < count; pos -= step) positions.splice(1, 0, pos);
  return positions;
}

class BitBuffer {
  bits: number[] = [];
  append(value: number, length: number) {
    for (let i = length - 1; i >= 0; i -= 1) this.bits.push((value >>> i) & 1);
  }
}

function chooseVersion(byteLength: number) {
  for (let version = 1; version <= 20; version += 1) {
    const capacityBits = dataCodewords(version) * 8;
    const header = 4 + (version < 10 ? 8 : 16);
    if (header + byteLength * 8 <= capacityBits) return version;
  }
  throw new Error('QR_TOO_LONG');
}

function encodeData(text: string, version: number) {
  const bytes = Buffer.from(text, 'utf8');
  const buffer = new BitBuffer();
  buffer.append(0b0100, 4);
  buffer.append(bytes.length, version < 10 ? 8 : 16);
  for (const byte of bytes) buffer.append(byte, 8);
  const capacity = dataCodewords(version) * 8;
  buffer.append(0, Math.min(4, capacity - buffer.bits.length));
  while (buffer.bits.length % 8 !== 0) buffer.bits.push(0);
  const data = new Uint8Array(dataCodewords(version));
  for (let i = 0; i < buffer.bits.length; i += 1) {
    data[i >>> 3] |= buffer.bits[i] << (7 - (i & 7));
  }
  for (let i = buffer.bits.length / 8, pad = 0xec; i < data.length; i += 1, pad ^= 0xec ^ 0x11) {
    data[i] = pad;
  }
  return data;
}

function addEcc(data: Uint8Array, version: number) {
  const blockCount = ECC_M_BLOCKS[version];
  const eccLen = ECC_M_CODEWORDS[version];
  const rawCodewords = Math.floor(rawDataModules(version) / 8);
  const shortBlocks = blockCount - (rawCodewords % blockCount);
  const shortLen = Math.floor(rawCodewords / blockCount);
  const divisor = reedSolomonDivisor(eccLen);
  const blocks: Uint8Array[] = [];
  for (let i = 0, offset = 0; i < blockCount; i += 1) {
    const dataLen = shortLen - eccLen + (i < shortBlocks ? 0 : 1);
    const blockData = data.slice(offset, offset + dataLen);
    offset += dataLen;
    const ecc = reedSolomonRemainder(blockData, divisor);
    const block = new Uint8Array(shortLen + 1);
    block.set(blockData, 0);
    block.set(ecc, block.length - eccLen);
    if (i < shortBlocks) block[blockData.length] = 0;
    blocks.push(block);
  }
  const result = new Uint8Array(rawCodewords);
  let index = 0;
  for (let i = 0; i < blocks[0].length; i += 1) {
    for (let j = 0; j < blocks.length; j += 1) {
      if (i !== shortLen - eccLen || j >= shortBlocks) {
        result[index] = blocks[j][i];
        index += 1;
      }
    }
  }
  return result;
}

function setFunction(modules: boolean[][], reserved: boolean[][], x: number, y: number, dark: boolean) {
  modules[y][x] = dark;
  reserved[y][x] = true;
}

function drawFinder(modules: boolean[][], reserved: boolean[][], x: number, y: number) {
  const size = modules.length;
  for (let dy = -1; dy <= 7; dy += 1) {
    for (let dx = -1; dx <= 7; dx += 1) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
      const dist = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
      setFunction(modules, reserved, xx, yy, dist !== 2 && dist !== 4);
    }
  }
}

function drawAlignment(modules: boolean[][], reserved: boolean[][], x: number, y: number) {
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      setFunction(modules, reserved, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
}

function drawFormat(modules: boolean[][], reserved: boolean[][], mask: number) {
  const size = modules.length;
  const data = (0b00 << 3) | mask; // ECC M = 00
  let rem = data;
  for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i: number) => ((bits >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i += 1) setFunction(modules, reserved, 8, i, bit(i));
  setFunction(modules, reserved, 8, 7, bit(6));
  setFunction(modules, reserved, 8, 8, bit(7));
  setFunction(modules, reserved, 7, 8, bit(8));
  for (let i = 9; i < 15; i += 1) setFunction(modules, reserved, 14 - i, 8, bit(i));
  for (let i = 0; i < 8; i += 1) setFunction(modules, reserved, size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i += 1) setFunction(modules, reserved, 8, size - 15 + i, bit(i));
  setFunction(modules, reserved, 8, size - 8, true);
}

function drawVersion(modules: boolean[][], reserved: boolean[][], version: number) {
  if (version < 7) return;
  const size = modules.length;
  let rem = version;
  for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (version << 12) | rem;
  for (let i = 0; i < 18; i += 1) {
    const dark = ((bits >>> i) & 1) !== 0;
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setFunction(modules, reserved, a, b, dark);
    setFunction(modules, reserved, b, a, dark);
  }
}

function maskBit(mask: number, x: number, y: number) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

function applyMask(modules: boolean[][], reserved: boolean[][], mask: number) {
  for (let y = 0; y < modules.length; y += 1) {
    for (let x = 0; x < modules.length; x += 1) {
      if (!reserved[y][x] && maskBit(mask, x, y)) modules[y][x] = !modules[y][x];
    }
  }
}

function penalty(modules: boolean[][]) {
  const size = modules.length;
  let score = 0;
  const linePenalty = (line: boolean[]) => {
    let run = 1;
    let total = 0;
    for (let i = 1; i < line.length; i += 1) {
      if (line[i] === line[i - 1]) run += 1;
      else {
        if (run >= 5) total += run - 2;
        run = 1;
      }
    }
    if (run >= 5) total += run - 2;
    return total;
  };
  for (let y = 0; y < size; y += 1) score += linePenalty(modules[y]);
  for (let x = 0; x < size; x += 1) score += linePenalty(modules.map((row) => row[x]));
  for (let y = 0; y < size - 1; y += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      const color = modules[y][x];
      if (color === modules[y][x + 1] && color === modules[y + 1][x] && color === modules[y + 1][x + 1]) score += 3;
    }
  }
  const finder = [true, false, true, true, true, false, true, false, false, false, false];
  const matches = (line: boolean[], start: number) => finder.every((bit, i) => line[start + i] === bit);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x <= size - 11; x += 1) {
      if (matches(modules[y], x)) score += 40;
    }
  }
  for (let x = 0; x < size; x += 1) {
    const col = modules.map((row) => row[x]);
    for (let y = 0; y <= size - 11; y += 1) {
      if (matches(col, y)) score += 40;
    }
  }
  let dark = 0;
  for (const row of modules) for (const cell of row) if (cell) dark += 1;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}

function drawCodewords(modules: boolean[][], reserved: boolean[][], data: Uint8Array) {
  const size = modules.length;
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!reserved[y][x] && bitIndex < data.length * 8) {
          modules[y][x] = ((data[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
          bitIndex += 1;
        }
      }
    }
  }
}

export function qrModules(text: string) {
  const version = chooseVersion(Buffer.byteLength(text, 'utf8'));
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  drawFinder(modules, reserved, 0, 0);
  drawFinder(modules, reserved, size - 7, 0);
  drawFinder(modules, reserved, 0, size - 7);

  for (let i = 8; i < size - 8; i += 1) {
    setFunction(modules, reserved, 6, i, i % 2 === 0);
    setFunction(modules, reserved, i, 6, i % 2 === 0);
  }

  const aligns = alignmentPositions(version);
  for (let i = 0; i < aligns.length; i += 1) {
    for (let j = 0; j < aligns.length; j += 1) {
      const onFinder = (i === 0 && j === 0) || (i === 0 && j === aligns.length - 1) || (i === aligns.length - 1 && j === 0);
      if (!onFinder) drawAlignment(modules, reserved, aligns[i], aligns[j]);
    }
  }

  drawFormat(modules, reserved, 0);
  drawVersion(modules, reserved, version);

  const data = addEcc(encodeData(text, version), version);
  drawCodewords(modules, reserved, data);

  let bestMask = 0;
  let bestScore = Infinity;
  let best = modules;
  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = modules.map((row) => row.slice());
    applyMask(candidate, reserved, mask);
    drawFormat(candidate, reserved.map((row) => row.slice()), mask);
    const score = penalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      best = candidate;
    }
  }
  void bestMask;
  return best;
}

export function qrSvg(text: string) {
  const modules = qrModules(text);
  const size = modules.length;
  const quiet = 4;
  const dim = size + quiet * 2;
  let path = '';
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (modules[y][x]) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#fff"/><path d="${path}" fill="#10161c"/></svg>`;
}
