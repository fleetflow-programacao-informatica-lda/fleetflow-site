// 02/12 (founder): o porta-automóveis do site passa a fotos quase reais (3 modelos: camião + reboque de 8 e de 9 e o
// completo com semirreboque). Cada lugar é uma caixa por cima da foto: vazio = carro "fantasma" (cinzento, tracejado),
// carregado = acende com a cor do cliente, entregue = fantasma com visto verde. Mesmos textos e mesma barra de estado
// do desenho antigo (js/porta-automoveis.js, que fica no repositório mas já não é carregado).
(function () {
  'use strict';
  var root = document.getElementById('transporte-veiculos');
  var host = root && root.querySelector('[data-rig]');
  if (!host) return;

  // Caixas de cada carro na foto, num quadro de 2000×857. 1 = em cima da cabine, depois da frente para trás, em cima e depois em baixo.
  var MODELS = [
    { key: '8', img: 'img/porta-carros-8.webp?v=2cc5f3f8', s: [[1525,205,1920,310],[1050,225,1470,338],[1340,402,1590,515],[1020,390,1355,512],[515,240,888,355],[165,238,515,355],[525,393,865,515],[120,380,505,515]] },
    { key: '9', img: 'img/porta-carros-9.webp?v=d0613bd1', s: [[1555,195,1920,320],[1145,268,1510,380],[1365,415,1625,530],[1072,428,1370,545],[745,272,1045,385],[425,282,745,385],[65,262,420,382],[525,425,845,538],[140,432,465,538]] },
    { key: 'c', img: 'img/porta-carros-10.webp', s: [[1215,238,1558,365],[828,255,1193,375],[458,238,828,378],[50,252,462,390],[1280,410,1620,545],[765,450,1100,565],[428,425,760,555],[50,420,420,560]] },
  ];
  var CLIENTS = ['var(--cv-a)', 'var(--cv-b)', 'var(--cv-c)', 'var(--cv-d)'];

  var statusEl = root.querySelector('[data-rig-status]');
  var occEl = root.querySelector('[data-rig-occ]');
  var occBar = root.querySelector('[data-rig-occbar]');
  var toggle = root.querySelector('[data-rig-toggle]');
  function str(key, vars) {
    var n = root.querySelector('[data-rig-strs] [data-i18n="cv.rig.' + key + '"]');
    var s = n ? n.textContent : '';
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  host.classList.add('cv__rig--foto');
  host.innerHTML = '';
  var tabs = document.createElement('div');
  tabs.className = 'cvf__tabs';
  var stage = document.createElement('div');
  stage.className = 'cvf__stage';
  var img = document.createElement('img');
  img.className = 'cvf__img';
  img.alt = '';
  img.decoding = 'async';
  img.loading = 'eager';
  stage.appendChild(img);
  host.appendChild(tabs);
  host.appendChild(stage);

  var model = null, cars = [], status = { key: 'static', vars: null }, delivered = 0;
  var tabBtns = MODELS.map(function (m, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cvf__tab';
    b.addEventListener('click', function () { userPicked = true; use(i); restart(); });
    tabs.appendChild(b);
    return b;
  });
  function labelTabs() {
    tabBtns.forEach(function (b, i) { b.textContent = str('m' + MODELS[i].key); b.classList.toggle('is-on', MODELS[i] === model); b.setAttribute('aria-pressed', String(MODELS[i] === model)); });
  }

  function use(i) {
    model = MODELS[i];
    img.src = model.img;
    stage.querySelectorAll('.cvf__slot').forEach(function (e) { e.remove(); });
    cars = model.s.map(function (b, k) {
      var d = document.createElement('span');
      d.className = 'cvf__slot';
      d.style.left = b[0] / 20 + '%';
      d.style.top = (b[1] - 160) / 5 + '%'; // fotos cortadas: y 160–660 do quadro 2000×857
      d.style.width = (b[2] - b[0]) / 20 + '%';
      d.style.height = (b[3] - b[1]) / 5 + '%';
      // clientes em blocos: 3 + 3 + 2 + resto
      d.style.setProperty('--c', CLIENTS[k < 3 ? 0 : k < 6 ? 1 : k < 8 ? 2 : 3]);
      d.innerHTML = '<span class="cvf__n">' + (k + 1) + '</span>';
      stage.appendChild(d);
      return { el: d, state: 'loaded' };
    });
    labelTabs();
  }
  function paint(c) { c.el.className = 'cvf__slot is-' + c.state; }
  function all(st) { cars.forEach(function (c) { c.state = st; paint(c); }); renderOcc(); }
  function loaded() { return cars.filter(function (c) { return c.state === 'loaded'; }).length; }
  function renderOcc() {
    var t = cars.length, n = loaded();
    if (occEl) occEl.textContent = str('occ', { n: n, t: t });
    if (occBar) occBar.style.width = (t ? n / t * 100 : 0) + '%';
  }
  function setStatus(key, vars) {
    status = { key: key, vars: vars || null };
    if (statusEl) statusEl.textContent = str(key, vars);
  }

  // O ciclo de um modelo: vazio → carrega lugar a lugar → em rota → entrega → concluído → próximo modelo.
  var STEPS = [], step = 0, timer = null, visible = false, userPaused = false, reduced = false, userPicked = false, current = 0;
  function build() {
    STEPS = [{ ms: 1400, run: function () { delivered = 0; all('waiting'); setStatus('empty'); } }];
    cars.forEach(function (c, k) {
      STEPS.push({ ms: 700, run: function () { c.state = 'loaded'; paint(c); renderOcc(); setStatus('load', { slot: k + 1 }); } });
    });
    STEPS.push({ ms: 2600, run: function () { host.classList.add('is-moving'); setStatus('route'); } });
    cars.slice().reverse().forEach(function (c) {
      var k = cars.indexOf(c);
      STEPS.push({ ms: 650, run: function () { host.classList.remove('is-moving'); c.state = 'done'; paint(c); delivered++; renderOcc(); setStatus('unload', { slot: k + 1, n: delivered, t: cars.length }); } });
    });
    STEPS.push({ ms: 2000, run: function () { setStatus('done', { t: cars.length }); } });
    STEPS.push({ ms: 10, run: function () { if (!userPicked) { current = (current + 1) % MODELS.length; use(current); } build(); step = -1; } });
  }
  function next() {
    var s = STEPS[step];
    s.run(); // o último passo reconstrói os passos e põe step = -1
    step = (step + 1) % STEPS.length;
    timer = setTimeout(next, s.ms);
  }
  function sync() {
    var go = !reduced && visible && !userPaused && !document.hidden;
    if (go && !timer) next();
    if (!go && timer) { clearTimeout(timer); timer = null; }
  }
  function showStatic() {
    if (timer) { clearTimeout(timer); timer = null; }
    host.classList.remove('is-moving');
    all('loaded');
    setStatus('static', { t: cars.length });
    step = 0;
  }
  function restart() {
    if (timer) { clearTimeout(timer); timer = null; }
    build();
    step = 0;
    if (reduced || userPaused) showStatic();
    sync();
  }
  function labelToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(userPaused));
    toggle.setAttribute('aria-label', str(userPaused ? 'play' : 'pause'));
    toggle.classList.toggle('is-paused', userPaused);
  }
  var reduceQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function setReduced(on) {
    reduced = on;
    if (toggle) toggle.hidden = on;
    if (on) showStatic();
    sync();
  }

  if (toggle) toggle.addEventListener('click', function () { userPaused = !userPaused; labelToggle(); sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[entries.length - 1].isIntersecting; sync(); }, { threshold: 0.15 }).observe(host);
  } else {
    visible = true;
  }
  if (reduceQ) {
    var onReduce = function () { setReduced(reduceQ.matches); };
    if (reduceQ.addEventListener) reduceQ.addEventListener('change', onReduce);
    else if (reduceQ.addListener) reduceQ.addListener(onReduce);
  }
  new MutationObserver(function () {
    if (statusEl) statusEl.textContent = str(status.key, status.vars);
    renderOcc();
    labelToggle();
    labelTabs();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  use(0);
  build();
  showStatic();
  labelToggle();
  setReduced(!!(reduceQ && reduceQ.matches));
})();
