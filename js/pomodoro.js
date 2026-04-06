/**
 * Pomodoro — 25 / 5 focus and short break. Start, pause, reset; optional sound (checkbox + localStorage).
 */
$(document).ready(function () {
    const SOUND_KEY = 'studytools_pomodoro_sound';

    const modes = {
        work: 25 * 60,
        shortBreak: 5 * 60
    };

    let timeLeft = modes.work;
    let timerId = null;
    let currentMode = 'work';

    const $minutes = $('#minutes');
    const $seconds = $('#seconds');
    const $toggleBtn = $('#timer-toggle');
    const $resetBtn = $('#timer-reset');
    const $modeBtns = $('.mode-btn');
    const $circle = $('.timer-progress');
    const $soundToggle = $('#pomodoro-sound');

    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    $circle.css({
        'stroke-dasharray': circumference,
        'stroke-dashoffset': 0
    });

    if ($soundToggle.length) {
        const saved = localStorage.getItem(SOUND_KEY);
        if (saved === '0') $soundToggle.prop('checked', false);
        $soundToggle.on('change', function () {
            localStorage.setItem(SOUND_KEY, $(this).is(':checked') ? '1' : '0');
        });
    }

    function soundEnabled() {
        return $soundToggle.length ? $soundToggle.is(':checked') : true;
    }

    function updateDisplay() {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        $minutes.text(mins.toString().padStart(2, '0'));
        $seconds.text(secs.toString().padStart(2, '0'));

        const total = modes[currentMode] || modes.work;
        const progress = total > 0 ? timeLeft / total : 0;
        const offset = circumference * (1 - progress);
        $circle.css('stroke-dashoffset', offset);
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
                    ? 'Focus session complete — time for a 5-minute break.'
                    : 'Break over — ready for another focus round?';
            showToast(msg, 'success');
        }
        playChime();
    }

    function toggleTimer() {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
            $toggleBtn.html('Resume <i class="bx bx-play"></i>');
        } else {
            timerId = setInterval(() => {
                if (timeLeft > 0) {
                    timeLeft -= 1;
                    updateDisplay();
                } else {
                    clearInterval(timerId);
                    timerId = null;
                    $toggleBtn.html('Start <i class="bx bx-play"></i>');
                    completeSession();
                }
            }, 1000);
            $toggleBtn.html('Pause <i class="bx bx-pause"></i>');
        }
    }

    function switchMode(mode) {
        if (!modes[mode]) return;
        currentMode = mode;
        timeLeft = modes[mode];
        $modeBtns.removeClass('active');
        $(`.mode-btn[data-mode="${mode}"]`).addClass('active');
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        $toggleBtn.html('Start <i class="bx bx-play"></i>');
        updateDisplay();
    }

    $toggleBtn.on('click', toggleTimer);
    $resetBtn.on('click', () => {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        timeLeft = modes[currentMode];
        $toggleBtn.html('Start <i class="bx bx-play"></i>');
        updateDisplay();
    });

    $modeBtns.on('click', function () {
        switchMode($(this).data('mode'));
    });

    updateDisplay();
});
