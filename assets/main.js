/* Shared behaviour: theme, header, publications, videos, lightbox. */
(function () {
    'use strict';

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme ---------- */
    function setThemeIcon() {
        const btn = document.getElementById('theme-toggle');
        if (!btn) return;
        const dark = root.getAttribute('data-theme') === 'dark';
        btn.innerHTML = dark
            ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
            : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
        const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
    }

    function toggleTheme() {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        const apply = () => {
            root.setAttribute('data-theme', next);
            setThemeIcon();
        };
        // cross-fade the whole page when the browser supports it
        if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
        else apply();
        try { localStorage.setItem('theme', next); } catch (e) {}
    }

    /* ---------- Header shadow on scroll ---------- */
    function initHeader() {
        const header = document.querySelector('.site-header');
        if (!header) return;
        const update = () => header.classList.toggle('scrolled', window.scrollY > 4);
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    /* ---------- Publications ---------- */
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function mediaHTML(m, alt) {
        if (!m) return '';
        if (m.video) {
            return `<video data-autoplay muted loop playsinline preload="none"${m.poster ? ` poster="${esc(m.poster)}"` : ''} aria-hidden="true"><source src="${esc(m.src)}" type="video/mp4"></video>`;
        }
        return `<img src="${esc(m.src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    }

    function authorsHTML(a) {
        return esc(a).replace(/Samir Sadok(\*?)/g, '<strong>Samir Sadok$1</strong>');
    }

    function bibtex(p) {
        const authors = p.authors.replace(/\*/g, '').split(',').map(s => s.trim()).filter(Boolean);
        const last = authors[0].split(' ').pop();
        const word = p.title.split(/[\s:,-]+/)[0];
        const key = (last + p.year + word).normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
        const fields = [
            ['title', `{${p.title}}`],
            ['author', authors.join(' and ')]
        ];
        let type = 'misc';
        if (p.type === 'conference') { type = 'inproceedings'; fields.push(['booktitle', p.venue]); }
        else if (p.type === 'journal') { type = 'article'; fields.push(['journal', p.venue]); }
        else fields.push(['howpublished', p.venue]);
        fields.push(['year', String(p.year)]);
        const arxiv = (p.links || []).find(l => /arxiv\.org/.test(l.url));
        const url = arxiv ? arxiv.url : p.url;
        if (url) fields.push(['url', url]);
        return `@${type}{${key},\n` + fields.map(([k, v]) => `  ${k} = {${v}}`).join(',\n') + '\n}';
    }

    function pubHTML(p, i, compact) {
        let venue = `${esc(p.venue)}, ${esc(p.year)}`;
        (p.badges || []).forEach(b => { venue += `, ${esc(b)}`; });
        if (p.oral) venue += ' &nbsp;<span class="oral">(oral)</span>';
        const links = (p.links || []).map(l =>
            `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`
        );
        const absId = `abs-${i}`;
        const bibId = `bib-${i}`;
        if (!compact) {
            if (p.abstract) links.push(`<button type="button" class="toggle" aria-expanded="false" aria-controls="${absId}">abstract</button>`);
            links.push(`<button type="button" class="toggle" aria-expanded="false" aria-controls="${bibId}">bibtex</button>`);
        }
        return `
        <article class="pub" id="pub-${i}" data-type="${esc(p.type)}" data-themes="${esc((p.themes || []).join(' '))}"${p.selected ? ' data-selected="true"' : ''}>
            ${p.url
                ? `<a class="pub-thumb${p.cover ? ' cover' : ''}" href="${esc(p.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">`
                : `<div class="pub-thumb${p.cover ? ' cover' : ''}${p.media ? '' : ' empty'}" aria-hidden="true">`}
                ${p.media ? mediaHTML(p.media, p.title) : `<span class="thumb-name">${esc(p.short || '')}</span>`}
                ${p.hover ? `<span class="alt">${mediaHTML(p.hover, '')}</span>` : ''}
            ${p.url ? '</a>' : '</div>'}
            <div class="pub-body">
                <h3 class="pub-title">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title)}</h3>
                <p class="pub-authors">${authorsHTML(p.authors)}</p>
                <p class="pub-venue">${venue}</p>
                <p class="pub-links">${links.join(' / ')}</p>
                ${compact ? '' : `
                ${p.abstract ? `<div class="panel" id="${absId}" inert><div><p class="pub-abstract">${esc(p.abstract)}</p></div></div>` : ''}
                <div class="panel" id="${bibId}" inert><div><div class="bib"><pre>${esc(bibtex(p))}</pre><button type="button" class="copy">copy</button></div></div></div>`}
            </div>
        </article>`;
    }

    function renderSelected(el) {
        const pubs = (window.PUBLICATIONS || []).filter(p => p.selected);
        el.innerHTML = pubs.map((p, i) => pubHTML(p, i, true)).join('');
    }

    /* highlight search matches in title / authors / venue */
    function clearMarks(card) {
        card.querySelectorAll('mark').forEach(m => {
            const parent = m.parentNode;
            m.replaceWith(document.createTextNode(m.textContent));
            parent.normalize();
        });
    }

    function markMatches(card, q) {
        const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        card.querySelectorAll('.pub-title a, .pub-authors, .pub-venue, .pub-abstract').forEach(el => {
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach(node => {
                const text = node.nodeValue;
                if (!re.test(text)) return;
                re.lastIndex = 0;
                const frag = document.createDocumentFragment();
                let last = 0;
                text.replace(re, (m, idx) => {
                    frag.appendChild(document.createTextNode(text.slice(last, idx)));
                    const mark = document.createElement('mark');
                    mark.textContent = m;
                    frag.appendChild(mark);
                    last = idx + m.length;
                });
                frag.appendChild(document.createTextNode(text.slice(last)));
                node.replaceWith(frag);
            });
        });
    }

    function renderResearch(el) {
        const pubs = window.PUBLICATIONS || [];
        const years = [...new Set(pubs.map(p => p.year))].sort((a, b) => b - a);
        let i = 0;
        el.innerHTML = years.map(y => `
            <section class="year-group">
                <h2 class="year">${y}</h2>
                ${pubs.filter(p => p.year === y).map(p => pubHTML(p, i++)).join('')}
            </section>`).join('');

        const search = document.getElementById('pub-search');
        const filterBtns = document.querySelectorAll('.filter');
        const empty = document.getElementById('empty');
        const params = new URLSearchParams(location.search);
        let filter = params.get('filter') || 'all';
        if (search && params.get('q')) search.value = params.get('q');

        function syncURL(q) {
            const p = new URLSearchParams();
            if (q) p.set('q', q);
            if (filter !== 'all') p.set('filter', filter);
            const url = location.pathname + (p.toString() ? `?${p}` : '');
            try { history.replaceState(null, '', url); } catch (e) {}
        }

        function apply() {
            const raw = (search && search.value || '').trim();
            const q = raw.toLowerCase();
            let visible = 0;
            el.querySelectorAll('.pub').forEach(card => {
                clearMarks(card);
                const okFilter = filter === 'all'
                    || (filter === 'selected' && card.dataset.selected === 'true')
                    || (filter.startsWith('theme:') && card.dataset.themes.split(' ').includes(filter.slice(6)))
                    || card.dataset.type === filter;
                const text = s => (card.querySelector(s) || {}).textContent || '';
                const visibleText = [text('.pub-title'), text('.pub-authors'), text('.pub-venue')].join(' ').toLowerCase();
                const inAbstract = !!q && text('.pub-abstract').toLowerCase().includes(q);
                const okQuery = !q || visibleText.includes(q) || inAbstract;
                const show = okFilter && okQuery;
                card.hidden = !show;

                // open the abstract automatically when the match is only there
                const absPanel = card.querySelector('.panel[id^="abs-"]');
                const absToggle = absPanel && card.querySelector(`[aria-controls="${absPanel.id}"]`);
                const autoOpen = show && inAbstract && !visibleText.includes(q) && q.length > 1;
                const setOpen = open => {
                    absPanel.classList.toggle('open', open);
                    absPanel.inert = !open;
                    absToggle.setAttribute('aria-expanded', String(open));
                };
                if (absPanel && autoOpen && !absPanel.classList.contains('open')) {
                    setOpen(true);
                    absPanel.dataset.auto = '1';
                } else if (absPanel && !autoOpen && absPanel.dataset.auto) {
                    setOpen(false);
                    delete absPanel.dataset.auto;
                }

                if (show) {
                    visible++;
                    if (q.length > 1) markMatches(card, raw);
                }
            });
            el.querySelectorAll('.year-group').forEach(g => {
                g.hidden = !g.querySelector('.pub:not([hidden])');
            });
            filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
            if (empty) empty.classList.toggle('visible', visible === 0);
            const chip = document.getElementById('theme-chip');
            if (chip) {
                const t = filter.startsWith('theme:') && (window.THEMES || []).find(x => x.id === filter.slice(6));
                chip.hidden = !t;
                if (t) {
                    chip.className = `theme-chip th-${t.id}`;
                    chip.querySelector('span').textContent = t.label;
                }
            }
            document.dispatchEvent(new CustomEvent('filter-changed', { detail: filter }));
            syncURL(raw);
        }

        filterBtns.forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; apply(); }));
        if (search) {
            search.addEventListener('input', apply);
            search.addEventListener('keydown', e => {
                if (e.key === 'Escape') { search.value = ''; apply(); search.blur(); }
            });
            // press "/" anywhere to search
            document.addEventListener('keydown', e => {
                if (e.key !== '/' || e.ctrlKey || e.metaKey) return;
                const tag = (document.activeElement && document.activeElement.tagName) || '';
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;
                e.preventDefault();
                search.focus();
            });
        }
        // theme chosen in the graph or its legend
        document.addEventListener('theme-filter', e => {
            filter = e.detail ? 'theme:' + e.detail : 'all';
            apply();
            if (e.detail) {
                const list = document.getElementById('pub-controls');
                if (list) list.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            }
        });
        const chip = document.getElementById('theme-chip');
        if (chip) chip.addEventListener('click', () => { filter = 'all'; apply(); });

        const reset = document.getElementById('reset');
        if (reset) reset.addEventListener('click', () => { filter = 'all'; if (search) search.value = ''; apply(); });
        apply();
    }

    function initPanels() {
        document.addEventListener('click', e => {
            const toggle = e.target.closest('.toggle');
            if (toggle) {
                const panel = document.getElementById(toggle.getAttribute('aria-controls'));
                const open = !panel.classList.contains('open');
                delete panel.dataset.auto; // the visitor took control
                panel.classList.toggle('open', open);
                panel.inert = !open;
                toggle.setAttribute('aria-expanded', String(open));
                return;
            }
            const copy = e.target.closest('.copy');
            if (copy) {
                const text = copy.parentNode.querySelector('pre').textContent;
                const done = () => {
                    copy.textContent = 'copied';
                    copy.classList.add('done');
                    setTimeout(() => { copy.textContent = 'copy'; copy.classList.remove('done'); }, 1500);
                };
                if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
                else {
                    const r = document.createRange();
                    r.selectNodeContents(copy.parentNode.querySelector('pre'));
                    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
                    document.execCommand('copy');
                    done();
                }
            }
        });
    }

    /* ---------- Videos (ex-GIFs): play only when visible ---------- */
    function initVideos() {
        if (reduceMotion) return;
        const videos = document.querySelectorAll('video[data-autoplay]');
        if (!('IntersectionObserver' in window)) {
            videos.forEach(v => { v.preload = 'auto'; v.play().catch(() => {}); });
            return;
        }
        const io = new IntersectionObserver(entries => {
            entries.forEach(({ target: v, isIntersecting }) => {
                if (isIntersecting) {
                    if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
                    v.play().catch(() => {});
                } else {
                    v.pause();
                }
            });
        }, { rootMargin: '200px 0px' });
        videos.forEach(v => io.observe(v));
    }

    /* ---------- Art lightbox ---------- */
    function initLightbox() {
        const dialog = document.getElementById('lightbox');
        const items = [...document.querySelectorAll('.art[data-full]')];
        if (!dialog || !items.length || typeof dialog.showModal !== 'function') return;
        const img = dialog.querySelector('img');
        const cap = dialog.querySelector('p');
        let idx = 0;

        function show(i) {
            idx = (i + items.length) % items.length;
            const it = items[idx];
            img.classList.remove('swap');
            void img.offsetWidth; // restart the fade
            img.classList.add('swap');
            img.src = it.dataset.full;
            img.alt = it.dataset.title || '';
            cap.textContent = it.dataset.title || '';
            // preload neighbours
            [idx - 1, idx + 1].forEach(n => {
                const next = items[(n + items.length) % items.length];
                new Image().src = next.dataset.full;
            });
        }

        function close() {
            dialog.classList.add('closing');
            setTimeout(() => { dialog.classList.remove('closing'); dialog.close(); }, reduceMotion ? 0 : 160);
        }

        items.forEach((it, i) => it.addEventListener('click', () => { show(i); dialog.showModal(); }));
        dialog.querySelector('.lb-close').addEventListener('click', close);
        dialog.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
        dialog.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
        dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
        dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
        dialog.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft') show(idx - 1);
            if (e.key === 'ArrowRight') show(idx + 1);
        });

        // swipe on touch screens
        let startX = null;
        dialog.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
        dialog.addEventListener('touchend', e => {
            if (startX === null) return;
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
            startX = null;
        });
    }

    /* ---------- News: filters + "older news" ---------- */
    function initNews() {
        const list = document.querySelector('.news');
        if (!list) return;
        const items = [...list.children];
        const buttons = document.querySelectorAll('[data-news]');
        const more = document.querySelector('.news-more');
        const SHOWN = 4;
        let type = 'all';
        let expanded = false;

        function apply() {
            const matching = items.filter(li => type === 'all' || li.dataset.type === type);
            items.forEach(li => { li.hidden = true; });
            matching.forEach((li, i) => { li.hidden = !expanded && i >= SHOWN; });
            buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.news === type)));
            if (more) {
                more.hidden = matching.length <= SHOWN;
                more.textContent = expanded ? 'Show less' : 'Older news';
            }
        }

        buttons.forEach(b => b.addEventListener('click', () => { type = b.dataset.news; expanded = false; apply(); }));
        if (more) more.addEventListener('click', () => { expanded = !expanded; apply(); });
        apply();
    }

    /* ---------- Citations per year (research page) ---------- */
    function renderCitations(el) {
        const c = window.CITATIONS;
        if (!c) { el.remove(); return; }
        const years = Object.keys(c.perYear).map(Number).sort((a, b) => a - b);
        const vals = years.map(y => c.perYear[y]);
        const W = 260, H = 96, padX = 14, top = 18, bottom = 20;
        const max = Math.max(...vals) || 1;
        const x = i => padX + (years.length > 1 ? i * (W - 2 * padX) / (years.length - 1) : (W - 2 * padX) / 2);
        const y = v => top + (1 - v / max) * (H - top - bottom);
        const pts = vals.map((v, i) => [x(i), y(v)]);
        // smooth curve through the points (Catmull-Rom to Bézier)
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
            const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
            const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
            d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1].toFixed(1)}`;
        }
        const base = H - bottom;
        const area = `${d} L${pts[pts.length - 1][0]},${base} L${pts[0][0]},${base} Z`;
        const points = pts.map(([px, py], i) => `
            <g class="cite-pt" tabindex="0" aria-label="${years[i]}: ${vals[i]} citations">
                <circle cx="${px}" cy="${py.toFixed(1)}" r="9" class="hit"/>
                <circle cx="${px}" cy="${py.toFixed(1)}" r="2.6" class="dot"/>
                <text x="${px}" y="${(py - 7).toFixed(1)}" text-anchor="middle" class="val">${vals[i]}</text>
                <text x="${px}" y="${H - 5}" text-anchor="middle" class="yr">${years[i]}</text>
            </g>`).join('');
        el.innerHTML = `
            <div class="cites-head">
                <a href="${esc(c.profile)}" target="_blank" rel="noopener"><strong>${c.total}</strong> citations</a>
                <span>h-index ${c.hIndex} · i10 ${c.i10}</span>
            </div>
            <svg viewBox="0 0 ${W} ${H}" class="cites-svg" role="img" aria-label="Citations per year: ${years.map((yr, i) => `${yr} ${vals[i]}`).join(', ')}">
                <defs><linearGradient id="cite-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" class="cite-stop" stop-opacity="0.22"/><stop offset="1" class="cite-stop" stop-opacity="0"/>
                </linearGradient></defs>
                <line x1="${padX}" x2="${W - padX}" y1="${base}" y2="${base}" class="axis"/>
                <path d="${area}" fill="url(#cite-fill)"/>
                <path d="${d}" class="line" pathLength="1"/>
                ${points}
            </svg>
            <p class="cites-note">Google Scholar, per year · ${esc(c.updated)}</p>`;
    }

    /* ---------- Boot ---------- */
    document.addEventListener('DOMContentLoaded', () => {
        setThemeIcon();
        const t = document.getElementById('theme-toggle');
        if (t) t.addEventListener('click', toggleTheme);
        initHeader();

        const sel = document.getElementById('selected-pubs');
        if (sel) renderSelected(sel);
        const all = document.getElementById('all-pubs');
        if (all) renderResearch(all);

        initPanels();
        const cites = document.getElementById('citations');
        if (cites) renderCitations(cites);
        initNews();
        // career timeline: on narrow screens start on the most recent years
        document.querySelectorAll('.career-scroll').forEach(el => { el.scrollLeft = el.scrollWidth; });
        initVideos();
        initLightbox();

        const y = document.getElementById('year');
        if (y) y.textContent = new Date().getFullYear();
    });
})();
