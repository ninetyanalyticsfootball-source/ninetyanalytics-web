/* Ninety Analytics · React islands.
   Each element with data-react="name" is replaced by a React component.
   Without JavaScript (or if React fails to load) the static HTML inside it stays visible. */
(function () {
  if (!window.React || !window.ReactDOM || !window.NA_PLAYERS) return;
  var h = React.createElement, useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
  var P = window.NA_PLAYERS;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { navy: '#0F1E2E', slate: '#5E6B78', stone: '#E4DFD5', brass: '#A9874F', teal: '#2E6B6B', clay: '#B65F43', ink: '#141A21' };
  var col = function (v) { return v >= 65 ? C.teal : v >= 40 ? C.slate : C.clay; };
  var fmt = function (x, d) { var s = Number(x).toFixed(d || 0).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* Tween an array of numbers towards a target array. */
  function useTween(target, ms) {
    var ref = useRef(target.map(function () { return 0; }));
    var st = useState(ref.current), val = st[0], set = st[1];
    useEffect(function () {
      if (REDUCED) { ref.current = target; set(target); return; }
      var from = ref.current.slice(), t0 = performance.now(), raf;
      function step(now) {
        var k = ease(Math.min(1, (now - t0) / ms));
        var cur = target.map(function (v, i) { return from[i] + (v - from[i]) * k; });
        ref.current = cur; set(cur);
        if (k < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
      return function () { cancelAnimationFrame(raf); };
    }, [target.join(',')]);
    return val;
  }

  /* Start animations only once the element is on screen. */
  function useVisible() {
    var ref = useRef(null), st = useState(false);
    useEffect(function () {
      if (!('IntersectionObserver' in window)) { st[1](true); return; }
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { st[1](true); io.disconnect(); } }, { threshold: .25 });
      io.observe(ref.current);
      return function () { io.disconnect(); };
    }, []);
    return [ref, st[0]];
  }

  function Radar(props) {
    var size = props.size || 320, cx = size / 2, r = size * .36, n = props.axes.length, pad = props.labels ? 70 : 8;
    var vals = useTween(props.on ? props.values : props.values.map(function () { return 0; }), 900);
    var ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / n; };
    var pt = function (i, v) { return [cx + r * v / 100 * Math.cos(ang(i)), cx + r * v / 100 * Math.sin(ang(i))]; };
    var poly = function (arr) { return arr.map(function (v, i) { var p = pt(i, v); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
    var kids = [];
    [25, 50, 75, 100].forEach(function (g) {
      kids.push(h('polygon', { key: 'g' + g, points: poly(props.axes.map(function () { return g; })), fill: 'none', stroke: g === 50 ? C.slate : C.stone, strokeDasharray: g === 50 ? '3 3' : null }));
    });
    props.axes.forEach(function (_, i) { var p = pt(i, 100); kids.push(h('line', { key: 'l' + i, x1: cx, y1: cx, x2: p[0], y2: p[1], stroke: C.stone })); });
    kids.push(h('polygon', { key: 'shape', points: poly(vals), fill: C.navy, fillOpacity: .14, stroke: C.navy, strokeWidth: 2, strokeLinejoin: 'round' }));
    vals.forEach(function (v, i) { var p = pt(i, v); kids.push(h('circle', { key: 'c' + i, cx: p[0], cy: p[1], r: 4.5, fill: col(props.values[i]), stroke: '#fff', strokeWidth: 1.5 })); });
    if (props.labels) props.axes.forEach(function (a, i) {
      var p = pt(i, 124), anchor = Math.abs(p[0] - cx) < 5 ? 'middle' : (p[0] > cx ? 'start' : 'end');
      var w = a.split(' '), lines = w.length > 1 ? [w[0], w.slice(1).join(' ')] : [a];
      var top = p[1] < cx ? p[1] - 8 - 14 * (lines.length - 1) : p[1] - 2;
      if (Math.abs(p[0] - cx) < 5 && p[1] > cx) top = p[1] + 6;
      kids.push(h('text', { key: 't' + i, y: top, textAnchor: anchor, fontSize: 13, fill: C.slate },
        lines.map(function (ln, k) { return h('tspan', { key: k, x: p[0], dy: k ? 14 : 0 }, ln); })));
      kids.push(h('text', { key: 'v' + i, x: p[0], y: top + 14 * lines.length + 2, textAnchor: anchor, fontSize: 15, fontWeight: 600, fill: C.ink }, Math.round(vals[i])));
    });
    return h('svg', { viewBox: [-pad, -26, size + 2 * pad, size + 44].join(' '), role: 'img', 'aria-label': 'Radar de percentiles', className: 'rx-radar', style: { fontFamily: 'Inter,system-ui,sans-serif' } }, kids);
  }

  function Count(props) {
    var v = useTween([props.on ? props.to : 0], 1100)[0];
    return h('span', null, fmt(v, props.d) + (props.suffix || ''));
  }

  function Tabs(props) {
    return h('div', { className: 'rx-tabs', role: 'tablist' }, P.map(function (p, i) {
      return h('button', { key: p.id, role: 'tab', 'aria-selected': i === props.idx, className: i === props.idx ? 'on' : '', onClick: function () { props.set(i); } },
        h('b', null, p.name), props.sub ? h('small', null, p.pos) : null);
    }));
  }

  /* Hero card on the home page: rotates through the published reports. */
  function HeroCard() {
    var s = useState(0), idx = s[0], set = s[1];
    var t = useState(false), touched = t[0], touch = t[1];
    var v = useVisible();
    useEffect(function () {
      if (touched || REDUCED) return;
      var id = setInterval(function () { set(function (i) { return (i + 1) % P.length; }); }, 6000);
      return function () { clearInterval(id); };
    }, [touched]);
    var p = P[idx];
    return h('div', { ref: v[0], className: 'rx-hero' },
      h('div', { className: 'hd' }, h('b', { key: p.id, className: 'rx-fade' }, p.name), h('span', null, p.club + ' · LaLiga 2026/27')),
      h(Radar, { axes: p.pct.map(function (x) { return x.k; }), values: p.pct.map(function (x) { return x.v; }), labels: true, size: 340, on: v[1] }),
      h('div', { className: 'rx-dots' }, P.map(function (q, i) {
        return h('button', { key: q.id, 'aria-label': 'Ver ' + q.name, className: i === idx ? 'on' : '', onClick: function () { touch(true); set(i); } });
      })),
      h('div', { className: 'ft' }, h('span', null, 'Percentil frente a ' + p.group), h('a', { href: p.url }, 'Ver informe →')));
  }

  /* Explorer on /informes/: tabs, animated radar, bars and figures. */
  function Explorer() {
    var s = useState(0), idx = s[0], set = s[1];
    var v = useVisible(), on = v[1];
    var p = P[idx];
    var sorted = p.pct.slice().sort(function (a, b) { return b.v - a.v; });
    return h('div', { ref: v[0], className: 'rx-explorer' },
      h(Tabs, { idx: idx, set: set, sub: true }),
      h('div', { className: 'rx-body' },
        h('div', { className: 'rx-left' },
          h(Radar, { axes: p.pct.map(function (x) { return x.k; }), values: p.pct.map(function (x) { return x.v; }), labels: true, size: 340, on: on })),
        h('div', { className: 'rx-right', key: p.id },
          h('span', { className: 'eyebrow' }, p.ref + ' · ' + p.pos + ' · ' + p.club),
          h('h3', null, p.tagline),
          h('div', { className: 'rx-kpis' },
            h('div', null, h('b', null, h(Count, { to: p.minutes, on: on }), '′'), h('span', null, 'minutos en Liga')),
            h('div', null, h('b', null, h(Count, { to: p.goals, on: on })), h('span', null, 'goles · ' + fmt(p.xg, 2) + ' xG')),
            h('div', null, h('b', null, h(Count, { to: p.assists, on: on })), h('span', null, 'asistencias · ' + fmt(p.xa, 2) + ' xA'))),
          h('div', { className: 'rx-bars' }, sorted.map(function (x) {
            return h('div', { key: x.k, className: 'row' },
              h('span', null, x.k),
              h('i', null, h('em', { style: { width: (on ? x.v : 0) + '%', background: col(x.v) } })),
              h('b', null, x.v));
          })),
          h('p', { className: 'rx-cap' }, 'Percentil frente a ' + p.group + ' de LaLiga 2026/27. Fuente: FotMob, 22-12-2026.'),
          h('a', { className: 'btn', href: p.url }, 'Ver informe completo ', h('span', { className: 'ar' }, '→')))));
  }

  var MAP = { herocard: HeroCard, explorer: Explorer };
  document.querySelectorAll('[data-react]').forEach(function (el) {
    var Cmp = MAP[el.getAttribute('data-react')];
    if (!Cmp) return;
    el.classList.add('rx-on');
    ReactDOM.createRoot(el).render(h(Cmp));
  });
})();
