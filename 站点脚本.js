
(function () {
 'use strict';
 var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* 移动端菜单 */
 var toggle = document.getElementById('navToggle');
 var nav = document.getElementById('primaryNav');
 if (toggle && nav) {
  toggle.addEventListener('click', function () {
   var open = nav.classList.toggle('nav-open');
   toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
 }
 /* 触屏/键盘下展开二级菜单 */
 Array.prototype.forEach.call(document.querySelectorAll('.nav-item'), function (item) {
  var link = item.querySelector('.nav-link');
  if (!item.querySelector('.mega') || !link) return;
  link.addEventListener('click', function (e) {
   var wide = window.matchMedia('(min-width: 901px)').matches;
   if (document.documentElement.clientWidth <= 900 || item.classList.contains('touch-ready') && !wide) {
    if (!item.classList.contains('open')) { e.preventDefault(); }
   }
   item.classList.add('open');
   Array.prototype.forEach.call(document.querySelectorAll('.nav-item.open'), function (o) {
    if (o !== item) o.classList.remove('open');
   });
  });
 });
 document.addEventListener('click', function (e) {
  if (!e.target.closest || !e.target.closest('.nav-item')) {
   Array.prototype.forEach.call(document.querySelectorAll('.nav-item.open'), function (o) { o.classList.remove('open'); });
  }
 });
 document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
   Array.prototype.forEach.call(document.querySelectorAll('.nav-item.open'), function (o) { o.classList.remove('open'); });
   if (nav) nav.classList.remove('nav-open');
  }
 });

 /* 首页新闻标签 */
 var tabs = document.getElementById('homeNewsTabs');
 if (tabs) {
  tabs.addEventListener('click', function (e) {
   var btn = e.target.closest('.ntab');
   if (!btn) return;
   Array.prototype.forEach.call(tabs.querySelectorAll('.ntab'), function (b) { b.classList.toggle('active', b === btn); });
   var key = btn.getAttribute('data-tab');
   Array.prototype.forEach.call(document.querySelectorAll('.npane'), function (p) {
    p.classList.toggle('active', p.getAttribute('data-pane') === key);
   });
  });
 }

 /* 业务标签（首页 + 集团业务页） */
 function bindTabs(tabSel, panelSel) {
  var btns = document.querySelectorAll(tabSel);
  if (!btns.length) return;
  Array.prototype.forEach.call(btns, function (b) {
   b.addEventListener('click', function () {
    var key = b.getAttribute('data-biz');
    Array.prototype.forEach.call(btns, function (x) {
     x.classList.toggle('active', x === b);
     if (x.hasAttribute('aria-selected')) x.setAttribute('aria-selected', x === b ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll(panelSel), function (p) {
     p.classList.toggle('active', p.getAttribute('data-biz-panel') === key);
    });
   });
  });
 }
 bindTabs('.biz-tab', '.biz-panel');
 bindTabs('.btab', '.bpanel');

 /* 资讯数据渲染：列表与首页内容由 资讯数据.js 驱动，用 资讯管理.html 可视化更新 */
 var NEWS = (window.XFD_NEWS && Array.isArray(window.XFD_NEWS.items)) ? window.XFD_NEWS.items : null;
 function newsEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
   return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
 }
 function newsSorted(items) {
  return items.slice().sort(function (a, b) {
   if (!!b.top !== !!a.top) return (b.top ? 1 : 0) - (a.top ? 1 : 0);
   return String(b.date || '').localeCompare(String(a.date || '')) || (b.id || 0) - (a.id || 0);
  });
 }
 if (NEWS) {
  var sortedNews = newsSorted(NEWS);
  var newsListEl = document.getElementById('newsList');
  if (newsListEl) {
   newsListEl.innerHTML = sortedNews.map(function (x) {
    var href = x.link || ('资讯动态.html?q=' + encodeURIComponent(x.title || ''));
    return '<li class="news-row" data-cat="' + newsEsc(x.cat) + '" data-text="' + newsEsc((x.title || '') + (x.cat || '') + (x.summary || '')) + '">' +
     '<span class="nr-cat">' + newsEsc(x.cat) + '</span>' +
     '<a class="nr-title" href="' + newsEsc(href) + '">' + newsEsc(x.title) + '</a>' +
     '<span class="nr-date">' + newsEsc(String(x.date || '').slice(5)) + '</span></li>';
   }).join('') || '<li class="no-result">暂无资讯，敬请期待。</li>';
   var pagerEl = document.querySelector('.pager');
   if (pagerEl) pagerEl.style.display = 'none';
  }
  var homeCards = document.querySelector('.top-cards');
  var homePanes = document.querySelectorAll('.npane');
  if (homeCards && homePanes.length) {
   var featured = sortedNews.filter(function (x) { return x.summary; }).slice(0, 3);
   if (!featured.length) featured = sortedNews.slice(0, 3);
   homeCards.innerHTML = featured.map(function (x) {
    var href = x.link || ('资讯动态.html?q=' + encodeURIComponent(x.title || ''));
    return '<a class="top-news" href="' + newsEsc(href) + '">' +
     '<span class="tn-tag">' + newsEsc(x.cat) + '</span>' +
     '<span class="tn-date">' + newsEsc(x.date) + '</span>' +
     '<span class="tn-title">' + newsEsc(x.title) + '</span>' +
     '<span class="tn-desc">' + newsEsc(x.summary || '') + '</span></a>';
   }).join('');
   var paneKeys = { group: '公司要闻', company: '综合新闻', media: '媒体聚焦', sasac: '国资动态' };
   Array.prototype.forEach.call(homePanes, function (p) {
    var key = p.getAttribute('data-pane');
    var cat = paneKeys[key] || key;
    var rows = sortedNews.filter(function (x) { return x.cat === cat; }).slice(0, 8);
    p.innerHTML = rows.map(function (x) {
     var href = x.link || ('资讯动态.html?q=' + encodeURIComponent(x.title || ''));
     return '<li data-kind="' + newsEsc(key) + '" data-text="' + newsEsc((x.title || '') + ' ' + (x.summary || '')) + '">' +
      '<a href="' + newsEsc(href) + '"><span class="li-date">' + newsEsc(String(x.date || '').slice(5)) + '</span>' +
      '<span class="li-title">' + newsEsc(x.title) + '</span></a></li>';
    }).join('') || '<li class="no-result">该分类暂无资讯。</li>';
   });
  }
 }

 /* 资讯分类筛选 */
 var list = document.getElementById('newsList');
 var filter = document.getElementById('newsFilter');
 var hint = document.getElementById('newsHint');
 var total = list ? list.querySelectorAll('.news-row').length : 0;
 function applyFilter(cat, kw) {
  if (!list) return;
  var shown = 0;
  Array.prototype.forEach.call(list.querySelectorAll('.news-row'), function (row) {
   var okCat = cat === 'all' || row.getAttribute('data-cat') === cat;
   var t = (row.getAttribute('data-text') || '') + ' ' + row.textContent;
   var okKw = !kw || t.indexOf(kw) > -1;
   var vis = okCat && okKw;
   row.style.display = vis ? '' : 'none';
   if (vis) { shown++; }
   row.classList.toggle('mark', !!kw && vis);
  });
  var empty = list.querySelector('.no-result');
  if (!shown) {
   if (!empty) {
    empty = document.createElement('li');
    empty.className = 'no-result';
    empty.textContent = '没有匹配的新闻，请更换分类或关键词。';
    list.appendChild(empty);
   }
  } else if (empty) { empty.remove(); }
  if (hint) {
   hint.innerHTML = kw ? ('关键词“' + kw + '”命中 <b>' + shown + '</b> 条，共 ' + total + ' 条。')
    : (cat === 'all' ? ('共 <b>' + shown + '</b> 条，输入关键词可即时筛选。') : ('当前分类 <b>' + shown + '</b> 条，共 ' + total + ' 条。'));
  }
 }
 var curCat = 'all';
 if (filter) {
  filter.addEventListener('click', function (e) {
   var b = e.target.closest('.ftab');
   if (!b) return;
   curCat = b.getAttribute('data-cat');
   Array.prototype.forEach.call(filter.querySelectorAll('.ftab'), function (x) { x.classList.toggle('active', x === b); });
   applyFilter(curCat, (document.getElementById('q') || {}).value || '');
  });
 }
 /* 站内搜索 */
 function doSearch(kw) {
  if (!list) {
   var target = '资讯动态.html' + (kw ? ('?q=' + encodeURIComponent(kw)) : '');
   window.location.href = target;
   return;
  }
  applyFilter(curCat, kw);
 }
 var form = document.getElementById('siteSearch');
 if (form) {
  form.addEventListener('submit', function (e) {
   e.preventDefault();
   var input = document.getElementById('q');
   doSearch(input ? input.value.trim() : '');
  });
 }
 if (list) {
  var params = new URLSearchParams(window.location.search);
  var q = (params.get('q') || '').trim();
  if (q) {
   var input = document.getElementById('q');
   if (input) input.value = q;
   applyFilter('all', q);
  }
 }

 /* 回到顶部 */
 var toTop = document.getElementById('toTop');
 if (toTop) {
  var onScroll = function () { toTop.classList.toggle('show', window.scrollY > 360); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () {
   window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
 }
})();
