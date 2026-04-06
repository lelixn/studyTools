
// Image to Text (OCR) Logic
$(document).ready(function() {
    const $dropZone = $('#drop-zone');
    const $previewContainer = $('#preview-container');
    const $imagePreview = $('#image-preview');
    const $extractBtn = $('#extract-btn');
    const $ocrResult = $('#ocr-result');
    const $copyBtn = $('#copy-btn');
    const $clearBtn = $('#clear-image');
    const $ocrUpload = $('#ocr-upload');

    // Simulated OCR results for academic images
    const simulatedResults = [
        "Newton's First Law: An object at rest stays at rest and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an unbalanced force.",
        "Solve for x: 2x + 5 = 15. \nStep 1: Subtract 5 from both sides: 2x = 10 \nStep 2: Divide by 2: x = 5",
        "The mitochondria is the powerhouse of the cell. It generates most of the chemical energy needed to power the cell's biochemical reactions.",
        "Organic Chemistry: Alkanes are saturated hydrocarbons containing only single bonds. The general formula is CnH2n+2."
    ];

    $dropZone.on('click', () => $ocrUpload.click());

    $ocrUpload.on('change', function(e) {
        const file = e.target.files[0];
        if(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                $imagePreview.attr('src', e.target.result);
                $dropZone.hide();
                $previewContainer.show();
                $extractBtn.show();
            };
            reader.readAsDataURL(file);
        }
    });

    $extractBtn.on('click', function() {
        $(this).prop('disabled', true).html('Extracting... <i class="bx bx-loader-alt bx-spin"></i>');
        
        // Simulating processing delay
        setTimeout(() => {
            const randomResult = simulatedResults[Math.floor(Math.random() * simulatedResults.length)];
            $ocrResult.val(randomResult);
            $(this).prop('disabled', false).html('Extract Text <i class="bx bx-scan"></i>');
            if(typeof showToast === 'function') showToast('Text extracted successfully!', 'success');
        }, 1500);
    });

    $copyBtn.on('click', () => {
        const resultText = $ocrResult.val();
        if(resultText) {
            navigator.clipboard.writeText(resultText);
            if(typeof showToast === 'function') showToast('Copied to clipboard', 'info');
        }
    });

    $clearBtn.on('click', () => {
        $previewContainer.hide();
        $extractBtn.hide();
        $dropZone.show();
        $ocrResult.val('');
    });
});
