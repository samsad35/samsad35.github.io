/* =========================================================
   Shared behaviour: theme, publications, videos, lightbox.
   ========================================================= */
(function () {
    'use strict';

    /* ---------- Theme ---------- */
    const root = document.documentElement;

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
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        setThemeIcon();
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

    function pubHTML(p, i) {
        let venue = `${esc(p.venue)}, ${esc(p.date || p.year)}`;
        (p.badges || []).forEach(b => { venue += `, ${esc(b)}`; });
        if (p.oral) venue += ' &nbsp;<span class="oral">(oral)</span>';
        const links = (p.links || []).map(l =>
            `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`
        ).join(' / ');
        const absId = `abs-${i}`;
        return `
        <article class="pub" data-type="${esc(p.type)}"${p.selected ? ' data-selected="true"' : ''}>
            <a class="pub-thumb${p.cover ? ' cover' : ''}" href="${esc(p.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
                ${mediaHTML(p.media, p.title)}
                ${p.hover ? `<span class="alt">${mediaHTML(p.hover, '')}</span>` : ''}
            </a>
            <div class="pub-body">
                <h3 class="pub-title"><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a></h3>
                <p class="pub-authors">${authorsHTML(p.authors)}</p>
                <p class="pub-venue">${venue}</p>
                <p class="pub-links">${links}<span class="abs-wrap"> / <button type="button" class="abs-toggle" aria-expanded="false" aria-controls="${absId}">abstract</button></span></p>
                <p class="pub-abstract" id="${absId}">${esc(p.abstract)}</p>
            </div>
        </article>`;
    }

    function renderSelected(el) {
        const pubs = (window.PUBLICATIONS || []).filter(p => p.selected);
        el.innerHTML = pubs.map(pubHTML).join('');
        el.querySelectorAll('.abs-wrap, .pub-abstract').forEach(b => b.remove());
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
        let filter = 'all';

        // ?filter=selected from the home page link
        const params = new URLSearchParams(location.search);
        if (params.get('filter')) filter = params.get('filter');

        function apply() {
            const q = (search && search.value || '').toLowerCase().trim();
            let visible = 0;
            el.querySelectorAll('.pub').forEach(card => {
                const okFilter = filter === 'all'
                    || (filter === 'selected' && card.dataset.selected === 'true')
                    || card.dataset.type === filter;
                const okQuery = !q || card.textContent.toLowerCase().includes(q);
                const show = okFilter && okQuery;
                card.hidden = !show;
                if (show) visible++;
            });
            el.querySelectorAll('.year-group').forEach(g => {
                g.hidden = !g.querySelector('.pub:not([hidden])');
            });
            filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
            if (empty) empty.classList.toggle('visible', visible === 0);
        }

        filterBtns.forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; apply(); }));
        if (search) {
            search.addEventListener('input', apply);
            search.addEventListener('keydown', e => { if (e.key === 'Escape') { search.value = ''; apply(); } });
        }
        apply();
    }

    function initAbstractToggles() {
        document.addEventListener('click', e => {
            const btn = e.target.closest('.abs-toggle');
            if (!btn) return;
            const card = btn.closest('.pub');
            const open = card.classList.toggle('open');
            btn.setAttribute('aria-expanded', String(open));
        });
    }

    /* ---------- Videos (ex-GIFs): play only when visible ---------- */
    function initVideos() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
            img.src = it.dataset.full;
            img.alt = it.dataset.title || '';
            cap.textContent = it.dataset.title || '';
        }

        items.forEach((it, i) => it.addEventListener('click', () => { show(i); dialog.showModal(); }));
        dialog.querySelector('.lb-close').addEventListener('click', () => dialog.close());
        dialog.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
        dialog.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
        dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft') show(idx - 1);
            if (e.key === 'ArrowRight') show(idx + 1);
        });
    }

    /* ---------- Boot ---------- */
    document.addEventListener('DOMContentLoaded', () => {
        setThemeIcon();
        const t = document.getElementById('theme-toggle');
        if (t) t.addEventListener('click', toggleTheme);

        const sel = document.getElementById('selected-pubs');
        if (sel) renderSelected(sel);
        const all = document.getElementById('all-pubs');
        if (all) renderResearch(all);

        initAbstractToggles();
        initVideos();
        initLightbox();

        const y = document.getElementById('year');
        if (y) y.textContent = new Date().getFullYear();
    });
})();
