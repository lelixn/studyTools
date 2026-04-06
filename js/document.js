/**
 * Document tools — simulated merge / compress / PDF→Word with drag-and-drop and progress.
 */
$(document).ready(function () {
    const $dropZone = $('#drop-zone');
    const $fileList = $('#file-list');
    const $processBtn = $('#process-btn');
    const $pdfUpload = $('#pdf-upload');
    const $processingState = $('#processing-state');
    const $progressBar = $('#process-bar');
    const $processMsg = $('#process-msg');
    const $title = $('.drop-zone-title');

    let uploadedFiles = [];
    let currentMode = 'merge';

    const modeCopy = {
        merge: {
            title: 'Drag & Drop PDFs to merge',
            hint: 'Combine multiple files into one seamless document (simulated).'
        },
        compress: {
            title: 'Drag & Drop PDF to compress',
            hint: 'We will “optimize” file size in the demo pipeline.'
        },
        pdf2word: {
            title: 'Drag & Drop PDF to convert',
            hint: 'Mock conversion to an editable Word-style export.'
        }
    };

    function applyModeUI() {
        const m = modeCopy[currentMode] || modeCopy.merge;
        if ($title.length) $title.text(m.title);
        $dropZone.find('p').last().text(m.hint);
        uploadedFiles = [];
        $fileList.hide().empty();
        $processBtn.hide();
        $processingState.hide();
        $dropZone.show();
        $pdfUpload.val('');
    }

    $('.mode-btn').on('click', function () {
        $('.mode-btn').removeClass('active');
        $(this).addClass('active');
        currentMode = $(this).data('mode') || 'merge';
        applyModeUI();
    });

    $dropZone.on('click', () => $pdfUpload.trigger('click'));

    function addFiles(fileList) {
        const files = Array.from(fileList || []).filter(
            (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)
        );
        if (!files.length) {
            if (typeof showToast === 'function') showToast('Please drop PDF files only.', 'warning');
            return;
        }
        if (currentMode !== 'merge' && files.length > 1) {
            if (typeof showToast === 'function') showToast('This mode uses one file — using the first PDF.', 'info');
        }
        uploadedFiles = currentMode === 'merge' ? [...uploadedFiles, ...files] : [files[0]];
        renderFileList();
        $dropZone.hide();
        $fileList.show();
        $processBtn.show();
    }

    $pdfUpload.on('change', function (e) {
        addFiles(e.target.files);
    });

    $dropZone.on('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        $dropZone.addClass('doc-drop-zone-active');
    });
    $dropZone.on('dragleave', () => $dropZone.removeClass('doc-drop-zone-active'));
    $dropZone.on('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        $dropZone.removeClass('doc-drop-zone-active');
        addFiles(e.originalEvent.dataTransfer.files);
    });

    function renderFileList() {
        $fileList.empty();
        uploadedFiles.forEach((file, index) => {
            const $fileItem = $(`
                <div class="file-item stagger-item" style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--surface); border: 1px solid var(--border-color); border-radius: 12px; margin-bottom: 0.8rem; text-align: left;">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <i class='bx bxs-file-pdf' style="font-size: 1.5rem; color: var(--secondary);"></i>
                        <div>
                            <div class="file-meta-name" style="font-weight: 600; font-size: 0.9rem;"></div>
                            <div class="file-meta-size" style="font-size: 0.75rem; color: var(--text-secondary);"></div>
                        </div>
                    </div>
                    <button type="button" class="remove-file icon-btn" data-index="${index}"><i class='bx bx-trash'></i></button>
                </div>
            `);
            $fileItem.find('.file-meta-name').text(file.name);
            $fileItem.find('.file-meta-size').text(`${(file.size / 1024 / 1024).toFixed(2)} MB`);
            $fileList.append($fileItem);

            $fileItem.find('.remove-file').on('click', function () {
                const i = $(this).data('index');
                uploadedFiles.splice(i, 1);
                renderFileList();
                if (uploadedFiles.length === 0) {
                    $fileList.hide();
                    $processBtn.hide();
                    $dropZone.show();
                }
            });
        });

        // Re-bind hover effects for custom cursor
        if (typeof window.bindHoverEffects === 'function') {
            window.bindHoverEffects();
        }
    }

    function stageMessages() {
        if (currentMode === 'merge') {
            return ['Uploading PDFs…', 'Merging pages…', 'Flattening structure…', 'Almost done…'];
        }
        if (currentMode === 'compress') {
            return ['Reading document…', 'Recompressing streams…', 'Stripping redundancy…', 'Finalizing archive…'];
        }
        return ['Parsing layout…', 'Mapping text blocks…', 'Building Word preview…', 'Packaging export…'];
    }

    $processBtn.on('click', function () {
        $fileList.hide();
        $(this).hide();
        $processingState.show();
        $progressBar.css('width', '0%');
        const stages = stageMessages();
        $processMsg.text(stages[0]);

        let progress = 0;
        const interval = setInterval(() => {
            progress += 5;
            $progressBar.css('width', `${progress}%`);
            if (progress === 25) $processMsg.text(stages[1]);
            if (progress === 55) $processMsg.text(stages[2]);
            if (progress === 85) $processMsg.text(stages[3]);

            if (progress >= 100) {
                clearInterval(interval);
                completeProcessing();
            }
        }, 120);
    });

    function completeProcessing() {
        const labels = {
            merge: 'PDFs merged successfully (demo).',
            compress: 'PDF compressed successfully (demo).',
            pdf2word: 'Export ready — “Word” bundle prepared (demo).'
        };
        $processingState.html(`
            <i class='bx bx-check-circle pulse' style="font-size: 4rem; color: var(--success); margin-bottom: 1.5rem;"></i>
            <h3 style="margin-bottom: 1.5rem;">Processing complete</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">${labels[currentMode]}</p>
            <button type="button" id="download-btn" class="btn btn-primary btn-lg"><i class='bx bx-download'></i> Download result</button>
            <button type="button" id="reset-doc-btn" class="btn btn-outline btn-lg mt-2"><i class='bx bx-refresh'></i> Start over</button>
        `);
        if (typeof showToast === 'function') showToast('Success — this is a frontend simulation.', 'success');

        $('#download-btn').on('click', function () {
            if (typeof showToast === 'function') showToast('Download would start in a real app.', 'info');
        });
        $('#reset-doc-btn').on('click', () => {
            window.location.reload();
        });
    }

    applyModeUI();
});
