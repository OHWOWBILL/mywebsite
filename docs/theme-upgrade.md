# 主题与 Hugo 升级备忘

现状：Hugo **0.167.0 extended**，Blowfish **v3.9.0**（`themes/blowfish` 子模块，commit `ebe683e9`）。
Blowfish 每个版本在 `themes/blowfish/config.toml` 里写明它要的 Hugo 版本区间（v3.9.0 是 0.164–0.167），
升主题时两边要一起动；两份工作流（`.github/workflows/check.yml`、`deploy.yml`）里的 `HUGO_VERSION` 也要跟着改。

## 本站覆盖了主题的哪些文件

升级时，下面每个文件都要拿主题的新版重新对一遍（把本站的改动挪到新版上，而不是留着旧文件）。
每个文件开头的注释写了本站改的是什么。

| 文件 | 本站改了什么 |
| --- | --- |
| `layouts/partials/header/basic.html` | 整份自写：站名「蛟标记 + ohwowbill + 潜蛟阁」，四个单字加搜索图标，手机与桌面同一排；主题的 `desktop-menu`、`mobile-menu` 都不用 |
| `layouts/partials/footer.html` | 整份自写：蛟标记 + 阁主 潜蛟子 + 年份，再接 `extend-footer.html`（按是否首页分开缓存） |
| `layouts/posts/single.html`、`layouts/posts/list.html` | 文章页与「万法归一」整份自写；只借主题的 `hero/basic.html`、`toc.html` |
| `layouts/_default/{jump,term,terms}.html` | 旧页与分类页只做跳转（`layouts/partials/jump.html`） |
| `layouts/partials/meta/edit.html` | 加 `qj-edit` 类，平时藏起来，owner 模式才显示 |
| `layouts/_default/_markup/render-link.html` | 外链 `rel="noopener"`，命中 `data/identity.toml` 的加 `rel="me"` |
| `layouts/_default/_markup/render-image.html` | 文章配图出三档 webp |
| `layouts/_default/rss.xml`、`layouts/404.html`、`layouts/index.html`、`layouts/index.json`、`layouts/sitemap.xml` | 整份自写，不随主题 |
| `assets/js/search.js` | 「问路」：中文输入法、去处列表、命中标紫、`/posts/?q=字词` 直接打开 |
| `i18n/zh-CN.yaml` | 只放本站要改或主题缺的几条 |

关于页还走主题的 `_default/single.html`（日期、作者、上下篇在 `params.toml` 里关掉了），升级时看一眼页首。

`assets/css/custom.css` 里「二 站名 · 导航」一节有一批规则是专门把主题 3.x 的新样式调回本站原样的
（顶栏留白、文章目录、返回顶部的位置）。主题再改这些地方的标记时，这些规则要跟着核对。

## 升级的做法

1. 另开一个工作区，子模块切到新版本，装对应的 Hugo。
2. 先把上表的覆盖文件挪开，确认主题自己能构建；再逐个把本站改动套到主题新版文件上。
3. 新旧两版各构建一份，起两个本地服务，逐页比对（位置、字号、颜色都量一遍，不只看截图）。
   重点看：顶栏（桌面、手机）、文章页头尾与目录、关于页、搜索浮层。
4. 跑 `scripts/*/check.js`、`node scripts/pwa/gen-sw.js --check`、`node scripts/seo/tool-meta.js --check`。
5. 页面上的字有增减时，照 `scripts/fonts/` 的流程把字包重打一遍。

## 这次（2.88.1 → 3.9.0）留下来没有调回的差别

都是主题自己的改进，看不大出来：右侧目录的字比原来亮一档（对比度更高）；主题不再加载 jQuery；搜索框打开时 Tab 键只在框里转，合上后焦点回到原处。
