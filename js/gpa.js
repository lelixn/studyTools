document.addEventListener('DOMContentLoaded', () => {
   const subjectsContainer = document.getElementById('subjectsContainer');
   const addSubjectBtn = document.getElementById('addSubjectBtn');
   const calculateGpaBtn = document.getElementById('calculateGpaBtn');
   const gpaResult = document.getElementById('gpaResult');
   const gpaMessage = document.getElementById('gpaMessage');
   const totalCreditsDisplay = document.getElementById('totalCreditsDisplay');

   function createSubjectRow() {
       const div = document.createElement('div');
       div.className = 'subject-row';
       div.style.cssText = 'display: flex; gap: 1rem; align-items: center; margin-top: 1rem; opacity: 0; transform: translateY(-10px);';
       
       div.innerHTML = `
           <input type="text" class="subj-name" placeholder="Subject Name" style="flex: 2;">
           <input type="number" class="subj-credits" placeholder="Credits" min="1" style="flex: 1;">
           <select class="subj-grade" style="flex: 1;">
               <option value="" disabled selected>Grade</option>
               <option value="10">O / A+ (10)</option>
               <option value="9">A (9)</option>
               <option value="8">B+ (8)</option>
               <option value="7">B (7)</option>
               <option value="6">C (6)</option>
               <option value="5">P (5)</option>
               <option value="0">F (0)</option>
           </select>
           <button class="icon-btn remove-btn" style="color: var(--danger);"><i class='bx bx-trash'></i></button>
       `;

       subjectsContainer.appendChild(div);

       // Animate in
       gsap.to(div, {
           y: 0,
           opacity: 1,
           duration: 0.3,
           ease: 'power2.out'
       });

       // Delete Logic
       div.querySelector('.remove-btn').addEventListener('click', () => {
           gsap.to(div, {
               x: -20,
               opacity: 0,
               duration: 0.3,
               onComplete: () => div.remove()
           });
       });
   }

   addSubjectBtn.addEventListener('click', createSubjectRow);

   // Attach delete to initial row
   subjectsContainer.querySelector('.remove-btn').addEventListener('click', (e) => {
       const row = e.target.closest('.subject-row');
       gsap.to(row, {
           x: -20,
           opacity: 0,
           duration: 0.3,
           onComplete: () => row.remove()
       });
   });

   calculateGpaBtn.addEventListener('click', () => {
       const rows = subjectsContainer.querySelectorAll('.subject-row');
       let totalPoints = 0;
       let totalCredits = 0;
       let hasError = false;

       if (rows.length === 0) {
           window.showToast('Please add at least one subject.', 'warning');
           return;
       }

       rows.forEach(row => {
           const creditsInput = row.querySelector('.subj-credits').value;
           const gradeInput = row.querySelector('.subj-grade').value;

           if(creditsInput !== '' && gradeInput !== '') {
               const credits = parseFloat(creditsInput);
               const grade = parseFloat(gradeInput);
               
               if(credits > 0) {
                   totalCredits += credits;
                   totalPoints += (credits * grade);
               }
           } else {
               hasError = true;
           }
       });

       if (hasError) {
           window.showToast('Please fill in credits and grades for all subjects.', 'error');
           return;
       }

       if (totalCredits === 0) {
           window.showToast('Total credits cannot be zero.', 'error');
           return;
       }

       const gpa = totalPoints / totalCredits;

       // Animate GPA Result
       gsap.to(gpaResult, {
           innerHTML: gpa.toFixed(2),
           duration: 1.5,
           snap: { innerHTML: 0.01 },
           ease: 'power2.out',
           onUpdate: function() {
               gpaResult.innerHTML = parseFloat(gpaResult.innerHTML).toFixed(2);
           }
       });

       totalCreditsDisplay.textContent = totalCredits;

       // Set Status Message
       if (gpa >= 9) {
           gpaMessage.textContent = 'Outstanding performance!';
           gpaMessage.style.color = 'var(--success)';
       } else if (gpa >= 7.5) {
           gpaMessage.textContent = 'Great job, keep it up!';
           gpaMessage.style.color = 'var(--info)';
       } else if (gpa >= 6) {
           gpaMessage.textContent = 'Good effort.';
           gpaMessage.style.color = 'var(--warning)';
       } else {
           gpaMessage.textContent = 'Needs improvement.';
           gpaMessage.style.color = 'var(--danger)';
       }

       window.showToast('GPA Calculated Successfully!', 'success');
   });
});
