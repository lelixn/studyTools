/**
 * Feedback inbox — reads submissions saved by feedback.js (`studytools_feedback_submissions`).
 */
document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.getElementById('feedback-admin-body');
    const emptyEl = document.getElementById('feedback-admin-empty');
    const countEl = document.getElementById('feedback-admin-count');
    const clearBtn = document.getElementById('clear-feedback-btn');
    const KEY = 'studytools_feedback_submissions';

    function loadList() {
        let list = [];
        try {
            list = JSON.parse(localStorage.getItem(KEY)) || [];
        } catch {
            list = [];
        }
        if (!Array.isArray(list)) list = [];

        if (tbody) tbody.innerHTML = '';
        if (list.length === 0) {
            if (emptyEl) emptyEl.style.display = 'block';
            if (countEl) countEl.textContent = '0 messages';
            return;
        }
        if (emptyEl) emptyEl.style.display = 'none';
        if (countEl) countEl.textContent = `${list.length} message${list.length === 1 ? '' : 's'}`;

        const sorted = [...list].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
        function escapeHtml(str) {
            const d = document.createElement('div');
            d.textContent = str == null ? '' : String(str);
            return d.innerHTML;
        }

        sorted.forEach((item) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid var(--border-color)';
            const when = item.at ? new Date(item.at).toLocaleString() : '—';
            tr.innerHTML = `
                <td style="padding: 0.75rem; vertical-align: top; font-size: 0.85rem; color: var(--text-secondary); white-space: nowrap;">${escapeHtml(when)}</td>
                <td style="padding: 0.75rem; vertical-align: top;">${escapeHtml(item.name || '—')}</td>
                <td style="padding: 0.75rem; vertical-align: top; font-size: 0.9rem;">${escapeHtml(item.email || '—')}</td>
                <td style="padding: 0.75rem; vertical-align: top;">${'★'.repeat(Number(item.rating) || 0)}</td>
                <td style="padding: 0.75rem; vertical-align: top; max-width: 280px; word-break: break-word;">${escapeHtml(item.message || '')}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    clearBtn?.addEventListener('click', () => {
        if (!confirm('Remove all stored feedback on this device?')) return;
        localStorage.removeItem(KEY);
        if (typeof showToast === 'function') showToast('Feedback list cleared.', 'info');
        loadList();
    });

    loadList();
});
