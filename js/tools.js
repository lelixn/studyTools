
// Tools Dashboard - Dynamic Content & AJAX
$(document).ready(function() {
    const $grid = $('#tools-grid');
    const $searchInput = $('#tool-search');
    let allTools = [];

    // 1. Fetch Tools using AJAX with Fallback
    const defaultTools = [
        {"id": "attendance", "title": "75% Attendance", "desc": "Track your attendance mathematically.", "icon": "bx-check-double", "category": "calculator", "url": "attendance.html", "color": "bg-primary"},
        {"id": "documents", "title": "Document Tools", "desc": "Merge, compress, and convert PDFs (simulated).", "icon": "bxs-file-pdf", "category": "utility", "url": "document.html", "color": "bg-secondary"},
        {"id": "gpa", "title": "GPA Calculator", "desc": "Dynamic GPA with per-user history.", "icon": "bx-bar-chart-alt-2", "category": "calculator", "url": "gpa.html", "color": "bg-success"},
        {"id": "pomodoro", "title": "Pomodoro Timer", "desc": "25 / 5 focus sessions with optional chime.", "icon": "bx-timer", "category": "productivity", "url": "pomodoro.html", "color": "bg-warning"},
        {"id": "notes", "title": "Notes Organizer", "desc": "Searchable notes stored per account.", "icon": "bx-book-open", "category": "productivity", "url": "notes.html", "color": "bg-info"},
        {"id": "ocr", "title": "Image to Text", "desc": "Extract text from any image using smart OCR technology.", "icon": "bx-scan", "category": "utility", "url": "image-to-text.html", "color": "bg-danger"}
    ];

    function loadTools() {
        $.ajax({
            url: 'data/tools.json',
            method: 'GET',
            dataType: 'json',
            success: function(data) {
                allTools = data;
                renderTools(allTools);
            },
            error: function() {
                console.warn("AJAX failed (likely CORS on local file). Using fallback data.");
                allTools = defaultTools;
                renderTools(allTools);
            }
        });
    }

    // 2. Render Tools Function
    function renderTools(tools) {
        $grid.empty();

        if (tools.length === 0) {
            $grid.html('<p class="no-results">No tools found matching your search.</p>');
            return;
        }

        tools.forEach((tool, index) => {
            const toolHTML = `
                <a href="${tool.url}" class="tool-card glass-panel stagger-item" style="opacity:0; transform:translateY(20px)">
                    <div class="tool-icon ${tool.color}"><i class='bx ${tool.icon}'></i></div>
                    <div class="tool-info">
                        <h3>${tool.title}</h3>
                        <p>${tool.desc}</p>
                    </div>
                    <i class='bx bx-right-arrow-alt tool-arrow'></i>
                </a>
            `;
            $grid.append(toolHTML);
        });

        // Trigger GSAP animations for newly added items
        if (typeof gsap !== 'undefined') {
            gsap.to('.stagger-item', {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.1,
                ease: 'power2.out',
                delay: 0.2
            });
        }

        // Re-bind hover effects for custom cursor
        if (typeof window.bindHoverEffects === 'function') {
            window.bindHoverEffects();
        }
    }

    // 3. Search & Filter State
    let activeCategory = 'all';
    
    function applyFilters() {
        const query = $searchInput.val().toLowerCase();
        const filteredTools = allTools.filter(tool => {
            const matchesSearch = tool.title.toLowerCase().includes(query) || tool.desc.toLowerCase().includes(query);
            const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
            return matchesSearch && matchesCategory;
        });
        renderTools(filteredTools);
    }

    // Event: Search Input
    $searchInput.on('input', applyFilters);

    // Event: Category Buttons
    $('.filter-btn').on('click', function() {
        $('.filter-btn').removeClass('active');
        $(this).addClass('active');
        activeCategory = $(this).data('category');
        applyFilters();
    });

    // Initialize
    loadTools();
});
