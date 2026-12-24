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
