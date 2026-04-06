/**
 * Pomodoro — 25 / 5 focus and short break. Start, pause, reset; optional sound.
 */
document.addEventListener('DOMContentLoaded', () => {
    const SOUND_KEY = 'studytools_pomodoro_sound';

    const modes = {
        work: 25 * 60,
        shortBreak: 5 * 60
    };

    let timeLeft = modes.work;
    let timerId = null;
    let currentMode = 'work';

    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const toggleBtn = document.getElementById('timer-toggle');
    const resetBtn = document.getElementById('timer-reset');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const circle = document.querySelector('.timer-progress');
    const soundToggle = document.getElementById('pomodoro-sound');

    if (!minutesEl || !secondsEl || !toggleBtn || !resetBtn || !circle) return;

    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    circle.style.strokeDasharray = String(circumference);
    circle.style.strokeDashoffset = '0';

    if (soundToggle) {
        const saved = localStorage.getItem(SOUND_KEY);
        if (saved === '0') soundToggle.checked = false;
        soundToggle.addEventListener('change', () => {
            localStorage.setItem(SOUND_KEY, soundToggle.checked ? '1' : '0');
        });
    }

    function soundEnabled() {
        return soundToggle ? soundToggle.checked : true;
    }

    function updateDisplay() {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        minutesEl.textContent = String(mins).padStart(2, '0');
        secondsEl.textContent = String(secs).padStart(2, '0');

        const total = modes[currentMode] || modes.work;
        const progress = total > 0 ? timeLeft / total : 0;
        circle.style.strokeDashoffset = String(circumference * (1 - progress));
    }

    function playChime() {
        if (!soundEnabled()) return;
        const sound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
        sound.play().catch(() => {});
    }

    function completeSession() {
        if (typeof showToast === 'function') {
            const msg =
                currentMode === 'work'
                    ? 'Focus session complete - time for a 5-minute break.'
                    : 'Break over - ready for another focus round?';
            showToast(msg, 'success');
        }
        playChime();

        // Visual feedback
        if (typeof gsap !== 'undefined') {
            gsap.fromTo('.timer-display-container', 
                { scale: 1 }, 
                { scale: 1.1, duration: 0.2, yoyo: true, repeat: 5, ease: 'power2.inOut' }
            );
        }
    }

    function setToggleLabel(isRunning) {
        toggleBtn.innerHTML = isRunning
            ? 'Pause <i class="bx bx-pause"></i>'
            : (timeLeft === modes[currentMode]
                ? 'Start <i class="bx bx-play"></i>'
                : 'Resume <i class="bx bx-play"></i>');
    }

    function stopTimer() {
        if (!timerId) return;
        clearInterval(timerId);
        timerId = null;
    }

    function toggleTimer() {
        if (timerId) {
            stopTimer();
            setToggleLabel(false);
            return;
        }

        timerId = window.setInterval(() => {
            if (timeLeft > 0) {
                timeLeft -= 1;
                updateDisplay();
            } else {
                stopTimer();
                setToggleLabel(false);
                completeSession();
            }
        }, 1000);

        setToggleLabel(true);
    }

    function switchMode(mode) {
        if (!modes[mode]) return;
        currentMode = mode;
        timeLeft = modes[mode];
        modeBtns.forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
        });
        stopTimer();
        setToggleLabel(false);
        updateDisplay();
    }

    toggleBtn.addEventListener('click', toggleTimer);
    resetBtn.addEventListener('click', () => {
        stopTimer();
        timeLeft = modes[currentMode];
        setToggleLabel(false);
        updateDisplay();
    });

    modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => switchMode(btn.getAttribute('data-mode')));
    });

    updateDisplay();
    setToggleLabel(false);
});
