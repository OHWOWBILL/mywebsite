// 上锁的东西不许漏：锁屏外框、离线清单、站点数据、本机存档四处各查一遍。
// 用法：node scripts/lock/check.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), STATIC = path.join(ROOT, 'static');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
let bad = 0;
const ok = (c, name) => { console.log((c ? '✓ ' : '✗ ') + name); if (!c) bad++; };

const pages = fs.readdirSync(STATIC).filter(d => fs.existsSync(path.join(STATIC, d, 'index.html')));
const html = d => read('static', d, 'index.html');
const noindex = h => /<meta name="robots"[^>]*noindex/.test(h);

// 一、整页加密的锁屏：除了密文那一行，与 template.html 逐字相同，里面是什么一个字不提
const BOX = /^.*\bvar BOX = .*$/m, tpl = read('scripts', 'lock', 'template.html').replace(BOX, '');
const locked = pages.filter(d => /\bvar BOX = \{"id":/.test(html(d)));
ok(locked.length > 0, `整页加密的锁屏 ${locked.length} 张`);
ok(locked.every(d => html(d).replace(BOX, '').trim() === tpl.trim()), '锁屏外框与 template.html 逐字相同');
ok(locked.every(d => noindex(html(d))), '锁屏都写着 noindex');

// 二、离线清单人人能看：不收录、外框里也没登记的页不写进去
const shell = read('static', 'fabao', 'fabao.js'), sw = read('static', 'sw.js');
ok(pages.filter(d => noindex(html(d)) && !shell.includes(`'/${d}/'`)).every(d => !sw.includes(`'/${d}/'`)), '离线清单里没有未登记的页');

// 三、首页与类目页读的 data/wushu.toml 不列上锁的
ok(!/seal\s*=\s*"禁"/.test(read('data', 'wushu.toml')), '五门的法宝名单里没有上锁的');

// 四、导出、扫码带走的存档里不混口令与钥匙
const skip = new RegExp(/const SKIP = \/(.+)\/;/.exec(read('static', 'fabao', 'backup.js'))[1]);
const tok = /TOK_LS = '([^']+)'/.exec(read('static', 'tongcan', 'tongcan.js'))[1];
ok(['lock_key_mingbu', 'lock_key_xiangbu', tok].every(k => skip.test(k)), '存档不带走解禁口令与 GitHub 钥匙');
ok(!['mingbu.people.v1', 'fabao.birth.v1', 'tongcan.pending.v1'].some(k => skip.test(k)), '人、生辰、没存进仓库的几笔照旧带走');

console.log(bad ? `${bad} 项不对` : '全部相合');
process.exit(bad ? 1 : 0);
