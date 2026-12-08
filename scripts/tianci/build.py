#!/usr/bin/env python3
# 填词器的两份数据：static/tianci/zi.json（字的平仄、平水韵韵目、词林正韵部）与 static/tianci/pu.json（词谱）。
# 来源：charlesix59/chinese_word_rhyme（MIT，https://github.com/charlesix59/chinese_word_rhyme）
#   Pingshui_Rhyme.json 平水韵（据维基文库）、Cilin_Rhyme.json 词林正韵、Ci_Tunes.json 词谱（据搜韵，出《钦定词谱》）。
# 用法：git clone --depth 1 https://github.com/charlesix59/chinese_word_rhyme /tmp/cwr
#       python3 -I scripts/tianci/build.py /tmp/cwr/data
import json, os, re, sys, collections

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cwr/data'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'static', 'tianci')
CN = '〇一二三四五六七八九十'

def cn2n(s):
    if s == '十': return 10
    if s.startswith('十'): return 10 + CN.index(s[1])
    if s.endswith('十'): return CN.index(s[0]) * 10
    if '十' in s: a, b = s.split('十'); return CN.index(a) * 10 + CN.index(b)
    return CN.index(s)

load = lambda n: json.load(open(os.path.join(SRC, n), encoding='utf-8'))
ps, cl = load('Pingshui_Rhyme.json'), load('Cilin_Rhyme.json')

# —— 字 ——
# 平水韵：声部 → 韵目 → 字。源数据缺上声「三讲」，照《佩文诗韵》补常用几字。
ps.setdefault('上声部', {})
if not any('讲' in k for k in ps['上声部']): ps['上声部']['三讲'] = list('讲港棒蚌项耩')
SHENG = {'上平声部': ('平', '上平'), '下平声部': ('平', '下平'), '上声部': ('上', '上声'), '去声部': ('去', '去声'), '入声部': ('入', '入声')}
# 词林正韵：字 → {(部, 平/仄/入)}
clr = collections.defaultdict(set)
for bu, g in cl.items():
    n = cn2n(bu[1:-1])
    for sd, chs in g.items():
        for ch in chs: clr[ch].add((n, '平' if sd == '平声' else ('入' if n >= 15 else '仄')))
# 每个韵目在词林正韵里多半归哪一部（佳、灰、元等半韵按多数）
groups = collections.OrderedDict()
reads = []   # (字, 声, 韵目名)
for sb, g in ps.items():
    sh, pre = SHENG[sb]
    for ym, chs in g.items():
        name = pre + re.sub('^入声', '', ym)
        for ch in dict.fromkeys(chs): reads.append((ch, sh, name))
cat = lambda sh: '平' if sh == '平' else ('入' if sh == '入' else '仄')
major = {}
for ch, sh, name in reads:
    c = major.setdefault(name, collections.Counter())
    bs = [b for b, k in clr.get(ch, ()) if k == cat(sh)]
    if len(bs) == 1: c[bs[0]] += 1
major = {k: v.most_common(1)[0][0] for k, v in major.items()}
for ch, sh, name in reads:
    bs = [b for b, k in clr.get(ch, ()) if k == cat(sh)]
    # 词林正韵里收了这字（同一声类）：取其部；收了几部的，取与本韵目多数相合的那部
    bu = major[name] if (not bs or major[name] in bs) else bs[0]
    groups.setdefault(f'{sh}|{name}|{bu}', []).append(ch)
zi = {'src': 'charlesix59/chinese_word_rhyme (MIT)', 'g': {k: ''.join(v) for k, v in groups.items()}}
# 词林正韵各部平声、仄声字（韵脚备选用；按源数据原序，常用字在前）
zi['bu'] = {}
for bu, g in cl.items():
    n = cn2n(bu[1:-1])
    zi['bu'][n] = {('p' if sd == '平声' else 'z'): ''.join(dict.fromkeys(chs)) for sd, chs in g.items()}

# —— 谱 ——
tunes = load('Ci_Tunes.json')
TONE = {'平': 'p', '仄': 'z', '中': 'c'}
MARK = {'句': ',', '韵': '.', '读': '/', '叶': ';', '叠': '~', '重': '~', '换': '!', '平': '!', '仄': '!'}
def sent_count(sk):
    m = re.search('前后段各([一二三四五六七八九十]+)句', sk) or re.search('前段([一二三四五六七八九十]+)句', sk)
    return cn2n(m.group(1)) if m else None
pu = {}
for name, v in tunes.items():
    fs = []
    for f in v['formats']:
        pat, nchar = '', 0
        for x in f['tunes']:
            pat += TONE.get(x['tune'], 'c'); nchar += 1
            pat += MARK.get(x.get('rhythm'), ',' if x.get('rhythm') else '')
            if x.get('shift'): pat += '|'
        if not nchar: continue
        fs.append({'a': f.get('author') or '', 's': f.get('sketch') or '', 'p': pat, 'n': nchar, 'q': sent_count(f.get('sketch') or '')})
    if not fs: continue
    # 前段句数：自己没写的（定格），借同字数那一体的
    for f in fs:
        if f['q'] is None and not f['s'].startswith('单调'):
            same = [g['q'] for g in fs if g['q'] and g['n'] == f['n']] or [g['q'] for g in fs if g['q']]
            f['q'] = same[0] if same else None
    pu[name] = [[f['a'], f['s'], f['p'], f['q'] or 0] for f in fs]
os.makedirs(OUT, exist_ok=True)
json.dump(zi, open(os.path.join(OUT, 'zi.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'src': 'charlesix59/chinese_word_rhyme (MIT) · 据搜韵《钦定词谱》', 't': pu}, open(os.path.join(OUT, 'pu.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('字', len({c for c, _, _ in reads}), '韵组', len(groups), '词牌', len(pu), '体', sum(len(x) for x in pu.values()))
