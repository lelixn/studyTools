/* ==========================================================================
   Main javascript: Global interactions, Custom Cursor, Theme, Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

   // 1. Lenis Smooth Scrolling
   const lenis = new Lenis({
       duration: 1.2,
       easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
       direction: 'vertical',
       gestureDirection: 'vertical',
       smooth: true,
       mouseMultiplier: 1,
       smoothTouch: false,
       touchMultiplier: 2,
       infinite: false,
   });

   function raf(time) {
       lenis.raf(time);
       requestAnimationFrame(raf);
   }

   requestAnimationFrame(raf);

   // 2. Custom Cursor
   const cursor = document.querySelector('.cursor');
   const cursorFollower = document.querySelector('.cursor-follower');
   
   if (cursor && cursorFollower) {
       document.addEventListener('mousemove', (e) => {
           // Direct follow for dot
           cursor.style.left = e.clientX + 'px';
           cursor.style.top = e.clientY + 'px';
           
           // Delayed follow for ring using GSAP
           gsap.to(cursorFollower, {
               x: e.clientX,
               y: e.clientY,
               duration: 0.15,
               ease: 'power2.out'
           });
       });

       // Interactive hover effects
       const interactables = document.querySelectorAll('a, button, input, textarea, .glass-panel');
       interactables.forEach(el => {
           el.addEventListener('mouseenter', () => {
               cursor.classList.add('active');
               cursorFollower.classList.add('active');
           });
           el.addEventListener('mouseleave', () => {
               cursor.classList.remove('active');
               cursorFollower.classList.remove('active');
           });
       });
   }

   // 3. Theme Toggle & Persistence
   const themeToggle = document.getElementById('theme-toggle');
   const body = document.body;
   
   // Check local storage
   const currentTheme = localStorage.getItem('theme');
   if (currentTheme) {
       body.classList.remove('dark-theme', 'light-theme');
       body.classList.add(currentTheme);
   }

   if (themeToggle) {
       themeToggle.addEventListener('click', () => {
           if (body.classList.contains('dark-theme')) {
               body.classList.remove('dark-theme');
               body.classList.add('light-theme');
               localStorage.setItem('theme', 'light-theme');
               themeToggle.innerHTML = "<i class='bx bx-moon'></i>";
           } else {
               body.classList.remove('light-theme');
               body.classList.add('dark-theme');
               localStorage.setItem('theme', 'dark-theme');
               themeToggle.innerHTML = "<i class='bx bx-sun'></i>";
           }
       });

       // Initial icon
       if(body.classList.contains('light-theme')){
           themeToggle.innerHTML = "<i class='bx bx-moon'></i>";
       }
   }

   // 4. GSAP Stagger Animations
   if(typeof gsap !== 'undefined') {
       // Stagger elements in grid
       gsap.to('.stagger-item', {
           y: 0,
           opacity: 1,
           duration: 0.6,
           stagger: 0.1,
           ease: 'power3.out',
           scrollTrigger: {
               trigger: '.tools-grid',
               start: 'top 80%',
           }
       });
   }
});

// 5. Global Toast Notification Function
window.showToast = function(message, type = 'success') {
   // Create container if not exists
   let container = document.querySelector('.toast-container');
   if (!container) {
       container = document.createElement('div');
       container.className = 'toast-container';
       document.body.appendChild(container);
   }

   const toast = document.createElement('div');
   toast.className = `toast ${type}`;
   
   let icon = 'bx-check-circle';
   if (type === 'error') icon = 'bx-error-circle';
   if (type === 'warning') icon = 'bx-error';
   if (type === 'info') icon = 'bx-info-circle';

   toast.innerHTML = `<i class='bx ${icon}'></i> <span>${message}</span>`;
   
   container.appendChild(toast);

   // Animate in & Destroy
   setTimeout(() => {
       toast.style.animation = 'slideInRight 0.3s ease reverse forwards';
       setTimeout(() => toast.remove(), 300);
   }, 3000);
};
