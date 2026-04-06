/**
 * Notes organizer — jQuery. Storage key per user: studytools_notes_<emailSlug>. Includes search.
 */
$(document).ready(function () {
    function userEmail() {
        try {
            const u = JSON.parse(localStorage.getItem('studytools_user'));
            return u && u.email ? String(u.email) : 'guest';
        } catch {
            return 'guest';
        }
    }

    function storageKey() {
        return `studytools_notes_${userEmail().replace(/[^a-zA-Z0-9]/g, '_')}`;
    }

    function defaultNotes() {
        return [
            {
                id: Date.now(),
                title: 'Study plan',
                content: 'Focus on calculus and physics. Take breaks with the Pomodoro timer.',
                date: new Date().toLocaleTimeString()
            }
        ];
    }

    let notes = [];
    try {
        const raw = localStorage.getItem(storageKey());
        notes = raw ? JSON.parse(raw) : null;
    } catch {
        notes = null;
    }

    // Backward-compat migration: import legacy global notes once per user.
    if ((!Array.isArray(notes) || notes.length === 0) && localStorage.getItem('studytools_notes')) {
        try {
            const legacy = JSON.parse(localStorage.getItem('studytools_notes'));
            if (Array.isArray(legacy) && legacy.length) {
                notes = legacy;
            }
        } catch {
            /* ignore legacy parse errors */
        }
    }

    if (!Array.isArray(notes) || notes.length === 0) {
        notes = defaultNotes();
    }
    localStorage.setItem(storageKey(), JSON.stringify(notes));

    let currentNoteId = notes[0]?.id || null;
    let searchQuery = '';

    const $notesList = $('#notes-list');
    const $noteTitle = $('#note-title');
    const $noteContent = $('#note-content');
    const $lastSaved = $('#last-saved');
    const $newNoteBtn = $('#new-note-btn');
    const $deleteNoteBtn = $('#delete-note-btn');
    const $search = $('#note-search');

    function saveNotes() {
        localStorage.setItem(storageKey(), JSON.stringify(notes));
        $lastSaved.text(`Last saved: ${new Date().toLocaleTimeString()}`);
    }

    function filteredNotes() {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return notes;
        return notes.filter((n) => {
            const t = (n.title || '').toLowerCase();
            const c = (n.content || '').toLowerCase();
            return t.includes(q) || c.includes(q);
        });
    }

    function renderNotesList() {
        $notesList.empty();
        const list = filteredNotes();
        if (list.length === 0) {
            $notesList.append(
                '<div style="padding: 1.5rem; color: var(--text-secondary); font-size: 0.9rem;">No notes match your search.</div>'
            );
            return;
        }
        list.forEach((note) => {
            const $noteItem = $(`
                <div class="note-item ${note.id === currentNoteId ? 'active' : ''}" data-id="${note.id}">
                    <div style="font-weight: 700; margin-bottom: 0.3rem;">${$('<div/>').text(note.title || 'Untitled Note').html()}</div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary); text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">${$('<div/>').text(note.content || 'No content yet…').html()}</div>
                </div>
            `);
            $notesList.append($noteItem);
            $noteItem.on('click', () => {
                currentNoteId = note.id;
                renderActiveNote();
                renderNotesList();
            });
        });

        // Re-bind hover effects for custom cursor
        if (typeof window.bindHoverEffects === 'function') {
            window.bindHoverEffects();
        }
    }

    function renderActiveNote() {
        const note = notes.find((n) => n.id === currentNoteId);
        if (note) {
            $noteTitle.val(note.title);
            $noteContent.val(note.content);
        } else {
            $noteTitle.val('');
            $noteContent.val('');
        }
    }

    $newNoteBtn.on('click', () => {
        const newNote = {
            id: Date.now(),
            title: 'New note',
            content: '',
            date: new Date().toLocaleTimeString()
        };
        notes.unshift(newNote);
        currentNoteId = newNote.id;
        saveNotes();
        renderNotesList();
        renderActiveNote();
        if (typeof showToast === 'function') showToast('New note created.', 'info');
    });

    $noteTitle.on('input', function () {
        const note = notes.find((n) => n.id === currentNoteId);
        if (note) {
            note.title = $(this).val();
            saveNotes();
            renderNotesList();
        }
    });

    $noteContent.on('input', function () {
        const note = notes.find((n) => n.id === currentNoteId);
        if (note) {
            note.content = $(this).val();
            saveNotes();
            renderNotesList();
        }
    });

    $deleteNoteBtn.on('click', () => {
        if (!confirm('Delete this note?')) return;
        notes = notes.filter((n) => n.id !== currentNoteId);
        currentNoteId = notes.length > 0 ? notes[0].id : null;
        saveNotes();
        renderNotesList();
        renderActiveNote();
        if (typeof showToast === 'function') showToast('Note deleted.', 'warning');
    });

    $search.on('input', function () {
        searchQuery = $(this).val() || '';
        renderNotesList();
    });

    renderNotesList();
    renderActiveNote();
});
