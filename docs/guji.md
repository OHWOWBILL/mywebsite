# 汲玄楼 · 古籍区

网址：`/guji/`（书柜）→ `/guji/<书>/`（书内搜索 + 分卷目录 + 导读）→ `/guji/<书>/<篇号>/`（阅读器）。
只有一部书时，`/guji/` 直接转到那部书；添了第二部，自动变回书柜。

## 文件

| 用途 | 位置 |
| --- | --- |
| 正文（逐段） | `data/guji/<书>.json` |
| 书页：导读正文、各卷提要（front matter `juan`，接在导读之后）、能对着练手的法宝（`yan`，接在目录之后） | `content/guji/<书>/_index.md` |
| `/guji/` 这一页：书柜，或只有一部书时的跳转 | `content/_content.gotmpl`，按 `data/guji/` 里有几部书来定 |
| 逐篇页登记（内容适配器） | `content/guji/<书>/_content.gotmpl` |
| 模板 | `layouts/guji/shelf.html`、`book.html`、`pian.html` |
| 脚本（字号、竖排、续读、搜索、段号） | `assets/js/qj/guji.js`，只在古籍区挂 |
| 样式 | `assets/css/custom.css` 第十九节 |

## 正文 JSON

```json
{"pian": [{"n": 79, "slug": "079", "juan": "卷六", "title": "起八字例", "src": "原页网址",
           "que": 2,
           "p": [{"id": "079-001", "t": "年上起月", "k": "h"}, {"id": "079-002", "t": "甲己之年丙作首……"}]}]}
```

- `id` = 篇号三位-段号三位，网址可带 `#079-002` 直达。**段号是随笔的挂钩，定了就不要重排**；补缺页时接在篇末往后编。
- `k`：`h` 篇内小标题，`z` 整段校者按语，`b` 入格八字残表；无 `k` 为正文。
- `que`：此篇原页数（只收到第一页的篇才有），阅读器篇末显示「以下缺页，待补」。补齐后删掉此键。
- 正文里 `〔…〕` 为校者语，`□` 为原字不可辨。

## 台面：一篇一台

有 `assets/js/qj/tai/<篇号>.js` 的篇，阅读器里就多一块台面（宽屏在左、原文在右；窄屏台在上、文在下），没有的篇（起例十八篇）只在标题下写一句话，文字在 `data/guji_lue.yaml`。081 与 080 共用一台（`pian.html` 里的映射）。工具条「台」收起后只看原文，记在本机 `gj:tai`。

| 用途 | 位置 |
| --- | --- |
| 共用件：五行生克、箭头、圆盘、拖动、小题、原文句的接线 | `assets/js/qj/guji-tai.js`（`window.GJT`） |
| 三套部件：星盘 `pan`、四柱 `zhu`、验赋与十神衡 `yan`；用法写在各自文件顶部，台的首行 `// kit: pan yan` 注明要拼哪几份 | `assets/js/qj/tai/kit/*.js`，`assets/css/tai/kit/*.css` |
| 某一篇的台 | `assets/js/qj/tai/<篇号>.js`，样式 `assets/css/tai/<篇号>.css` |
| 共用样式 | `assets/css/guji-tai.css` |
| 引文逐字核对、各台自核 | `node scripts/guji/check.js [篇号]` |

- 同一份台也在演理台「全书」里用（`/yanli/?pian=056`，`static/yanli/quanshu.js`）：它去取阅读器那一页，只留台上引到的段。次第在 `scripts/yanli/quanshu.js` 里排；添了台或改了主旨，跑一次它，再跑 `scripts/pwa/gen-sw.js`。
- `zhi` 一句主旨，说这一篇的道理，放在台顶；每个小题的问句说清动哪样东西、看什么。
- `ju` 里每句原文写段号与逐字引文，`go` 是点这句时台面要去的状态。台面调 `api.light([...])` 点亮原文并在台下引出。
- 原文没有、五行通用的说法（贪生忘克、母慈灭子）标「通用」，不和引文混在一起。
- 不编分数；凶死、小儿关煞一类只照录原文，不套到真人盘上。排盘、定年限、起局一笔带过。
- 五行字色、扶绿克朱动灰、字号 12/14/16/20/28 照全站规矩。

## 随笔挂钩

在文章 front matter 里写：

```yaml
guji:
  - book: xing-ping-hui-hai
    at: "079-003"
```

阅读器里该段下方出现「随笔 · 文章名」，篇末列「本篇随笔」。

阁主模式（任意页加 `?owner=1`）下，每段右侧有支小笔 ✎：点开 GitHub 新建 `content/posts/guji-<书>-<段号>/index.md`，标题留空，日期、`categories: ["随笔"]`、`guji` 锚点和该段引文都已填好，写完正文提交即可。只有仓库有写权限的帐号能直接提交，外人只能提议修改。

## 新上架一部书

1. 生成 `data/guji/<书>.json`。
2. 建 `content/guji/<书>/_index.md`（`layout: book`、`book: <书>`、`spine`、`byline`、`juan`……）和 `_content.gotmpl`（照抄星平会海那份改书名）。
3. `/guji/` 自动变回书柜，两函并列。

站内搜索只收逐篇页的篇名与简介；全文搜索在书页与阅读器的「目」里，取 `guji/<书>.<指纹>.json`。
