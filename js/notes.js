document.addEventListener('DOMContentLoaded', () => {
   const notesGrid = document.getElementById('notesGrid');
   const emptyState = document.getElementById('emptyState');
   const searchInput = document.getElementById('searchNotes');
   
   // Modal Elements
   const noteModal = document.getElementById('noteModal');
   const modalContent = noteModal.querySelector('.modal-content');
   const addNoteBtn = document.getElementById('addNoteBtn');
   const cancelNoteBtn = document.getElementById('cancelNoteBtn');
   const saveNoteBtn = document.getElementById('saveNoteBtn');
   const modalTitle = document.getElementById('modalTitle');
   const noteIdInput = document.getElementById('noteId');
   const noteTitleInput = document.getElementById('noteTitle');
   const noteBodyInput = document.getElementById('noteBody');

   // Initialize Notes
   let notes = JSON.parse(localStorage.getItem('study_notes')) || [];

   function saveNotes() {
       localStorage.setItem('study_notes', JSON.stringify(notes));
   }

   function renderNotes(filter = '') {
       notesGrid.innerHTML = '';
       let filteredNotes = notes.filter(n => 
           n.title.toLowerCase().includes(filter.toLowerCase()) || 
           n.body.toLowerCase().includes(filter.toLowerCase())
       );

       if (notes.length === 0) {
           emptyState.style.display = 'block';
       } else {
           emptyState.style.display = 'none';
       }

       filteredNotes.forEach((note, index) => {
           const card = document.createElement('div');
           card.className = 'note-card stagger-item';
           card.innerHTML = `
               <div class="note-actions">
                   <button class="icon-btn edit-btn" style="color:var(--info); background:var(--surface-glass);" data-id="${note.id}"><i class='bx bx-edit-alt'></i></button>
                   <button class="icon-btn delete-btn" style="color:var(--danger); background:var(--surface-glass);" data-id="${note.id}"><i class='bx bx-trash'></i></button>
               </div>
               <div class="note-header">
                   <div>
                       <h3 class="note-title">${note.title}</h3>
                       <span class="note-date">${note.date}</span>
                   </div>
               </div>
               <p class="note-body">${note.body.replace(/\n/g, '<br>')}</p>
           `;
           notesGrid.appendChild(card);
       });

       // Re-trigger animation
       gsap.fromTo('.note-card', 
           { y: 20, opacity: 0 },
           { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power2.out' }
       );
       
       attachCardEvents();
   }

   function attachCardEvents() {
       document.querySelectorAll('.edit-btn').forEach(btn => {
           btn.addEventListener('click', (e) => {
               const id = e.currentTarget.getAttribute('data-id');
               openModal(id);
           });
       });

       document.querySelectorAll('.delete-btn').forEach(btn => {
           btn.addEventListener('click', (e) => {
               const id = parseFloat(e.currentTarget.getAttribute('data-id'));
               const card = e.currentTarget.closest('.note-card');
               
               gsap.to(card, {
                   scale: 0.8,
                   opacity: 0,
                   duration: 0.3,
                   onComplete: () => {
                       notes = notes.filter(n => n.id !== id);
                       saveNotes();
                       renderNotes(searchInput.value);
                       window.showToast('Note deleted.', 'info');
                   }
               });
           });
       });
   }

   function openModal(id = null) {
       noteModal.style.display = 'flex';
       gsap.to(modalContent, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.5)' });

       if (id) {
           modalTitle.textContent = 'Edit Note';
           const note = notes.find(n => n.id == id);
           noteIdInput.value = note.id;
           noteTitleInput.value = note.title;
           noteBodyInput.value = note.body;
       } else {
           modalTitle.textContent = 'Add Note';
           noteIdInput.value = '';
           noteTitleInput.value = '';
           noteBodyInput.value = '';
       }
       noteTitleInput.focus();
   }

   function closeModal() {
       gsap.to(modalContent, { 
           scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.in',
           onComplete: () => { noteModal.style.display = 'none'; }
       });
   }

   addNoteBtn.addEventListener('click', () => openModal(null));
   cancelNoteBtn.addEventListener('click', closeModal);

   saveNoteBtn.addEventListener('click', () => {
       const title = noteTitleInput.value.trim();
       const body = noteBodyInput.value.trim();
       const id = noteIdInput.value;

       if (!title || !body) {
           window.showToast('Please fill in both title and details.', 'error');
           return;
       }

       const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

       if (id) {
           // Edit
           const index = notes.findIndex(n => n.id == id);
           notes[index] = { id: parseFloat(id), title, body, date: dateStr };
       } else {
           // Add
           notes.unshift({ id: Date.now(), title, body, date: dateStr });
       }

       saveNotes();
       renderNotes(searchInput.value);
       closeModal();
       window.showToast('Note saved successfully!', 'success');
   });

   searchInput.addEventListener('input', (e) => {
       renderNotes(e.target.value);
   });

   // Init
   renderNotes();
});
