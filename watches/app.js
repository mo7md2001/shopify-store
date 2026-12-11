/* AURUM catalogue storefront */
(function () {
  var D = window.DATA; if (!D) return;
  var IMG = Object.assign({}, window.IMG1 || {}, window.IMG2 || {}, window.IMG3 || {}, window.IMG4 || {}, window.IMG || {});
  var src = function (k) { return IMG[k] || ''; };
  var WA = D.site.wa || '201063705088';
  var P = D.products;
  var money = function (n) { return '$' + n.toLocaleString('en-US'); };
  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  /* cart */
  var KEY = 'aurum_cart_v1', cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  var keyOf = function (l) { return l.id + '::' + (l.opt || ''); };
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} paintCart(); }
  function addToCart(id, opt, qty) {
    var line = cart.filter(function (l) { return keyOf(l) === id + '::' + (opt || ''); })[0];
    if (line) line.qty += (qty || 1); else cart.push({ id: id, opt: opt || '', qty: qty || 1 });
    persist(); toast('Added to cart');
  }
  function setQty(k, d) { cart = cart.map(function (l) { if (keyOf(l) === k) l.qty += d; return l; }).filter(function (l) { return l.qty > 0; }); persist(); }
  function removeLine(k) { cart = cart.filter(function (l) { return keyOf(l) !== k; }); persist(); }
  var count = function () { return cart.reduce(function (s, l) { return s + l.qty; }, 0); };
  var total = function () { return cart.reduce(function (s, l) { var p = byId(l.id); return s + (p ? p.price : 0) * l.qty; }, 0); };

  function paintCart() {
    var c = document.getElementById('cartCount'), q = document.getElementById('cartQty');
    if (c) { c.textContent = count(); c.style.display = count() ? 'grid' : 'none'; }
    if (q) q.textContent = count();
    var body = document.getElementById('cartBody'), tot = document.getElementById('cartTotal');
    if (!body) return;
    if (!cart.length) body.innerHTML = '<p class="drawer-empty">No references selected yet.</p>';
    else body.innerHTML = cart.map(function (l) {
      var p = byId(l.id); if (!p) return '';
      return '<div class="line"><img src="' + src(p.img) + '" alt="' + esc(p.name) + '">' +
        '<div><a class="line-name" href="product.html?id=' + p.id + '">' + esc(p.name) + '</a>' +
        (l.opt ? '<div class="line-opt">' + esc(l.opt) + '</div>' : '') +
        '<div class="line-qty"><button data-q="-1" data-k="' + esc(keyOf(l)) + '">−</button><span>' + l.qty + '</span><button data-q="1" data-k="' + esc(keyOf(l)) + '">+</button></div>' +
        '<button class="line-rm" data-rm="' + esc(keyOf(l)) + '">Remove</button></div>' +
        '<div class="line-price">' + money(p.price * l.qty) + '</div></div>';
    }).join('');
    if (tot) tot.textContent = money(total());
    var co = document.getElementById('checkoutBtn');
    if (co) {
      var txt = 'Hello Aurum Time, I would like to reserve:\n' + cart.map(function (l) {
        var p = byId(l.id); return '- ' + (p ? p.name : l.id) + (l.opt ? ' (' + l.opt + ')' : '') + ' x' + l.qty;
      }).join('\n') + '\n\nSubtotal: ' + money(total());
      co.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
      co.style.opacity = cart.length ? 1 : .45; co.style.pointerEvents = cart.length ? 'auto' : 'none';
    }
  }
  function drawer(open) {
    var d = document.getElementById('drawer'), s = document.getElementById('scrim');
    if (!d) return; d.classList.toggle('on', open); s.classList.toggle('on', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }
  function reveal() {
    var els = document.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .05 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* rows + cards */
  function rowHTML(p, i) {
    return '<a class="row rv" href="product.html?id=' + p.id + '">' +
      '<span class="num">' + ('0' + (i + 1)).slice(-2) + '</span>' +
      '<span class="thumb"><img loading="lazy" src="' + src(p.img) + '" alt="' + esc(p.name) + '"></span>' +
      '<span><h3>' + esc(p.name) + '</h3><div class="sub">' + esc(p.sub) + '</div></span>' +
      '<span class="price">' + money(p.price) + '</span>' +
      '<span class="go">→</span></a>';
  }
  function cardHTML(p) {
    return '<a class="card rv" href="product.html?id=' + p.id + '">' +
      '<div class="card-img"><img loading="lazy" src="' + src(p.img) + '" alt="' + esc(p.name) + '">' +
      (p.tag ? '<span class="card-tag mono">' + esc(p.tag) + '</span>' : '') + '</div>' +
      '<div class="card-body"><span class="card-name">' + esc(p.name) + '</span><span class="card-price">' + money(p.price) + '</span></div></a>';
  }

  /* home */
  var heroImg = document.getElementById('heroImg');
  if (heroImg) heroImg.src = src('hero') || src('p0');
  var list = document.getElementById('list');
  if (list) list.innerHTML = P.map(rowHTML).join('');

  /* shop */
  var shopList = document.getElementById('shopList');
  if (shopList) {
    var params = new URLSearchParams(location.search);
    var state = { cat: params.get('cat') || 'all', sort: params.get('sort') || 'featured', q: '', view: 'list' };
    var chips = document.getElementById('chips');
    var _prices = P.map(function (p) { return p.price; });
    var pmax = Math.max.apply(null, _prices), pmin = Math.min.apply(null, _prices);
    var pStep = Math.max(100, Math.round((pmax - pmin) / 40 / 100) * 100);
    var sMin = Math.floor(pmin / pStep) * pStep, sMax = Math.ceil(pmax / pStep) * pStep;
    state.max = sMax;
    var slider = document.getElementById('priceMax'), pOut = document.getElementById('priceOut');
    if (slider) { slider.min = sMin; slider.max = sMax; slider.step = pStep; slider.value = sMax; }
    if (pOut) pOut.textContent = money(sMax);
    var cats = [{ id: 'all', name: 'All' }].concat(D.collections.filter(function (c) { return c.id !== 'all'; }).map(function (c) { return { id: c.id, name: c.name }; }));
    chips.innerHTML = cats.map(function (c) { return '<button class="' + (state.cat === c.id ? 'on' : '') + '" data-cat="' + c.id + '">' + esc(c.name) + '</button>'; }).join('');
    function paint() {
      var list2 = P.filter(function (p) {
        return p.price <= state.max && (state.cat === 'all' || p.tags.indexOf(state.cat) > -1) &&
          (!state.q || (p.name + ' ' + p.sub).toLowerCase().indexOf(state.q.toLowerCase()) > -1);
      });
      if (state.sort === 'low') list2.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'high') list2.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === 'new') list2.reverse();
      document.getElementById('shopList').innerHTML = list2.map(rowHTML).join('');
      document.getElementById('shopGrid').innerHTML = list2.map(cardHTML).join('');
      document.getElementById('count').innerHTML = '<span class="mono">' + list2.length + ' reference' + (list2.length === 1 ? '' : 's') + '</span>';
      if (!list2.length) document.getElementById('shopList').innerHTML = '<p class="empty">Nothing under that filter.</p>';
      reveal();
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return;
      state.cat = b.getAttribute('data-cat');
      chips.querySelectorAll('button').forEach(function (c) { c.classList.toggle('on', c === b); });
      paint();
    });
    document.getElementById('search').addEventListener('input', function (e) { state.q = e.target.value.trim(); paint(); });
    var sort = document.getElementById('sort');
    sort.value = state.sort; sort.addEventListener('change', function () { state.sort = sort.value; paint(); });
    if (slider) slider.addEventListener('input', function () { state.max = Number(slider.value); if (pOut) pOut.textContent = money(state.max); paint(); });
    var bList = document.getElementById('viewList'), bGrid = document.getElementById('viewGrid');
    bList.addEventListener('click', function () { bList.classList.add('on'); bGrid.classList.remove('on'); document.getElementById('shopList').style.display = ''; document.getElementById('shopGrid').style.display = 'none'; });
    bGrid.addEventListener('click', function () { bGrid.classList.add('on'); bList.classList.remove('on'); document.getElementById('shopList').style.display = 'none'; document.getElementById('shopGrid').style.display = 'grid'; });
    paint();
  }

  /* product */
  var pdp = document.getElementById('pdp');
  if (pdp) {
    var pid = new URLSearchParams(location.search).get('id');
    var p = byId(pid) || P[0];
    document.title = p.name + ' — Aurum Time';
    var sizes = p.sizes && p.sizes.length ? p.sizes : null;
    var sizeSel = sizes ? sizes[1] || sizes[0] : '', qty = 1;
    function renderPdp() {
      pdp.innerHTML =
        '<div class="pdp-media"><img id="pdpImg" src="' + src(p.img) + '" alt="' + esc(p.name) + '">' +
        '<div class="cap mono">Ref. ' + p.id.slice(0, 6).toUpperCase() + ' · ' + esc(p.sub) + '</div></div>' +
        '<div class="pdp-info"><div class="mono">' + esc(p.tags.join(' · ')) + ' — numbered run of 200</div>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<div class="pdp-price">' + money(p.price) + (p.compare ? ' <s style="color:var(--soft)">' + money(p.compare) + '</s>' : '') + '</div>' +
        '<div class="mono" style="color:var(--soft)">' + (p.rating || '') + ' / 5 · ' + (p.reviews || 0) + ' reviews</div>' +
        '<p class="pdp-desc">' + esc(p.desc) + '</p>' +
        (sizes ? '<div><div class="mono" style="margin-bottom:8px">Case size</div><div class="sizes">' + sizes.map(function (s) { return '<button data-size="' + esc(s) + '" class="' + (s === sizeSel ? 'on' : '') + '">' + esc(s) + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="buy"><div class="qty"><button id="qMinus">−</button><span id="qVal">1</span><button id="qPlus">+</button></div>' +
        '<button class="btn btn-ink" id="addBtn">Add to cart — ' + money(p.price) + '</button></div>' +
        '<a class="btn btn-line btn-block" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello Aurum Time, I have a question about the ' + p.name) + '">Ask about this reference</a>' +
        '<div class="spec">' + p.details.map(function (d) { return '<div><b>' + esc(d.t) + '</b><span>' + esc(d.p) + '</span></div>'; }).join('') +
        '<div><b>Certificate</b><span>Numbered certificate carrying the movement number, issued with the watch.</span></div></div>' +
        '</div>';
      pdp.querySelectorAll('[data-size]').forEach(function (b) { b.addEventListener('click', function () { sizeSel = b.getAttribute('data-size'); renderPdp(); }); });
      document.getElementById('qMinus').addEventListener('click', function () { qty = Math.max(1, qty - 1); document.getElementById('qVal').textContent = qty; });
      document.getElementById('qPlus').addEventListener('click', function () { qty = Math.min(5, qty + 1); document.getElementById('qVal').textContent = qty; });
      document.getElementById('addBtn').addEventListener('click', function () { addToCart(p.id, sizeSel, qty); drawer(true); });
    }
    renderPdp();
    var mb = document.getElementById('mobileBuy');
    if (mb) {
      mb.innerHTML = '<span class="price">' + money(p.price) + '</span><button class="btn btn-ink">Add to cart</button>';
      mb.querySelector('button').addEventListener('click', function () { addToCart(p.id, sizeSel, qty); drawer(true); });
    }
    var rel = document.getElementById('related');
    if (rel) rel.innerHTML = P.filter(function (x) { return x.id !== p.id; }).slice(0, 3).map(cardHTML).join('');
  }

  /* wiring */
  var cartBtn = document.getElementById('cartBtn'); if (cartBtn) cartBtn.addEventListener('click', function () { drawer(true); });
  var dc = document.getElementById('drawerClose'); if (dc) dc.addEventListener('click', function () { drawer(false); });
  var sc = document.getElementById('scrim'); if (sc) sc.addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer(false); });
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) setQty(q.getAttribute('data-k'), +q.getAttribute('data-q'));
    if (rm) removeLine(rm.getAttribute('data-rm'));
  });
  var menuBtn = document.getElementById('menuBtn'), mmenu = document.getElementById('mmenu'), menuClose = document.getElementById('menuClose');
  if (menuBtn && mmenu) {
    menuBtn.addEventListener('click', function () { mmenu.classList.add('on'); });
    menuClose.addEventListener('click', function () { mmenu.classList.remove('on'); });
    mmenu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { mmenu.classList.remove('on'); }); });
  }
  paintCart(); reveal();
})();
