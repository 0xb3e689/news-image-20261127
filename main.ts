import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

function buildCrc32Table(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let crc = i;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 1) !== 0 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[i] = crc >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrc32Table();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface PngSummary {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  bytes: number;
  chunks: string[];
  sha256: string;
}

function verifyPngIntegrity(data: Buffer): PngSummary {
  if (data.length === 0 || data.length > MAX_BYTES) {
    throw new Error(`PNG byte size out of bounds: ${data.length} (limit ${MAX_BYTES})`);
  }
  if (data.length < 33 || !data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("Invalid PNG magic signature");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let sawIhdr = false;
  let sawPlte = false;
  let sawIdat = false;
  let sawIend = false;
  const chunks: string[] = [];

  while (offset < data.length) {
    if (sawIend) {
      throw new Error(`Unexpected trailing bytes after IEND at offset ${offset}`);
    }
    if (offset + 12 > data.length) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const chunkLength = data.readUInt32BE(offset);
    const typeBytes = data.subarray(offset + 4, offset + 8);
    const chunkType = typeBytes.toString("ascii");
    const payloadStart = offset + 8;
    const payloadEnd = payloadStart + chunkLength;
    const crcEnd = payloadEnd + 4;

    if (crcEnd > data.length) {
      throw new Error(`Chunk ${chunkType} overflows file boundary`);
    }

    const expectedCrc = data.readUInt32BE(payloadEnd);
    const computedCrc = crc32(data.subarray(offset + 4, payloadEnd));
    if (expectedCrc !== computedCrc) {
      throw new Error(
        `CRC-32 mismatch in ${chunkType}: expected 0x${expectedCrc.toString(16)}, got 0x${computedCrc.toString(16)}`
      );
    }

    if (chunkType === "IHDR") {
      if (chunks.length !== 0 || chunkLength !== 13) {
        throw new Error(`Invalid IHDR placement or length: index=${chunks.length}, length=${chunkLength}`);
      }
      width = data.readUInt32BE(payloadStart);
      height = data.readUInt32BE(payloadStart + 4);
      bitDepth = data[payloadStart + 8];
      colorType = data[payloadStart + 9];
      const compression = data[payloadStart + 10];
      const filter = data[payloadStart + 11];
      const interlace = data[payloadStart + 12];
      if (width < 1 || width > MAX_DIMENSION || height < 1 || height > MAX_DIMENSION) {
        throw new Error(`PNG dimensions ${width}x${height} exceed ${MAX_DIMENSION}x${MAX_DIMENSION}`);
      }
      if (compression !== 0 || filter !== 0 || (interlace !== 0 && interlace !== 1)) {
        throw new Error(`Unsupported IHDR methods: comp=${compression}, filter=${filter}, interlace=${interlace}`);
      }
      sawIhdr = true;
    } else if (chunkType === "PLTE") {
      if (chunkLength === 0 || chunkLength % 3 !== 0) {
        throw new Error(`Invalid PLTE palette length: ${chunkLength}`);
      }
      sawPlte = true;
    } else if (chunkType === "IDAT") {
      sawIdat = true;
    } else if (chunkType === "IEND") {
      if (chunkLength !== 0) {
        throw new Error(`Non-empty IEND chunk (${chunkLength} bytes)`);
      }
      sawIend = true;
    }

    chunks.push(chunkType);
    offset = crcEnd;
  }

  if (!sawIhdr || !sawIdat || !sawIend || chunks[chunks.length - 1] !== "IEND") {
    throw new Error(`Incomplete PNG structure: chunks=${chunks.join(",")}`);
  }
  if (colorType === 3 && !sawPlte) {
    throw new Error("Indexed-color PNG (colorType=3) is missing required PLTE chunk");
  }

  const sha256 = createHash("sha256").update(data).digest("hex");
  return { width, height, bitDepth, colorType, bytes: data.length, chunks, sha256 };
}

function main(): void {
  const repoDir = dirname(fileURLToPath(import.meta.url));
  const sourceImagePath = resolve(repoDir, "entry.png");
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
  const targetImagePath = join(outputDir, "entry.png");

  const payload = readFileSync(sourceImagePath);
  const summary = verifyPngIntegrity(payload);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(targetImagePath, payload);

  console.log(
    `wrote ${targetImagePath} (${summary.width}x${summary.height}, depth=${summary.bitDepth}, color=${summary.colorType}, ${summary.bytes} bytes, chunks=${summary.chunks.join(",")}, sha256=${summary.sha256})`
  );
}

main();
