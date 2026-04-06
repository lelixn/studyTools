/**
 * 75% attendance calculator — saves last result per user (`studytools_attendance_<emailSlug>`).
 */
document.addEventListener('DOMContentLoaded', () => {
    const calculateBtn = document.getElementById('calculateBtn');
    const totalInput = document.getElementById('totalClasses');
    const attendedInput = document.getElementById('attendedClasses');
    const targetInput = document.getElementById('targetPercentage');
    const resultContainer = document.getElementById('resultContainer');
    const currentPercentageText = document.getElementById('currentPercentage');
    const attendanceMsg = document.getElementById('attendanceMsg');
    const progressBar = document.getElementById('progressBar');
    const targetMarker = document.getElementById('targetMarker');
    const targetLabel = document.getElementById('targetLabel');

    function storageKey() {
        let email = '';
        try {
            const u = JSON.parse(localStorage.getItem('studytools_user'));
            email = u && u.email ? String(u.email) : 'guest';
        } catch {
            email = 'guest';
        }
        const slug = email.replace(/[^a-zA-Z0-9]/g, '_');
        return `studytools_attendance_${slug}`;
    }

    function loadSaved() {
        try {
            let raw = localStorage.getItem(storageKey());
            // Backward-compat migration from legacy single-user key.
            if (!raw) {
                const legacy = localStorage.getItem('studytools_attendance_last');
                if (legacy) {
                    raw = legacy;
                    localStorage.setItem(storageKey(), legacy);
                }
            }
            if (!raw) return;
            const data = JSON.parse(raw);
            if (data.total != null) totalInput.value = data.total;
            if (data.attended != null) attendedInput.value = data.attended;
            if (data.target != null) targetInput.value = data.target;
        } catch {
            /* ignore */
        }
    }

    loadSaved();

    calculateBtn?.addEventListener('click', () => {
        const total = parseInt(totalInput.value, 10);
        const attended = parseInt(attendedInput.value, 10);
        const target = parseInt(targetInput.value, 10) || 75;

        if (isNaN(total) || isNaN(attended) || total <= 0 || attended < 0) {
            window.showToast('Please enter valid numbers.', 'error');
            return;
        }

        if (attended > total) {
            window.showToast('Attended classes cannot be more than total classes.', 'error');
            return;
        }

        if (target <= 0 || target > 100) {
            window.showToast('Target percentage must be between 1 and 100.', 'error');
            return;
        }

        resultContainer.style.display = 'block';

        const currentPercent = (attended / total) * 100;

        if (typeof gsap !== 'undefined') {
            gsap.to(currentPercentageText, {
                innerHTML: currentPercent.toFixed(2),
                duration: 1.5,
                snap: { innerHTML: 0.1 },
                onUpdate: function () {
                    currentPercentageText.innerHTML = `${parseFloat(currentPercentageText.innerHTML).toFixed(2)}%`;
                }
            });
        } else {
            currentPercentageText.textContent = `${currentPercent.toFixed(2)}%`;
        }

        let msg = '';
        let colorClass = 'var(--info)';

        if (currentPercent >= target) {
            const maxSkips = Math.floor((attended * 100) / target - total);
            if (maxSkips > 0) {
                msg = `Great job! You can safely skip <strong>${maxSkips}</strong> more class(es) and stay at or above ${target}%.`;
                colorClass = 'var(--success)';
            } else {
                msg = `You are on track at ${target}%. Avoid skipping until attendance rises further above the target.`;
                colorClass = 'var(--success)';
            }
        } else {
            const reqClasses = Math.ceil((target * total - 100 * attended) / (100 - target));
            msg = `You need to attend about <strong>${reqClasses}</strong> more class(es) (while total grows) to reach ${target}%, assuming you attend all of them.`;
            colorClass = 'var(--warning)';
            if (currentPercent < target - 15) colorClass = 'var(--danger)';
        }

        attendanceMsg.innerHTML = msg;

        const barWidth = Math.min(Math.max(currentPercent, 0), 100);
        targetMarker.style.left = `${target}%`;
        targetLabel.textContent = `${target}% Target`;

        if (typeof gsap !== 'undefined') {
            gsap.to(progressBar, {
                width: `${barWidth}%`,
                background: colorClass,
                duration: 1.5,
                ease: 'power3.out'
            });
        } else {
            progressBar.style.width = `${barWidth}%`;
            progressBar.style.background = colorClass;
        }

        localStorage.setItem(
            storageKey(),
            JSON.stringify({
                total,
                attended,
                target,
                percent: currentPercent,
                savedAt: new Date().toISOString()
            })
        );

        window.showToast('Calculation complete — result saved for your account.', 'success');
    });
});
