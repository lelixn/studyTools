/**
 * GPA calculator — jQuery. Persists course rows and history per user in localStorage.
 */
$(document).ready(function () {
    const $rows = $('#gpa-rows');
    const $addBtn = $('#add-course-btn');
    const $totalPoints = $('#total-points');
    const $totalCredits = $('#total-credits');
    const $currentGPA = $('#current-gpa');
    const $historyList = $('#gpa-history-list');
    const $saveHistoryBtn = $('#save-gpa-history');

    const gradeMap = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'F': 0.0
    };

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
            /* ignore */
        }
        return [
            { course: 'Introduction to CS', grade: 'A', credits: 4 },
            { course: 'Mathematics I', grade: 'B+', credits: 3 }
        ];
    }

    function serializeCourses() {
        const out = [];
        $('.gpa-row').each(function () {
            out.push({
                course: $(this).find('.course-name').val() || '',
                grade: $(this).find('.course-grade').val(),
                credits: parseFloat($(this).find('.course-credits').val()) || 0
            });
        });
        return out;
    }

    function persistCourses() {
        localStorage.setItem(coursesKey(), JSON.stringify(serializeCourses()));
    }

    function loadHistory() {
        let h = [];
        try {
            h = JSON.parse(localStorage.getItem(historyKey())) || [];
        } catch {
            h = [];
        }
        if (!Array.isArray(h)) h = [];
        return h;
    }

    function saveHistory(arr) {
        localStorage.setItem(historyKey(), JSON.stringify(arr.slice(0, 25)));
    }

    function renderHistory() {
        if (!$historyList.length) return;
        const h = loadHistory();
        $historyList.empty();
        if (h.length === 0) {
            $historyList.append('<li style="color: var(--text-secondary); font-size: 0.9rem;">No snapshots yet. Tap “Save snapshot” after calculating.</li>');
            return;
        }
        h.forEach((entry) => {
            const when = entry.at ? new Date(entry.at).toLocaleString() : '';
            const li = $(`
                <li class="glass-panel" style="padding: 1rem; border: 1px solid var(--border-color); border-radius: 12px;">
                    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem; align-items: baseline;">
                        <strong class="text-gradient" style="font-size: 1.25rem;">GPA ${entry.gpa}</strong>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">${when}</span>
                    </div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.35rem;">Credits: ${entry.totalCredits} · Quality pts: ${entry.totalPoints}</div>
                </li>
            `);
            $historyList.append(li);
        });
    }

    function addRow(course = '', grade = 'A', credits = 3) {
        const row = $(`
            <tr class="gpa-row stagger-item">
                <td class="course-cell">
                    <div class="input-with-icon">
                        <i class='bx bx-book'></i>
                        <input type="text" class="course-name" placeholder="e.g. Physics 101">
                    </div>
                </td>
                <td class="grade-cell">
                    <select class="course-grade">
                        ${Object.keys(gradeMap).map(g => `<option value="${g}" ${g === grade ? 'selected' : ''}>${g}</option>`).join('')}
                    </select>
                </td>
                <td class="credits-cell">
                    <input type="number" class="course-credits" value="${credits}" min="1" max="10">
                </td>
                <td>
                    <button type="button" class="remove-btn icon-btn"><i class='bx bx-trash'></i></button>
                </td>
            </tr>
        `);
        row.find('.course-name').val(course);

        $rows.append(row);
        calculateGPA();

        row.find('input, select').on('change input', () => {
            calculateGPA();
            persistCourses();
        });
        row.find('.remove-btn').on('click', function () {
            row.remove();
            calculateGPA();
            persistCourses();
        });

        if (typeof gsap !== 'undefined') {
            gsap.from(row, { opacity: 0, x: -10, duration: 0.3 });
        }
    }

    function calculateGPA() {
        let totalPoints = 0;
        let totalCreditsCount = 0;

        $('.gpa-row').each(function () {
            const grade = $(this).find('.course-grade').val();
            const credits = parseFloat($(this).find('.course-credits').val()) || 0;
            const points = gradeMap[grade] || 0;
            totalPoints += points * credits;
            totalCreditsCount += credits;
        });

        const gpa = totalCreditsCount > 0 ? (totalPoints / totalCreditsCount).toFixed(2) : '0.00';

        $totalPoints.text(totalPoints.toFixed(2));
        $totalCredits.text(totalCreditsCount);
        $currentGPA.text(gpa);

        if (parseFloat(gpa) >= 3.5) $currentGPA.css('color', 'var(--success)');
        else if (parseFloat(gpa) >= 2.5) $currentGPA.css('color', 'var(--primary)');
        else $currentGPA.css('color', 'var(--danger)');
    }

    const initial = loadCoursesFromStorage();
    initial.forEach((c) => addRow(c.course, c.grade, c.credits));
    calculateGPA();
    persistCourses();
    renderHistory();

    $addBtn.on('click', () => {
        addRow();
        persistCourses();
    });

    $saveHistoryBtn.on('click', () => {
        const gpa = $currentGPA.text();
        const totalCredits = parseFloat($totalCredits.text()) || 0;
        const totalPoints = parseFloat($totalPoints.text()) || 0;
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
