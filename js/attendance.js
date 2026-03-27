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

   calculateBtn.addEventListener('click', () => {
       const total = parseInt(totalInput.value);
       const attended = parseInt(attendedInput.value);
       const target = parseInt(targetInput.value) || 75;

       if (isNaN(total) || isNaN(attended) || total <= 0 || attended < 0) {
           window.showToast('Please enter valid negative numbers.', 'error');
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

       // Show result container
       resultContainer.style.display = 'block';

       // Calculate Current %
       const currentPercent = (attended / total) * 100;
       
       // Animate text number
       gsap.to(currentPercentageText, {
           innerHTML: currentPercent.toFixed(2),
           duration: 1.5,
           snap: { innerHTML: 0.1 },
           onUpdate: function() {
               currentPercentageText.innerHTML = parseFloat(currentPercentageText.innerHTML).toFixed(2) + '%';
           }
       });

       // Logic
       let msg = '';
       let colorClass = 'var(--info)';

       if (currentPercent >= target) {
           // Can skip?
           // (attended) / (total + x) >= target/100 -> we want max skips
           // Actually, skips don't add to total? Yes they do. Unattended class adds to total.
           // (attended) / (total + skips) >= target/100
           // attended >= (total + skips) * target / 100
           // attended * 100 / target >= total + skips
           // skips <= (attended * 100 / target) - total

           const maxSkips = Math.floor((attended * 100 / target) - total);
           
           if (maxSkips > 0) {
               msg = `🎉 Great job! You can safely skip <strong>${maxSkips}</strong> more classes and stay at ${target}%.`;
               colorClass = 'var(--success)';
           } else {
               msg = `You are exactly exactly on track. Do not skip the next class.`;
               colorClass = 'var(--success)';
           }
       } else {
           // Needs to attend
           // (attended + x) / (total + x) >= target/100
           // 100*(attended + x) >= target*(total + x)
           // 100*attended + 100*x >= target*total + target*x
           // x*(100 - target) >= target*total - 100*attended
           // x >= (target*total - 100*attended) / (100 - target)

           const reqClasses = Math.ceil((target * total - 100 * attended) / (100 - target));
           msg = `⚠️ Warning! You need to attend <strong>${reqClasses}</strong> more consecutive classes to reach ${target}%.`;
           colorClass = 'var(--warning)';
           if(currentPercent < (target - 15)) colorClass = 'var(--danger)';
       }

       attendanceMsg.innerHTML = msg;

       // Set Progress Bar
       const barWidth = Math.min(Math.max(currentPercent, 0), 100);
       
       // Target marker
       targetMarker.style.left = target + '%';
       targetLabel.textContent = target + '% Target';

       gsap.to(progressBar, {
           width: barWidth + '%',
           background: colorClass,
           duration: 1.5,
           ease: 'power3.out'
       });
       
       // Success Toast
       window.showToast('Calculation Complete!', 'info');
   });
});
