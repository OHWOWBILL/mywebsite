/* =========================================================
   观象演理台 · 向后兼容桥接层（natal-engine.js -> /qizheng/qz-engine.js）
   ---------------------------------------------------------
   所有纯计算核心已抽离至 /qizheng/qz-engine.js（window.QZ_ENGINE）。
   本文件保持 window.QZ_NATAL 与 Node require('./natal-engine.js') 100% 兼容。
   ========================================================= */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var ENGINE = isNode ? require('../qizheng/qz-engine.js') : root.QZ_ENGINE;
  if (!ENGINE && !isNode && typeof console !== 'undefined' && console.warn) {
    console.warn('[natal-engine.js] window.QZ_ENGINE 未加载，请先引入 /qizheng/qz-engine.js');
  }
  if (isNode) module.exports = ENGINE;
  else if (ENGINE) root.QZ_NATAL = ENGINE;
})(this);
