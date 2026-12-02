// Binary-tail packer: minified JS -> brotli-11 -> raw bytes in a trailing block comment, read back via __filename.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, brotliDecompressSync, constants as ZC } from 'node:zlib';
const [inPath, outPath, ...flags] = process.argv.slice(2);
const src = readFileSync(inPath, 'utf8');
const terserArgs = (flags.find(f => f.startsWith('--terser=')) || '--terser=-c passes=3,unsafe=true -m toplevel=true').slice(9).split(' ');
let min = flags.includes('--no-minify') ? src : execFileSync('terser', terserArgs, { input: '(()=>{' + src + '})()', encoding: 'utf8', maxBuffer: 1 << 26 }).trim();
if (flags.includes('--strip-iife')) min = min.replace(/^\(\(\)=>\{/, '').replace(/\}\)\(\);?$/, '');
writeFileSync(outPath + '.min.js', min);
let best = null;
for (const mode of [ZC.BROTLI_MODE_TEXT, ZC.BROTLI_MODE_GENERIC, ZC.BROTLI_MODE_FONT])
  for (let lgwin = 10; lgwin <= 24; lgwin++)
    for (const lgblock of [0, 16, 18, 20, 22, 24]) {
      const br = brotliCompressSync(Buffer.from(min), { params: { [ZC.BROTLI_PARAM_QUALITY]: 11, [ZC.BROTLI_PARAM_MODE]: mode, [ZC.BROTLI_PARAM_LGWIN]: lgwin, [ZC.BROTLI_PARAM_LGBLOCK]: lgblock, [ZC.BROTLI_PARAM_SIZE_HINT]: min.length } });
      if (br.includes('*/')) continue;
      if (!best || br.length < best.length) best = br;
    }
if (brotliDecompressSync(best).toString() !== min) throw new Error('rt');
const head = s => `eval(require("zlib").brotliDecompressSync(require("fs").readFileSync(__filename).slice(${s}))+"")/*`;
let h = head(100); h = head(Buffer.byteLength(h)); if (Buffer.byteLength(h) !== +h.match(/slice\((\d+)/)[1]) h = head(Buffer.byteLength(h));
const out = Buffer.concat([Buffer.from(h), best, Buffer.from('*/')]);
writeFileSync(outPath, out);
console.log(`min=${min.length} br=${best.length} file=${out.length} size_bytes=${out.length + 7}`);
