/* Research map: themes on the left, papers on the right, a curve for each
   theme a paper touches. Both columns are ordered so that lines cross as
   little as possible, and labels never overlap.
   Data comes from assets/publications.js (themes, short names, blog posts).
   Hover to highlight, click a theme to filter the list, click a paper to jump to it. */
(function () {
    'use strict';

    const NS = 'http://www.w3.org/2000/svg';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function el(name, attrs, parent) {
        const n = document.createElementNS(NS, name);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(n);
        return n;
    }

    function build(host) {
        host.innerHTML = '';

        /* ---- data ---- */
        const papers = [];
        (window.PUBLICATIONS || []).forEach((p, idx) => papers.push({
            kind: 'pub', idx, label: p.short || p.title, year: p.year, themes: p.themes || [],
            selected: !!p.selected, tip: [p.title, `${p.venue}, ${p.year}` + (p.oral ? ' (oral)' : '')]
        }));
        (window.BLOGS || []).forEach(b => papers.push({
            kind: 'pub', blog: b, label: b.short || b.title, year: (String(b.date).match(/\d{4}/) || [''])[0],
            themes: b.themes || [], tip: [b.title, `Blog post, ${b.date}`]
        }));
        const count = {};
        papers.forEach(p => p.themes.forEach(t => { count[t] = (count[t] || 0) + 1; }));
        const themes = (window.THEMES || []).filter(t => count[t.id])
            .map(t => ({ kind: 'theme', id: t.id, label: t.label, n: count[t.id] }));
        const byId = {};
        themes.forEach(t => { byId[t.id] = t; });
        papers.forEach(p => { p.themes = p.themes.filter(t => byId[t]); });

        /* ---- order both columns to reduce crossings (barycentre sweeps) ---- */
        themes.forEach((t, i) => { t.pos = i; });
        const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
        for (let it = 0; it < 6; it++) {
            papers.forEach((p, i) => { p.key = mean(p.themes.map(t => byId[t].pos)) + i * 1e-6; });
            papers.sort((a, b) => a.key - b.key).forEach((p, i) => { p.pos = i / Math.max(1, papers.length - 1); });
            themes.forEach((t, i) => {
                t.key = mean(papers.filter(p => p.themes.includes(t.id)).map(p => p.pos)) + i * 1e-6;
            });
            themes.sort((a, b) => a.key - b.key).forEach((t, i) => { t.pos = i; });
        }

        /* ---- geometry ---- */
        const W = Math.max(host.clientWidth, 560);
        const row = 26, pad = 26;
        const H = pad * 2 + (papers.length - 1) * row;
        const xTheme = Math.round(W * 0.27);  // right edge of the theme pills
        const xPaper = Math.round(W * 0.6);   // paper dots
        const gap = themes.length > 1 ? (H - pad * 2 - 30) / (themes.length - 1) : 0;
        themes.forEach((t, i) => { t.x = xTheme; t.y = pad + 15 + i * gap; });
        papers.forEach((p, i) => { p.x = xPaper; p.y = pad + i * row; });

        const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'graph-svg', role: 'img',
            'aria-label': 'Graph linking each publication to its research themes' }, host);
        const gLinks = el('g', { class: 'g-links' }, svg);
        const gNodes = el('g', { class: 'g-nodes' }, svg);
        const tip = document.createElement('div');
        tip.className = 'graph-tip';
        tip.hidden = true;
        host.appendChild(tip);

        /* ---- links ---- */
        const links = [];
        papers.forEach(p => p.themes.forEach(id => {
            const t = byId[id];
            const x1 = t.x + 4, x2 = p.x - 7, mx = (x1 + x2) / 2;
            const path = el('path', { class: `g-link th-${id}`,
                d: `M${x1},${t.y} C${mx},${t.y} ${mx},${p.y} ${x2},${p.y}` }, gLinks);
            links.push({ s: p, t, path });
        }));

        /* ---- nodes ---- */
        themes.forEach(t => {
            const g = el('g', { class: `g-node g-theme th-${t.id}`, tabindex: '0', transform: `translate(${t.x},${t.y})`,
                'aria-label': `${t.label}, ${t.n} papers: filter publications` }, gNodes);
            const text = el('text', { class: 'g-tlabel', 'text-anchor': 'end', dy: '0.35em', x: -14 }, g);
            text.textContent = t.label;
            const num = el('tspan', { class: 'g-count', dx: 6 }, text);
            num.textContent = t.n;
            const w = text.getComputedTextLength() + 28;
            g.insertBefore(el('rect', { class: 'g-pill', x: -w, y: -15, width: w, height: 30, rx: 15 }), text);
            t.g = g;
        });

        papers.forEach(p => {
            const g = el('g', { class: 'g-node g-pub' + (p.selected ? ' starred' : '') + (p.blog ? ' g-blog' : ''),
                tabindex: '0', transform: `translate(${p.x},${p.y})`,
                'aria-label': p.blog ? `Blog post: ${p.tip[0]} (opens the post)` : `${p.tip[0]} (${p.tip[1]})` }, gNodes);
            if (p.blog) el('rect', { class: 'g-dot g-diamond', x: -5, y: -5, width: 10, height: 10, rx: 2, transform: 'rotate(45)' }, g);
            else el('circle', { class: 'g-dot', r: p.selected ? 6 : 5 }, g);
            const text = el('text', { class: 'g-plabel', x: 13, dy: '0.35em' }, g);
            text.textContent = p.label;
            const yr = el('tspan', { class: 'g-year', dx: 7 }, text);
            yr.textContent = p.year;
            p.g = g;
        });

        /* ---- highlight ---- */
        let active = null; // theme chosen in the filters
        function light(n) {
            const on = new Set(n ? [n] : []);
            links.forEach(l => {
                const hit = !!n && (l.s === n || l.t === n);
                l.path.classList.toggle('on', hit);
                if (hit) { on.add(l.s); on.add(l.t); }
            });
            svg.classList.toggle('focus', !!n);
            [...themes, ...papers].forEach(m => m.g.classList.toggle('on', on.has(m)));
        }
        const rest = () => { light(active ? byId[active] : null); tip.hidden = true; };

        function showTip(n) {
            if (n.kind !== 'pub') { tip.hidden = true; return; }
            tip.innerHTML = '';
            const b = document.createElement('strong');
            b.textContent = n.tip[0];
            const s = document.createElement('span');
            s.textContent = n.tip[1];
            tip.append(b, s);
            tip.hidden = false;
            const scale = host.clientWidth / W;
            const left = Math.min(n.x * scale + 14, host.clientWidth - 290);
            tip.style.left = Math.max(0, left) + 'px';
            tip.style.top = (n.y * scale + 16) + 'px';
        }

        function activate(n) {
            if (n.kind === 'theme') {
                document.dispatchEvent(new CustomEvent('theme-filter', { detail: active === n.id ? null : n.id }));
            } else if (n.blog) {
                window.location.href = n.blog.url;
            } else {
                const card = document.getElementById('pub-' + n.idx);
                if (!card) return;
                document.dispatchEvent(new CustomEvent('theme-filter', { detail: null }));
                card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
                card.classList.remove('flash');
                void card.offsetWidth;
                card.classList.add('flash');
            }
        }

        [...themes, ...papers].forEach(n => {
            const g = n.g;
            g.addEventListener('pointerenter', () => { light(n); showTip(n); });
            g.addEventListener('pointerleave', rest);
            g.addEventListener('focus', () => { light(n); showTip(n); });
            g.addEventListener('blur', rest);
            g.addEventListener('click', () => activate(n));
            g.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(n); }
            });
        });

        // reflect the active theme filter in the graph
        function showFilter(f) {
            active = f && f.startsWith('theme:') && byId[f.slice(6)] ? f.slice(6) : null;
            themes.forEach(t => t.g.classList.toggle('active', t.id === active));
            rest();
        }
        host._onFilter = e => showFilter(e.detail);
        // the list may already be filtered from the URL (?filter=theme:ssl)
        showFilter(new URLSearchParams(location.search).get('filter'));
    }

    document.addEventListener('DOMContentLoaded', () => {
        const host = document.getElementById('graph');
        if (!host) return;
        build(host);
        document.addEventListener('filter-changed', e => host._onFilter && host._onFilter(e));
        let w = host.clientWidth;
        window.addEventListener('resize', () => {
            if (Math.abs(host.clientWidth - w) > 60) { w = host.clientWidth; build(host); }
        });
    });
})();
