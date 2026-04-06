
(function () {
    'use strict';

    const USERS_KEY = 'studytools_users';
    function triggerToast(msg, type) {
        if (typeof window.showToast === 'function') {
            window.showToast(msg, type);
        } else {
            alert(msg);
        }
    }

    function getUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function initialsFromName(name) {
        const parts = (name || '').trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return '?';
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }

    /** Persist session for the app shell (navbar, guards, per-user storage). */
    function setSession(userRecord) {
        const session = {
            name: userRecord.name,
            email: userRecord.email,
            initials: initialsFromName(userRecord.name)
        };
        const json = JSON.stringify(session);
        localStorage.setItem('studytools_user', json);
        localStorage.setItem('currentUser', json);
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
    }

    document.addEventListener('DOMContentLoaded', () => {
        const tabs = document.querySelectorAll('.auth-tab');
        const forms = document.querySelectorAll('.auth-form');

        tabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const targetTab = tab.getAttribute('data-tab');
                tabs.forEach((t) => t.classList.remove('active'));
                forms.forEach((f) => f.classList.remove('active'));
                tab.classList.add('active');
                const targetForm = document.getElementById(`${targetTab}-form`);
                if (targetForm) {
                    targetForm.classList.add('active');
                    if (typeof gsap !== 'undefined') {
                        gsap.fromTo(targetForm, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
                    }
                }
            });
        });

        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const emailInput = document.getElementById('login-email');
                const passInput = document.getElementById('login-password');
                if (!emailInput || !passInput) return;

                const email = String(emailInput.value).trim().toLowerCase();
                const password = passInput.value;

                if (!validateEmail(email)) {
                    triggerToast('Please enter a valid email address.', 'error');
                    return;
                }
                if (password.length < 6) {
                    triggerToast('Password must be at least 6 characters.', 'error');
                    return;
                }

                const users = getUsers();
                const match = users.find((u) => String(u.email).toLowerCase() === email);
                if (!match || match.password !== password) {
                    triggerToast('Invalid email or password.', 'error');
                    return;
                }

                setSession({ name: match.name, email: match.email });
                triggerToast('Welcome back to StudyTools!', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 600);
            });
        }

        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const nameInput = document.getElementById('reg-name');
                const emailInput = document.getElementById('reg-email');
                const passInput = document.getElementById('reg-password');
                if (!nameInput || !emailInput || !passInput) return;

                const name = String(nameInput.value).trim();
                const email = String(emailInput.value).trim().toLowerCase();
                const password = passInput.value;

                if (name.length < 2) {
                    triggerToast('Please enter your full name.', 'error');
                    return;
                }
                if (!validateEmail(email)) {
                    triggerToast('Please enter a valid email address.', 'error');
                    return;
                }
                if (password.length < 6) {
                    triggerToast('Password must be at least 6 characters.', 'error');
                    return;
                }

                const users = getUsers();
                if (users.some((u) => String(u.email).toLowerCase() === email)) {
                    triggerToast('An account with this email already exists.', 'error');
                    return;
                }

                users.push({ name, email, password });
                saveUsers(users);
                setSession({ name, email });
                triggerToast('Account created! Redirecting to your dashboard…', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 800);
            });
        }
    });

    /** Optional: expose for other modules */
    window.studyToolsAuth = {
        getUsers,
        setSession
    };
})();
