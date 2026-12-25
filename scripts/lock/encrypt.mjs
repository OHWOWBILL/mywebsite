// 用口令把一个 HTML 页面加密成 static/<目录>/index.html，只有知道口令的人能打开。
// 用法：node scripts/lock/encrypt.mjs <原文.html> <输出目录名> <口令>
// 原文请放在仓库之外，不要提交。重封已有的一张，口令得是它现用的那个（阁主可在命簿「簿务」里自己换口诀），不对就不写。
// 锁屏上不写里面是什么：样子在 template.html，改了样子，已生成的锁页也照着换外框（var BOX 那一行原样留着）。
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [src, dir, pw] = process.argv.slice(2);
if (!src || !dir || !pw) {
  console.error('用法：node scripts/lock/encrypt.mjs <原文.html> <输出目录名> <口令>');
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
const iter = 600000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const b64 = (u) => Buffer.from(u).toString('base64');

const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
const keyOf = async (s, n) => crypto.subtle.importKey('raw', await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: s, iterations: n }, base, 256), 'AES-GCM', false, ['encrypt', 'decrypt']);
const out = join(here, '..', '..', 'static', dir), old = existsSync(join(out, 'index.html')) && /\bvar BOX = (\{"id":.*\});/.exec(readFileSync(join(out, 'index.html'), 'utf8'));
if (old) {
  const b = JSON.parse(old[1]), un = (x) => Buffer.from(x, 'base64');
  try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(b.iv) }, await keyOf(un(b.salt), b.iter), un(b.data)); }
  catch (e) { console.error(`口令打不开现有的 static/${dir}/index.html，未写入`); process.exit(1); }
}
const key = await keyOf(salt, iter);
const plain = readFileSync(src);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);

const box = { id: dir, iter, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) };
const page = readFileSync(join(here, 'template.html'), 'utf8')
  .replace('/*BOX*/null/*BOX*/', () => JSON.stringify(box));
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), page);
console.log(`已写入 static/${dir}/index.html`);
