import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, brotliDecompressSync, constants as ZC } from 'node:zlib';

const args = process.argv.slice(2);
const inPath = args[0];
const outPath = args[1];
const enc = (args.find(a => a.startsWith('--enc=')) || '--enc=b123').slice(6); // b123 | b93 | b64
const noMinify = args.includes('--no-minify');

let src = readFileSync(inPath, 'utf8');
let min = src;
if (!noMinify) {
  min = execFileSync('terser', ['-c', 'passes=3,unsafe=true', '-m', 'toplevel=true'], {
    input: '(()=>{' + src + '})()',
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

// Sweep Brotli-11 params for smallest payload
let bestBr = null;
for (const mode of [ZC.BROTLI_MODE_TEXT, ZC.BROTLI_MODE_GENERIC]) {
  for (const lgwin of [15, 16, 17, 18, 20, 22]) {
    const br = brotliCompressSync(Buffer.from(min), {
      params: {
        [ZC.BROTLI_PARAM_QUALITY]: 11,
        [ZC.BROTLI_PARAM_MODE]: mode,
        [ZC.BROTLI_PARAM_LGWIN]: lgwin,
        [ZC.BROTLI_PARAM_SIZE_HINT]: min.length,
      },
    });
    if (!bestBr || br.length < bestBr.length) bestBr = br;
  }
}

// Sanity check round-trip
if (brotliDecompressSync(bestBr).toString('utf8') !== min) {
  throw new Error('Brotli round-trip failed');
}

function encodeBase(buf, alphabet) {
  // Prepend sentinel byte 1 at MSB end so leading zero bytes are preserved!
  // Store bytes in reverse order so while(n>1n){b.push(Number(n&255n));n>>=8n} produces buf in forward order!
  let n = 1n;
  for (let i = buf.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(buf[i]);
  const base = BigInt(alphabet.length);
  const chars = [];
  while (n > 0n) {
    chars.push(alphabet[Number(n % base)]);
    n /= base;
  }
  return chars.reverse().join('');
}

let packed;
if (enc === 'b64') {
  packed = `(0,eval)(process.getBuiltinModule("node:zlib").brotliDecompressSync(Buffer.from("${bestBr.toString('base64')}","base64"))+"")`;
} else if (enc === 'b93') {
  // Printable ASCII 32..126 skipping 39 (') and 92 (\) => 93 chars
  const alpha = [];
  for (let c = 32; c <= 126; c++) if (c !== 39 && c !== 92) alpha.push(String.fromCharCode(c));
  const payload = encodeBase(bestBr, alpha);
  packed = `let n=0n,b=[],x;for(x of'${payload}')n=n*93n+BigInt((x=x.charCodeAt())-32-(x>39)-(x>92));for(;n>1n;n>>=8n)b.push(Number(n&255n));(0,eval)(process.getBuiltinModule("node:zlib").brotliDecompressSync(Buffer.from(b))+"")`;
} else if (enc === 'b123') {
  // Valid UTF-8 1-byte ASCII 1..127 skipping 13 (\r), 36 ($), 92 (\), 96 (`) => 123 chars
  const alpha = [];
  for (let c = 1; c <= 127; c++) if (c !== 13 && c !== 36 && c !== 92 && c !== 96) alpha.push(String.fromCharCode(c));
  const payload = encodeBase(bestBr, alpha);
  packed = `import z from"node:zlib";let n=0n,b=[],x;for(x of\`${payload}\`)n=n*123n+BigInt((x=x.charCodeAt())-1-(x>13)-(x>36)-(x>92)-(x>96));for(;n>1n;n>>=8n)b.push(Number(n&255n));eval(z.brotliDecompressSync(Buffer.from(b))+"")`;
} else if (enc === 'b124') {
  // Valid UTF-8 1-byte ASCII 1..127 skipping 13 (\r), 92 (\), 96 (`) => 124 chars; escape any "${" as "\${" (adds only 1 B per occurrence!)
  const alpha = [];
  for (let c = 1; c <= 127; c++) if (c !== 13 && c !== 92 && c !== 96) alpha.push(String.fromCharCode(c));
  const payload = encodeBase(bestBr, alpha).replace(/\$\{/g, '\\${');
  packed = `import z from"node:zlib";let n=0n,b=[],x;for(x of\`${payload}\`)n=n*124n+BigInt((x=x.charCodeAt())-1-(x>13)-(x>92)-(x>96));for(;n>1n;n>>=8n)b.push(Number(n&255n));eval(z.brotliDecompressSync(Buffer.from(b))+"")`;
} else if (enc === 'b125') {
  // Valid UTF-8 1-byte ASCII 0..127 skipping 13 (\r), 92 (\), 96 (`) => 125 chars; escape "${" as "\${"
  const alpha = [];
  for (let c = 0; c <= 127; c++) if (c !== 13 && c !== 92 && c !== 96) alpha.push(String.fromCharCode(c));
  const payload = encodeBase(bestBr, alpha).replace(/\$\{/g, '\\${');
  packed = `import z from"node:zlib";let n=0n,b=[],x;for(x of\`${payload}\`)n=n*125n+BigInt((x=x.charCodeAt())-(x>13)-(x>92)-(x>96));for(;n>1n;n>>=8n)b.push(Number(n&255n));eval(z.brotliDecompressSync(Buffer.from(b))+"")`;
} else {
  throw new Error('Unknown enc: ' + enc);
}

// Verify decoder produces exact bestBr!
{
  let testBuf;
  const fakeZ = { brotliDecompressSync: b => { testBuf = Buffer.from(b); return ''; } };
  const fakeProc = { getBuiltinModule: () => fakeZ };
  const testCode = packed.replace(/^import z from"node:zlib";/, '').replace('(0,eval)', 'void').replace('eval(', 'void(');
  new Function('process', 'z', testCode)(fakeProc, fakeZ);
  if (!testBuf || !testBuf.equals(bestBr)) {
    throw new Error(`Encoder ${enc} round-trip mismatch! got ${testBuf?.length} vs ${bestBr.length}`);
  }
}

if (outPath) writeFileSync(outPath, packed);
console.log(`Packed [${enc}]: raw=${src.length}B  min=${min.length}B  br11=${bestBr.length}B  file=${Buffer.byteLength(packed)}B  size_bytes=${Buffer.byteLength(packed) + 7}B`);
