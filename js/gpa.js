/**
 * GPA calculator — vanilla JS. Persists course rows and history per user in localStorage.
 */
document.addEventListener('DOMContentLoaded', () => {
    const rowsEl = document.getElementById('gpa-rows');
    const addBtn = document.getElementById('add-course-btn');
    const totalPointsEl = document.getElementById('total-points');
    const totalCreditsEl = document.getElementById('total-credits');
    const currentGPAEl = document.getElementById('current-gpa');
    const historyListEl = document.getElementById('gpa-history-list');
    const saveHistoryBtn = document.getElementById('save-gpa-history');

    if (!rowsEl || !addBtn || !totalPointsEl || !totalCreditsEl || !currentGPAEl) return;

    const gradeMap = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'F': 0.0
    };

    const gradeOptionsHtml = Object.keys(gradeMap)
        .map((g) => `<option value="${g}">${g}</option>`)
        .join('');

    function userEmail() {
        try {
            const u = JSON.parse(localStorage.getItem('studytools_user'));
            return u && u.email ? String(u.email) : 'guest';
        } catch {
            return 'guest';
        }
    }

    function slugify(email) {
        return email.replace(/[^a-zA-Z0-9]/g, '_');
    }

    function coursesKey() {
        return `studytools_gpa_courses_${slugify(userEmail())}`;
    }

    function historyKey() {
        return `studytools_gpa_history_${slugify(userEmail())}`;
    }

    function loadCoursesFromStorage() {
        try {
            const raw = localStorage.getItem(coursesKey());
            const list = raw ? JSON.parse(raw) : null;
            if (Array.isArray(list) && list.length) return list;
        } catch {
            // ignore
        }

        // Backward compatibility migration from old shared key.
        try {
            const legacyRaw = localStorage.getItem('studytools_gpa_courses');
            const legacy = legacyRaw ? JSON.parse(legacyRaw) : null;
            if (Array.isArray(legacy) && legacy.length) {
                localStorage.setItem(coursesKey(), JSON.stringify(legacy));
                return legacy;
            }
        } catch {
            // ignore
        }

        return [
            { course: 'Introduction to CS', grade: 'A', credits: 4 },
            { course: 'Mathematics I', grade: 'B+', credits: 3 }
        ];
    }

    function loadHistory() {
        let h = [];
        try {
            h = JSON.parse(localStorage.getItem(historyKey())) || [];
        } catch {
            h = [];
        }

        if (!Array.isArray(h) || h.length === 0) {
            try {
                const legacyRaw = localStorage.getItem('studytools_gpa_history');
                const legacy = legacyRaw ? JSON.parse(legacyRaw) : [];
                if (Array.isArray(legacy) && legacy.length) {
                    h = legacy;
                    localStorage.setItem(historyKey(), JSON.stringify(legacy));
                }
            } catch {
                h = [];
            }
        }

        return Array.isArray(h) ? h : [];
    }

    function saveHistory(arr) {
        localStorage.setItem(historyKey(), JSON.stringify(arr.slice(0, 25)));
    }

    function getRows() {
        return Array.from(rowsEl.querySelectorAll('.gpa-row'));
    }

    function serializeCourses() {
        return getRows().map((row) => ({
            course: row.querySelector('.course-name')?.value || '',
            grade: row.querySelector('.course-grade')?.value || 'A',
            credits: parseFloat(row.querySelector('.course-credits')?.value || '0') || 0
        }));
    }

    function persistCourses() {
        localStorage.setItem(coursesKey(), JSON.stringify(serializeCourses()));
    }

    function updateGPA() {
        let totalPoints = 0;
        let totalCredits = 0;

        getRows().forEach((row) => {
            const grade = row.querySelector('.course-grade')?.value || 'A';
            const credits = parseFloat(row.querySelector('.course-credits')?.value || '0') || 0;
            totalPoints += (gradeMap[grade] || 0) * credits;
            totalCredits += credits;
        });

        const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
        totalPointsEl.textContent = totalPoints.toFixed(2);
        totalCreditsEl.textContent = String(totalCredits);
        currentGPAEl.textContent = gpa;

        if (parseFloat(gpa) >= 3.5) currentGPAEl.style.color = 'var(--success)';
        else if (parseFloat(gpa) >= 2.5) currentGPAEl.style.color = 'var(--primary)';
        else currentGPAEl.style.color = 'var(--danger)';
    }

    function bindRowEvents(row) {
        row.querySelectorAll('input, select').forEach((el) => {
            el.addEventListener('input', () => {
                updateGPA();
                persistCourses();
            });
            el.addEventListener('change', () => {
                updateGPA();
                persistCourses();
            });
        });

        row.querySelector('.remove-btn')?.addEventListener('click', () => {
            row.remove();
            updateGPA();
            persistCourses();
        });
    }

    function addRow(course = '', grade = 'A', credits = 3) {
        const row = document.createElement('tr');
        // Avoid .stagger-item here, which could leave rows hidden.
        row.className = 'gpa-row';
        row.innerHTML = `
            <td class="course-cell">
                <div class="input-with-icon">
                    <i class='bx bx-book'></i>
                    <input type="text" class="course-name" placeholder="e.g. Physics 101">
                </div>
            </td>
            <td class="grade-cell">
                <select class="course-grade">${gradeOptionsHtml}</select>
            </td>
            <td class="credits-cell">
                <input type="number" class="course-credits" value="${credits}" min="1" max="10">
            </td>
            <td>
                <button type="button" class="remove-btn icon-btn"><i class='bx bx-trash'></i></button>
            </td>
        `;

        rowsEl.appendChild(row);
        row.querySelector('.course-name').value = course;
        row.querySelector('.course-grade').value = grade;
        row.querySelector('.course-credits').value = String(credits);
        bindRowEvents(row);

        if (typeof gsap !== 'undefined') {
            gsap.from(row, { opacity: 0, x: -10, duration: 0.25 });
        }

        // Re-bind hover effects for custom cursor
        if (typeof window.bindHoverEffects === 'function') {
            window.bindHoverEffects();
        }

        updateGPA();
    }

    function renderHistory() {
        if (!historyListEl) return;
        const h = loadHistory();
        historyListEl.innerHTML = '';
        if (h.length === 0) {
            historyListEl.innerHTML = '<li style="color: var(--text-secondary); font-size: 0.9rem;">No snapshots yet. Tap Save snapshot after calculating.</li>';
            return;
        }

        h.forEach((entry) => {
            const when = entry.at ? new Date(entry.at).toLocaleString() : '';
            const li = document.createElement('li');
            li.className = 'glass-panel';
            li.style.cssText = 'padding: 1rem; border: 1px solid var(--border-color); border-radius: 12px;';
            li.innerHTML = `
                <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem; align-items: baseline;">
                    <strong class="text-gradient" style="font-size: 1.25rem;">GPA ${entry.gpa}</strong>
                    <span style="font-size: 0.8rem; color: var(--text-secondary);">${when}</span>
                </div>
                <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.35rem;">Credits: ${entry.totalCredits} · Quality pts: ${entry.totalPoints}</div>
            `;
            historyListEl.appendChild(li);
        });
    }

    loadCoursesFromStorage().forEach((c) => addRow(c.course, c.grade, c.credits));
    updateGPA();
    persistCourses();
    renderHistory();

    addBtn.addEventListener('click', () => {
        addRow();
        persistCourses();
    });

    saveHistoryBtn?.addEventListener('click', () => {
        const gpa = currentGPAEl.textContent || '0.00';
        const totalCredits = parseFloat(totalCreditsEl.textContent || '0') || 0;
        const totalPoints = parseFloat(totalPointsEl.textContent || '0') || 0;
        if (totalCredits <= 0) {
            if (typeof showToast === 'function') showToast('Add at least one course with credits.', 'warning');
            return;
        }

        const hist = loadHistory();
        hist.unshift({
            gpa,
            totalCredits,
            totalPoints: totalPoints.toFixed(2),
            courses: serializeCourses(),
            at: new Date().toISOString()
        });
        saveHistory(hist);
        renderHistory();
        if (typeof showToast === 'function') showToast('GPA snapshot saved to your history.', 'success');
    });
});
