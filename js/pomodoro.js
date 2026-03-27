document.addEventListener('DOMContentLoaded', () => {
   let timer;
   let isRunning = false;
   let mode = 'focus'; // 'focus' or 'break'
   let duration = 25 * 60; // 25 minutes in seconds
   let timeLeft = duration;

   const timeDisplay = document.getElementById('timeDisplay');
   const modeDisplay = document.getElementById('modeDisplay');
   const startBtn = document.getElementById('startBtn');
   const pauseBtn = document.getElementById('pauseBtn');
   const resetBtn = document.getElementById('resetBtn');
   const focusTab = document.getElementById('focusTab');
   const breakTab = document.getElementById('breakTab');
   const timerProgress = document.getElementById('timerProgress');
   const toolIcon = document.querySelector('.tool-icon');

   const circumference = 2 * Math.PI * 140; // r=140
   timerProgress.style.strokeDasharray = circumference;

   function updateDisplay() {
       let minutes = Math.floor(timeLeft / 60);
       let seconds = timeLeft % 60;
       timeDisplay.textContent = `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

       // Update Circular Progress
       let progress = (duration - timeLeft) / duration;
       let offset = circumference - (progress * circumference);
       timerProgress.style.strokeDashoffset = offset;
   }

   function switchMode(newMode) {
       mode = newMode;
       isRunning = false;
       clearInterval(timer);
       
       startBtn.style.display = 'inline-flex';
       pauseBtn.style.display = 'none';
       
       if (mode === 'focus') {
           duration = 25 * 60;
           modeDisplay.textContent = 'Focus Mode';
           modeDisplay.style.color = 'var(--warning)';
           timerProgress.style.stroke = 'var(--warning)';
           toolIcon.className = 'tool-icon bg-warning';
           
           focusTab.style.background = 'rgba(245, 158, 11, 0.2)';
           focusTab.style.color = 'var(--warning)';
           focusTab.style.borderColor = 'var(--warning)';
           
           breakTab.style.background = 'transparent';
           breakTab.style.color = 'var(--text-secondary)';
           breakTab.style.borderColor = 'var(--border-color)';
       } else {
           duration = 5 * 60;
           modeDisplay.textContent = 'Break Mode';
           modeDisplay.style.color = 'var(--success)';
           timerProgress.style.stroke = 'var(--success)';
           toolIcon.className = 'tool-icon bg-success';
           
           breakTab.style.background = 'rgba(16, 185, 129, 0.2)';
           breakTab.style.color = 'var(--success)';
           breakTab.style.borderColor = 'var(--success)';
           
           focusTab.style.background = 'transparent';
           focusTab.style.color = 'var(--text-secondary)';
           focusTab.style.borderColor = 'var(--border-color)';
       }
       
       timeLeft = duration;
       updateDisplay();
   }

   function tick() {
       if (timeLeft > 0) {
           timeLeft--;
           updateDisplay();
       } else {
           clearInterval(timer);
           isRunning = false;
           startBtn.style.display = 'inline-flex';
           pauseBtn.style.display = 'none';
           window.showToast(`${mode === 'focus' ? 'Focus time completed! Take a break.' : 'Break ends. Back to focus!'}`, 'info');
           
           // Auto switch
           if(mode === 'focus') {
               switchMode('break');
           } else {
               switchMode('focus');
           }
       }
   }

   startBtn.addEventListener('click', () => {
       if (!isRunning) {
           isRunning = true;
           timer = setInterval(tick, 1000);
           startBtn.style.display = 'none';
           pauseBtn.style.display = 'inline-flex';
       }
   });

   pauseBtn.addEventListener('click', () => {
       if (isRunning) {
           isRunning = false;
           clearInterval(timer);
           startBtn.style.display = 'inline-flex';
           pauseBtn.style.display = 'none';
       }
   });

   resetBtn.addEventListener('click', () => {
       isRunning = false;
       clearInterval(timer);
       timeLeft = duration;
       updateDisplay();
       startBtn.style.display = 'inline-flex';
       pauseBtn.style.display = 'none';
   });

   focusTab.addEventListener('click', () => {
       if(mode !== 'focus') switchMode('focus');
   });

   breakTab.addEventListener('click', () => {
       if(mode !== 'break') switchMode('break');
   });

   // Initialize Display
   updateDisplay();
});
