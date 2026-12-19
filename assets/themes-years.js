/* Research themes over the years: one row per theme, one column per year,
   one dot per paper. Built from window.PUBLICATIONS / window.THEMES. */
(function () {
    'use strict';

    const root = document.getElementById('theme-years');
    const pubs = window.PUBLICATIONS;
    const themes = window.THEMES;
    if (!root || !pubs || !themes) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const label = id => (themes.find(t => t.id === id) || { label: id }).label;

    const years = [...new Set(pubs.map(p => p.year))].sort((a, b) => a - b);
    const rows = themes
        .map(t => ({ t, papers: pubs.map((p, i) => ({ p, i })).filter(x => (x.p.themes || []).includes(t.id)) }))
        .filter(r => r.papers.length)
        .sort((a, b) => b.papers.length - a.papers.length);
    const max = Math.max(...rows.map(r => r.papers.length));

    root.style.setProperty('--years', years.length);
    let html = '<div class="ty-row ty-head" aria-hidden="true"><span></span>' +
        years.map(y => `<span class="ty-year">${y}</span>`).join('') + '<span></span></div>';
    rows.forEach((r, ri) => {
        html += `<div class="ty-row th-${r.t.id}" data-theme="${r.t.id}">` +
            `<button type="button" class="ty-label" data-theme="${r.t.id}" aria-pressed="false"><i></i>${esc(r.t.label)}</button>`;
        years.forEach((y, yi) => {
            const ps = r.papers.filter(x => x.p.year === y);
            html += '<span class="ty-cell">' + ps.map((x, k) =>
                `<a class="ty-dot${x.p.selected ? ' sel' : ''}" href="#pub-${x.i}" data-pub="${x.i}" ` +
                `style="--d:${(yi * 90 + ri * 35 + k * 25)}ms" aria-label="${esc(x.p.short || x.p.title)}, ${y}"></a>`
            ).join('') + '</span>';
        });
        html += `<span class="ty-count"><b style="--r:${(r.papers.length / max).toFixed(3)}"></b>${r.papers.length}</span></div>`;
    });
    root.innerHTML = html;

    const tip = document.createElement('div');
    tip.className = 'graph-tip';
    tip.hidden = true;
    root.appendChild(tip);

    /* ---------- hover / focus a paper: light it up in every theme ---------- */
    function show(dot) {
        const i = dot.dataset.pub;
        const p = pubs[i];
        root.classList.add('ty-focus');
        root.querySelectorAll('.ty-dot').forEach(d => d.classList.toggle('on', d.dataset.pub === i));
        root.querySelectorAll('.ty-row[data-theme]').forEach(row =>
            row.classList.toggle('on', !!row.querySelector(`.ty-dot[data-pub="${i}"]`)));

        tip.innerHTML = `<strong>${esc(p.title)}</strong><span>${esc(p.venue)}, ${p.year}</span>` +
            `<em>${(p.themes || []).map(label).map(esc).join(' · ')}</em>`;
        tip.hidden = false;
        const r = root.getBoundingClientRect();
        const d = dot.getBoundingClientRect();
        const w = tip.offsetWidth;
        // beside the year column, so the lit dots of the same paper stay visible
        const cell = dot.closest('.ty-cell').getBoundingClientRect();
        let left = cell.right - r.left + 10;
        if (left + w > r.width - 8) left = cell.left - r.left - w - 10;
        left = Math.max(8, left);
        let top = d.top - r.top + d.height / 2 - tip.offsetHeight / 2;
        top = Math.max(4, Math.min(top, r.height - tip.offsetHeight - 4));
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
    }
    function hide() {
        root.classList.remove('ty-focus');
        root.querySelectorAll('.on').forEach(el => el.classList.remove('on'));
        tip.hidden = true;
    }
    root.addEventListener('mouseover', e => { const d = e.target.closest('.ty-dot'); if (d) show(d); });
    root.addEventListener('mouseout', e => { if (e.target.closest('.ty-dot')) hide(); });
    root.addEventListener('focusin', e => { const d = e.target.closest('.ty-dot'); if (d) show(d); });
    root.addEventListener('focusout', hide);

    /* ---------- clicks ---------- */
    root.addEventListener('click', e => {
        const dot = e.target.closest('.ty-dot');
        if (dot) {
            e.preventDefault();
            const card = document.getElementById('pub-' + dot.dataset.pub);
            if (!card) return;
            document.dispatchEvent(new CustomEvent('theme-filter', { detail: null }));
            card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            card.classList.remove('flash');
            void card.offsetWidth;
            card.classList.add('flash');
            return;
        }
        const btn = e.target.closest('.ty-label');
        if (btn) {
            const on = btn.getAttribute('aria-pressed') === 'true';
            document.dispatchEvent(new CustomEvent('theme-filter', { detail: on ? null : btn.dataset.theme }));
        }
    });

    // reflect the active theme filter
    document.addEventListener('filter-changed', e => {
        const t = e.detail && e.detail.startsWith('theme:') ? e.detail.slice(6) : null;
        root.querySelectorAll('.ty-label').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
        root.classList.toggle('ty-filtered', !!t);
        root.querySelectorAll('.ty-row[data-theme]').forEach(row => row.classList.toggle('active', row.dataset.theme === t));
    });

    /* ---------- dots pop in when the chart scrolls into view ---------- */
    if (reduceMotion || !('IntersectionObserver' in window)) {
        root.classList.add('in');
    } else {
        const io = new IntersectionObserver(entries => {
            if (entries.some(en => en.isIntersecting)) { root.classList.add('in'); io.disconnect(); }
        }, { threshold: 0.25 });
        io.observe(root);
    }
})();
