/**
 * Feedback form — saves to localStorage `studytools_feedback_submissions` (global inbox for this browser).
 */
document.addEventListener('DOMContentLoaded', () => {
    const feedbackForm = document.getElementById('feedback-form');
    const statusDisplay = document.getElementById('feedback-status');
    const KEY = 'studytools_feedback_submissions';

    function triggerToast(msg, type) {
        if (typeof showToast === 'function') showToast(msg, type);
    }

    feedbackForm?.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('feedback-name')?.value?.trim() || '';
        const email = document.getElementById('feedback-email')?.value?.trim() || '';
        const type = document.getElementById('feedback-type')?.value || 'suggestion';
        const message = document.getElementById('feedback-message')?.value?.trim() || '';
        const ratingEl = feedbackForm.querySelector('input[name="rating"]:checked');
        const rating = ratingEl ? Number(ratingEl.value) : 0;

        if (!name || !email || !message) {
            triggerToast('Please fill in name, email, and message.', 'error');
            return;
        }
        if (!rating || rating < 1 || rating > 5) {
            triggerToast('Please choose a star rating.', 'error');
            return;
        }

        let list = [];
        try {
            list = JSON.parse(localStorage.getItem(KEY)) || [];
        } catch {
            list = [];
        }
        if (!Array.isArray(list)) list = [];

        list.push({
            id: Date.now(),
            name,
            email,
            category: type,
            rating,
            message,
            at: new Date().toISOString()
        });
        localStorage.setItem(KEY, JSON.stringify(list));

        if (statusDisplay) {
            statusDisplay.innerHTML = `
                <div class="feedback-success-msg" style="animation: fadeInUp 0.5s ease; color: var(--success); display: flex; align-items: center; justify-content: center; gap: 0.5rem; font-weight: 600;">
                    <i class='bx bx-party' style='font-size: 1.5rem;'></i>
                    <span>Thank you, ${name.split(' ')[0]}! Your feedback is stored locally for the demo inbox.</span>
                </div>`;
            setTimeout(() => {
                statusDisplay.innerHTML = '';
            }, 6000);
        }

        feedbackForm.reset();
        triggerToast('Feedback submitted successfully!', 'success');
    });

    try {
        const user = JSON.parse(localStorage.getItem('studytools_user'));
        if (user) {
            const n = document.getElementById('feedback-name');
            const em = document.getElementById('feedback-email');
            if (n && !n.value) n.value = user.name || '';
            if (em && !em.value) em.value = user.email || '';
        }
    } catch {
        /* ignore */
    }
});
