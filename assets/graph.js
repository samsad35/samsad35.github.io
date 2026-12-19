/* Research graph: papers linked to the themes they touch.
   Data comes from assets/publications.js (themes + short names).
   Hover to highlight, drag to move, click a theme to filter the list,
   click a paper to jump to it. */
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

    // small deterministic random so the layout is the same on every visit
    function rng(seed) {
        return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    }

    function build(host) {
        const pubs = window.PUBLICATIONS || [];
        const themes = window.THEMES || [];
        host.innerHTML = '';

        const W = Math.max(host.clientWidth, 340);
        const small = W < 640;
        const H = small ? 600 : 540;
        const rand = rng(7);

        const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'graph-svg', role: 'img',
            'aria-label': 'Graph linking each publication to its research themes' }, host);
        const gLinks = el('g', { class: 'g-links' }, svg);
        const gNodes = el('g', { class: 'g-nodes' }, svg);
        const tip = document.createElement('div');
        tip.className = 'graph-tip';
        tip.hidden = true;
        host.appendChild(tip);

        /* ---- nodes ---- */
        const cx = W / 2, cy = H / 2;
        const rx = W * (small ? 0.38 : 0.42), ry = H * 0.42;
        const nodes = [];
        const byId = {};

        themes.forEach((t, i) => {
            const a = -Math.PI / 2 + (i / themes.length) * Math.PI * 2;
            const n = { id: 't:' + t.id, kind: 'theme', theme: t.id, label: t.label,
                ax: cx + rx * Math.cos(a), ay: cy + ry * Math.sin(a) };
            n.x = n.ax; n.y = n.ay; n.vx = 0; n.vy = 0;
            nodes.push(n); byId[n.id] = n;
        });

        pubs.forEach((p, i) => {
            const ts = (p.themes || []).map(t => byId['t:' + t]).filter(Boolean);
            const mx = ts.reduce((s, t) => s + t.x, 0) / (ts.length || 1);
            const my = ts.reduce((s, t) => s + t.y, 0) / (ts.length || 1);
            const n = { id: 'p:' + i, kind: 'pub', idx: i, pub: p, label: p.short || p.title,
                themes: (p.themes || []),
                x: (mx * 0.7 + cx * 0.3) + (rand() - 0.5) * 60,
                y: (my * 0.7 + cy * 0.3) + (rand() - 0.5) * 60, vx: 0, vy: 0 };
            nodes.push(n); byId[n.id] = n;
        });

        // blog posts: same kind of node as a paper, drawn as a diamond
        (window.BLOGS || []).forEach((b, i) => {
            const ts = (b.themes || []).map(t => byId['t:' + t]).filter(Boolean);
            const mx = ts.reduce((s, t) => s + t.x, 0) / (ts.length || 1);
            const my = ts.reduce((s, t) => s + t.y, 0) / (ts.length || 1);
            const n = { id: 'b:' + i, kind: 'pub', blog: b, label: b.short || b.title,
                pub: { title: b.title, venue: 'Blog post', year: b.date },
                themes: (b.themes || []),
                x: (mx * 0.7 + cx * 0.3) + (rand() - 0.5) * 60,
                y: (my * 0.7 + cy * 0.3) + (rand() - 0.5) * 60, vx: 0, vy: 0 };
            nodes.push(n); byId[n.id] = n;
        });

        const links = [];
        nodes.filter(n => n.kind === 'pub').forEach(n => {
            n.themes.forEach(t => { if (byId['t:' + t]) links.push({ s: n, t: byId['t:' + t], theme: t }); });
        });

        /* ---- draw ---- */
        links.forEach(l => {
            l.path = el('path', { class: `g-link th-${l.theme}` }, gLinks);
        });

        nodes.forEach(n => {
            const g = el('g', { class: `g-node g-${n.kind}` + (n.kind === 'theme' ? ` th-${n.theme}` : '') +
                (n.kind === 'pub' && n.pub.selected ? ' starred' : '') + (n.blog ? ' g-blog' : ''), tabindex: '0' }, gNodes);
            n.g = g;
            if (n.kind === 'theme') {
                const text = el('text', { class: 'g-tlabel', 'text-anchor': 'middle', dy: '0.35em' }, g);
                text.textContent = n.label;
                const w = text.getComputedTextLength() + 26;
                const pill = el('rect', { class: 'g-pill', x: -w / 2, y: -15, width: w, height: 30, rx: 15 });
                g.insertBefore(pill, text); // pill behind the label
                n.w = w;
                g.setAttribute('aria-label', `${n.label}: filter publications`);
            } else {
                if (n.blog) el('rect', { class: 'g-dot g-diamond', x: -6, y: -6, width: 12, height: 12, rx: 2, transform: 'rotate(45)' }, g);
                else el('circle', { class: 'g-dot', r: n.pub.selected ? 7 : 5.5 }, g);
                const text = el('text', { class: 'g-plabel', x: 11, dy: '0.35em' }, g);
                text.textContent = n.label;
                n.lw = text.getComputedTextLength() + 14;
                g.setAttribute('aria-label', n.blog ? `Blog post: ${n.blog.title} (opens the post)` : `${n.pub.title} (${n.pub.venue} ${n.pub.year})`);
            }
        });

        /* ---- physics ---- */
        let alpha = 1;
        let running = false;
        let dragging = null;

        function tick() {
            const k = alpha;
            // repulsion
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i], b = nodes[j];
                    let dx = b.x - a.x, dy = b.y - a.y;
                    let d2 = dx * dx + dy * dy || 0.01;
                    const both = (a.kind === 'theme') + (b.kind === 'theme');
                    const strength = (both === 2 ? 9000 : both === 1 ? 2600 : 1500) * k;
                    const d = Math.sqrt(d2);
                    const f = strength / d2;
                    dx /= d; dy /= d;
                    a.vx -= dx * f; a.vy -= dy * f;
                    b.vx += dx * f; b.vy += dy * f;
                }
            }
            // springs
            links.forEach(l => {
                const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y;
                const d = Math.sqrt(dx * dx + dy * dy) || 1;
                const target = small ? 110 : 150;
                const f = (d - target) * 0.03 * k;
                l.s.vx += dx / d * f; l.s.vy += dy / d * f;
                l.t.vx -= dx / d * f * 0.25; l.t.vy -= dy / d * f * 0.25;
            });
            nodes.forEach(n => {
                if (n.kind === 'theme') { // themes stay near their place on the ring
                    n.vx += (n.ax - n.x) * 0.04 * k;
                    n.vy += (n.ay - n.y) * 0.04 * k;
                } else {
                    n.vx += (cx - n.x) * 0.004 * k;
                    n.vy += (cy - n.y) * 0.004 * k;
                }
                if (n === dragging) { n.vx = 0; n.vy = 0; return; }
                n.vx *= 0.6; n.vy *= 0.6;
                n.x += n.vx; n.y += n.vy;
                const m = n.kind === 'theme' ? (n.w / 2 + 6) : 14;
                n.x = Math.max(m, Math.min(W - m - (n.kind === 'pub' ? 70 : 0), n.x));
                n.y = Math.max(20, Math.min(H - 20, n.y));
            });
            collide();
            alpha *= 0.985;
        }

        // keep labels from overlapping: each node is a box (pill, or dot + label)
        function box(n) {
            if (n.kind === 'theme') return { x: n.x, y: n.y, hw: n.w / 2 + 6, hh: 19 };
            return { x: n.x + n.lw / 2 - 6, y: n.y, hw: n.lw / 2 + 4, hh: 11 };
        }
        function collide() {
            for (let it = 0; it < 2; it++) {
                for (let i = 0; i < nodes.length; i++) {
                    for (let j = i + 1; j < nodes.length; j++) {
                        const a = nodes[i], b = nodes[j];
                        const A = box(a), B = box(b);
                        const ox = A.hw + B.hw - Math.abs(B.x - A.x);
                        const oy = A.hh + B.hh - Math.abs(B.y - A.y);
                        if (ox <= 0 || oy <= 0) continue;
                        // push along the axis with the smaller overlap
                        const wa = a === dragging ? 0 : (a.kind === 'theme' ? 0.2 : 1);
                        const wb = b === dragging ? 0 : (b.kind === 'theme' ? 0.2 : 1);
                        const sum = wa + wb || 1;
                        if (oy < ox) {
                            const s = (B.y >= A.y ? 1 : -1) * oy;
                            a.y -= s * wa / sum; b.y += s * wb / sum;
                        } else {
                            const s = (B.x >= A.x ? 1 : -1) * ox;
                            a.x -= s * wa / sum; b.x += s * wb / sum;
                        }
                    }
                }
            }
        }

        function render() {
            links.forEach(l => {
                const mx = (l.s.x + l.t.x) / 2, my = (l.s.y + l.t.y) / 2;
                // slight curve, bent towards the centre
                const qx = mx + (cx - mx) * 0.12, qy = my + (cy - my) * 0.12;
                l.path.setAttribute('d', `M${l.s.x},${l.s.y} Q${qx},${qy} ${l.t.x},${l.t.y}`);
            });
            nodes.forEach(n => n.g.setAttribute('transform', `translate(${n.x},${n.y})`));
        }

        function loop() {
            tick(); render();
            if (alpha > 0.02 || dragging) requestAnimationFrame(loop);
            else running = false;
        }

        function reheat(a) {
            alpha = Math.max(alpha, a);
            if (reduceMotion) { for (let i = 0; i < 200; i++) tick(); render(); return; }
            if (!running) { running = true; requestAnimationFrame(loop); }
        }

        // settle a bit before the first paint, then let it breathe
        for (let i = 0; i < 160; i++) tick();
        alpha = 0.25;
        render();
        reheat(0.25);

        /* ---- highlight ---- */
        function focus(n) {
            svg.classList.add('focus');
            const on = new Set([n.id]);
            links.forEach(l => {
                if (l.s === n || l.t === n) {
                    on.add(l.s.id); on.add(l.t.id);
                    l.path.classList.add('on');
                } else l.path.classList.remove('on');
            });
            nodes.forEach(m => m.g.classList.toggle('on', on.has(m.id)));
        }

        function unfocus() {
            svg.classList.remove('focus');
            links.forEach(l => l.path.classList.remove('on'));
            nodes.forEach(m => m.g.classList.remove('on'));
            tip.hidden = true;
        }

        function showTip(n) {
            if (n.kind !== 'pub') { tip.hidden = true; return; }
            const p = n.pub;
            tip.innerHTML = '';
            const b = document.createElement('strong');
            b.textContent = p.title;
            const s = document.createElement('span');
            s.textContent = `${p.venue}, ${p.year}` + (p.oral ? ' (oral)' : '');
            tip.append(b, s);
            tip.hidden = false;
            const scale = host.clientWidth / W;
            let left = n.x * scale + 14, top = n.y * scale + 14;
            if (left > host.clientWidth - 280) left = Math.max(0, n.x * scale - 290);
            tip.style.left = left + 'px';
            tip.style.top = top + 'px';
        }

        function activate(n) {
            if (n.kind === 'theme') {
                document.dispatchEvent(new CustomEvent('theme-filter', { detail: n.theme }));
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

        /* ---- pointer: hover, drag, click ---- */
        function toSvg(e) {
            const r = svg.getBoundingClientRect();
            return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
        }

        nodes.forEach(n => {
            const g = n.g;
            g.addEventListener('pointerenter', () => { if (!dragging) { focus(n); showTip(n); } });
            g.addEventListener('pointerleave', () => { if (!dragging) unfocus(); });
            g.addEventListener('focus', () => { focus(n); showTip(n); });
            g.addEventListener('blur', unfocus);
            g.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(n); }
            });

            let start = null;
            g.addEventListener('pointerdown', e => {
                start = { x: e.clientX, y: e.clientY, moved: false };
                dragging = n;
                g.setPointerCapture(e.pointerId);
                svg.classList.add('dragging');
                reheat(0.3);
            });
            g.addEventListener('pointermove', e => {
                if (dragging !== n || !start) return;
                if (Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 4) start.moved = true;
                const p = toSvg(e);
                n.x = p.x; n.y = p.y;
                if (n.kind === 'theme') { n.ax = p.x; n.ay = p.y; }
                tip.hidden = true;
                alpha = Math.max(alpha, 0.3);
            });
            g.addEventListener('pointerup', () => {
                const click = start && !start.moved;
                dragging = null; start = null;
                svg.classList.remove('dragging');
                reheat(0.2);
                if (click) activate(n);
            });
        });

        svg.addEventListener('pointerleave', () => { if (!dragging) unfocus(); });

        // reflect the active theme filter in the graph
        document.addEventListener('filter-changed', e => {
            const t = e.detail && e.detail.startsWith('theme:') ? e.detail.slice(6) : null;
            nodes.forEach(n => n.g.classList.toggle('active', !!t && n.kind === 'theme' && n.theme === t));
            document.querySelectorAll('.legend button').forEach(b =>
                b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
        });
    }

    function buildLegend() {
        const box = document.getElementById('graph-legend');
        if (!box) return;
        box.innerHTML = (window.THEMES || []).map(t =>
            `<button type="button" class="th-${t.id}" data-theme="${t.id}" aria-pressed="false"><i></i>${t.label}</button>`
        ).join('');
        box.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) return;
            const on = b.getAttribute('aria-pressed') === 'true';
            document.dispatchEvent(new CustomEvent('theme-filter', { detail: on ? null : b.dataset.theme }));
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const host = document.getElementById('graph');
        if (!host) return;
        buildLegend();
        build(host);
        let w = host.clientWidth;
        window.addEventListener('resize', () => {
            if (Math.abs(host.clientWidth - w) > 60) { w = host.clientWidth; build(host); }
        });
    });
})();
