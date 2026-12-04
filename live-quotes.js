/* 在线读取 quotes.txt：主人在 GitHub 上改了 quotes.txt 之后，刷新网页就能看到新句子，不需要重新生成网页。
   本地直接双击打开（file://）时读取不到，会保留生成网页时写进去的文字。 */
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  var MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  var IDS = ['jan-cleveland', 'feb-shanghai', 'mar-detroit', 'apr-bangkok', 'may-cincinnati', 'jun-philadelphia', 'jul-dallas', 'aug-atlanta', 'sep-niagara', 'oct-tongxiang', 'nov-pittsburgh', 'dec-columbus'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function typo(s) { return String(s).replace(/(\w)'(\w)/g, '$1’$2').replace(/(^|\s)'/g, '$1‘').replace(/'/g, '’').replace(/(^|\s)"/g, '$1“').replace(/"/g, '”'); }
  function lines(s) { return esc(s).split('\n').map(function (x) { return x.trim(); }).filter(Boolean).join('<br>'); }
  function parse(txt) {
    var KEY = /^\s*(月份|城市|英文城市名|原文|中文|出处|邮戳年份)\s*[：:]\s?(.*)$/;
    var year = '', cur = null, last = null, blocks = [];
    String(txt).replace(/^﻿/, '').replace(/\r/g, '').split('\n').forEach(function (raw) {
      if (/^\s*#/.test(raw)) return;
      if (/^\s*[=＝]{3,}\s*$/.test(raw)) { cur = null; last = null; return; }
      var m = raw.match(KEY);
      if (m) {
        var k = m[1], v = m[2].trim();
        if (k === '邮戳年份') { year = v; last = null; return; }
        if (!cur || (k === '月份' && cur['月份'] != null)) { cur = {}; blocks.push(cur); }
        cur[k] = v; last = k; return;
      }
      if (cur && last && raw.trim()) cur[last] = cur[last] ? cur[last] + '\n' + raw.trim() : raw.trim();
    });
    var byMonth = {};
    blocks.forEach(function (b) { var i = MONTHS.indexOf(String(b['月份'] || '').trim()); if (i >= 0) byMonth[i] = b; });
    var y = (String(year).match(/\d{4}/) || [''])[0];
    return { year: y, byMonth: byMonth };
  }
  fetch('quotes.txt', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (txt) {
    if (!txt) return;
    var Q = parse(txt);
    IDS.forEach(function (id, i) {
      var card = document.getElementById('card-' + id); if (!card) return;
      var b = Q.byMonth[i]; if (!b) return;
      var orig = (b['原文'] || '').trim(), zh = (b['中文'] || '').trim(), src = (b['出处'] || '').trim();
      var msg = card.querySelector('.msg'); if (!msg) return;
      var blank = !orig && !zh;
      var L = orig.replace(/\s+/g, ' ').length;
      var qsz = L <= 80 ? 'ql' : L <= 150 ? 'qm' : 'qs';
      msg.innerHTML = blank
        ? '<div class="blank" aria-label="留白的信纸"></div>'
        : '<blockquote class="q ' + qsz + (orig ? '' : ' zhonly') + '">' + (orig ? '<p class="en">' + lines(typo(orig)) + '</p>' : '') + (zh ? '<p class="zh">' + lines(zh) + '</p>' : '') + '</blockquote>' + (src ? '<p class="src"><span aria-hidden="true">——</span>' + esc(src) + '</p>' : '');
      card.classList.toggle('is-blank', blank);
      if (Q.year) { var y = card.querySelector('.pmy'); if (y) y.textContent = Q.year; }
    });
  }).catch(function () {});
})();
