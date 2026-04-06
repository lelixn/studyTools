/* ==========================================================================
   Main javascript: Global interactions, Custom Cursor, Theme, Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

   // 1. Lenis Smooth Scrolling
   let lenis;
   if (typeof Lenis !== 'undefined') {
       lenis = new Lenis({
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
   }

   // 2. Optimized Custom Cursor
   const cursor = document.querySelector('.cursor');
   const cursorFollower = document.querySelector('.cursor-follower');
   
   if (cursor && cursorFollower && typeof gsap !== 'undefined') {
       // Use GSAP's quickSetter for maximum performance
       const xCursor = gsap.quickSetter(cursor, "x", "px");
       const yCursor = gsap.quickSetter(cursor, "y", "px");
       const xFollower = gsap.quickSetter(cursorFollower, "x", "px");
       const yFollower = gsap.quickSetter(cursorFollower, "y", "px");

       let mouseX = 0;
       let mouseY = 0;
       let followerX = 0;
       let followerY = 0;

       window.addEventListener('mousemove', (e) => {
           mouseX = e.clientX;
           mouseY = e.clientY;
           
           // Immediate follow for central dot
           xCursor(mouseX);
           yCursor(mouseY);
       });

       // Use a single animation loop for the follower (ring)
       const updateFollower = () => {
           // Lerp loop for that smooth delayed effect
           followerX += (mouseX - followerX) * 0.15;
           followerY += (mouseY - followerY) * 0.15;
           
           xFollower(followerX);
           yFollower(followerY);
           
           requestAnimationFrame(updateFollower);
       };
       updateFollower();

       // High-performance hover effects
       const addHoverEffects = (elements) => {
           elements.forEach(el => {
               el.addEventListener('mouseenter', () => {
                   gsap.to(cursor, { scale: 3, duration: 0.3 });
                   gsap.to(cursorFollower, { scale: 0.5, borderOpacity: 0.5, duration: 0.3 });
                   cursor.classList.add('active');
               });
               el.addEventListener('mouseleave', () => {
                   gsap.to(cursor, { scale: 1, duration: 0.3 });
                   gsap.to(cursorFollower, { scale: 1, duration: 0.3 });
                   cursor.classList.remove('active');
               });
           });
       };

       const interactables = document.querySelectorAll('a, button, input, textarea, select, .glass-panel, .auth-tab, .mockup-card-item, .filter-btn, .note-item, .doc-drop-zone, .mode-btn, .ocr-drop-zone, .user-pfp, label[for]');
       addHoverEffects(interactables);
       
       // Expose for dynamic content
       window.bindHoverEffects = () => {
           const newInteractables = document.querySelectorAll('a, button, input, textarea, select, .glass-panel, .auth-tab, .mockup-card-item, .filter-btn, .note-item, .doc-drop-zone, .mode-btn, .ocr-drop-zone, .user-pfp, label[for], .tool-card');
           addHoverEffects(newInteractables);
       };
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

   // 3. Auth gate: dashboard, tools, utilities, and legacy /tools/ pages require a session
   const protectedFiles = new Set([
       'dashboard.html',
       'tools.html',
       'attendance.html',
       'document.html',
       'gpa.html',
       'pomodoro.html',
       'notes.html',
       'image-to-text.html',
       'feedback-admin.html'
   ]);
   const authOnlyFiles = new Set(['index.html', 'register.html', 'auth.html']);

   const currentPath = window.location.pathname;
   const filename = currentPath.split('/').pop() || 'index.html';
   let user = null;
   try {
       user = JSON.parse(localStorage.getItem('studytools_user'));
   } catch {
       user = null;
   }

   const inToolsDir = currentPath.includes('/tools/');
   const loginPath = inToolsDir ? '../index.html' : 'index.html';
   const dashboardPath = inToolsDir ? '../dashboard.html' : 'dashboard.html';

   if (protectedFiles.has(filename) && !user) {
       window.location.href = loginPath;
       return;
   }

   if (authOnlyFiles.has(filename) && user) {
       window.location.href = dashboardPath;
       return;
   }

   // 4. Update Nav for User Session
   const userDisplay = document.getElementById('user-display');
   const updateNavForUser = () => {
       if (user && userDisplay) {
           userDisplay.innerHTML = `
               <div class="user-profile-nav anim-fade-in">
                   <div class="user-pfp" title="${user.name}">${user.initials}</div>
                   <button id="logout-btn" class="icon-btn" title="Logout"><i class='bx bx-log-out'></i></button>
               </div>
           `;
           
           // Simple hover binding
           userDisplay.querySelectorAll('button, .user-pfp').forEach(el => {
               el.addEventListener('mouseenter', () => {
                   if (typeof gsap !== 'undefined' && cursor && cursorFollower) {
                       gsap.to(cursor, { scale: 3, duration: 0.3 });
                       gsap.to(cursorFollower, { scale: 0.5, opacity: 0.5, duration: 0.3 });
                   }
               });
               el.addEventListener('mouseleave', () => {
                   if (typeof gsap !== 'undefined' && cursor && cursorFollower) {
                       gsap.to(cursor, { scale: 1, duration: 0.3 });
                       gsap.to(cursorFollower, { scale: 1, opacity: 1, duration: 0.3 });
                   }
               });
           });

           document.getElementById('logout-btn')?.addEventListener('click', () => {
               localStorage.removeItem('studytools_user');
               localStorage.removeItem('currentUser');
               showToast('Logged out successfully', 'info');
               const isSubdir = window.location.pathname.includes('/tools/');
               const loginPath = isSubdir ? '../index.html' : 'index.html';
               setTimeout(() => { window.location.href = loginPath; }, 600);
           });
       } else if (userDisplay) {
           const isSubdir = window.location.pathname.includes('/tools/');
           const loginPath = isSubdir ? '../index.html' : 'index.html';
           userDisplay.innerHTML = `<a href="${loginPath}" class="btn btn-outline" style="padding: 0.4rem 1rem; font-size: 0.85rem;">Login</a>`;
       }
   };

   updateNavForUser();

   const welcomeEl = document.getElementById('dashboard-welcome');
   if (welcomeEl && user && user.name) {
       welcomeEl.textContent = `Welcome back, ${user.name}`;
   }

   // 5. GSAP Stagger Animations
   if (typeof gsap !== 'undefined') {
       const staggerItems = document.querySelectorAll('.stagger-item');
       if (staggerItems.length > 0) {
           const toolsGrid = document.querySelector('.tools-grid');
           if (toolsGrid && typeof ScrollTrigger !== 'undefined') {
               gsap.registerPlugin(ScrollTrigger);
               gsap.to(staggerItems, {
                   y: 0,
                   opacity: 1,
                   duration: 0.6,
                   stagger: 0.1,
                   ease: 'power3.out',
                   scrollTrigger: {
                       trigger: toolsGrid,
                       start: 'top 85%',
                   }
               });
           } else {
               // Non-dashboard pages should reveal immediately.
               gsap.to(staggerItems, { opacity: 1, y: 0, duration: 0.35, stagger: 0.08 });
           }
       }
   }
});

// 6. Global Toast Notification Function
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
