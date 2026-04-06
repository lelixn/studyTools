document.addEventListener('DOMContentLoaded', () => {
   const imageDropZone = document.getElementById('imageDropZone');
   const imageInput = document.getElementById('imageInput');
   const uploadPrompt = document.getElementById('uploadPrompt');
   const imagePreview = document.getElementById('imagePreview');
   const extractBtn = document.getElementById('extractBtn');
   const resultTextarea = document.getElementById('resultTextarea');
   const textLoader = document.getElementById('textLoader');
   const copyBtn = document.getElementById('copyBtn');
   const clearBtn = document.getElementById('clearBtn');

   let currentFile = null;

   /* Drag and Drop Handling */
   imageDropZone.addEventListener('click', () => {
       imageInput.click();
   });

   imageDropZone.addEventListener('dragover', (e) => {
       e.preventDefault();
       imageDropZone.style.borderColor = 'var(--danger)';
       imageDropZone.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
   });

   imageDropZone.addEventListener('dragleave', (e) => {
       e.preventDefault();
       imageDropZone.style.borderColor = 'var(--danger)';
       imageDropZone.style.backgroundColor = 'transparent';
   });

   imageDropZone.addEventListener('drop', (e) => {
       e.preventDefault();
       imageDropZone.style.borderColor = 'var(--danger)';
       imageDropZone.style.backgroundColor = 'transparent';

       if (e.dataTransfer.files && e.dataTransfer.files[0]) {
           handleFile(e.dataTransfer.files[0]);
       }
   });

   imageInput.addEventListener('change', (e) => {
       if (e.target.files && e.target.files[0]) {
           handleFile(e.target.files[0]);
       }
   });

   function handleFile(file) {
       if (!file.type.startsWith('image/')) {
           window.showToast('Please upload a valid image file.', 'error');
           return;
       }

       currentFile = file;
       const reader = new FileReader();
       reader.onload = (e) => {
           imagePreview.src = e.target.result;
           imagePreview.style.display = 'block';
           uploadPrompt.style.display = 'none';
           extractBtn.removeAttribute('disabled');
           
           // Clear previous result
           resultTextarea.value = '';

           // Re-bind hover effects
           if (typeof window.bindHoverEffects === 'function') {
               window.bindHoverEffects();
           }
       };
       reader.readAsDataURL(file);
   }

   /* OCR via Tesseract.js */
   extractBtn.addEventListener('click', async () => {
       if (!currentFile) {
           window.showToast('No image selected.', 'error');
           return;
       }

       if (typeof Tesseract === 'undefined') {
           window.showToast('OCR engine could not load. Please check your internet connection.', 'error');
           return;
       }

       extractBtn.setAttribute('disabled', 'true');
       resultTextarea.style.opacity = '0.3';
       textLoader.style.display = 'flex';
       
       let loaderText = textLoader.querySelector('p');
       if(loaderText) loaderText.innerText = 'Initializing OCR Engine...';

       try {
           const worker = await Tesseract.createWorker("eng", 1, {
               logger: m => {
                   if(m.status === 'recognizing text' && loaderText) {
                       loaderText.innerText = `Scanning Image... ${Math.round(m.progress * 100)}%`;
                   }
               }
           });
           
           const { data: { text } } = await worker.recognize(currentFile);
           await worker.terminate();

           if(text.trim() === '') {
               window.showToast('No readable text found in this image.', 'warning');
               resultTextarea.value = 'No text detected.';
           } else {
               resultTextarea.value = text;
               window.showToast('Text extracted successfully!', 'success');
           }
       } catch (error) {
           console.error('OCR Error:', error);
           window.showToast('An error occurred during text extraction.', 'error');
           resultTextarea.value = 'Error extracting text.';
       } finally {
           resultTextarea.style.opacity = '1';
           textLoader.style.display = 'none';
           extractBtn.removeAttribute('disabled');
           
           // Typewriter / Fade effect
           gsap.fromTo(resultTextarea, 
               { opacity: 0 }, 
               { opacity: 1, duration: 1, ease: 'power2.out' }
           );
       }
   });

   /* Clipboard Actions */
   copyBtn.addEventListener('click', () => {
       if (resultTextarea.value.trim() === '' || resultTextarea.value.includes('Error extracting text') || resultTextarea.value.includes('No text detected')) {
           window.showToast('Nothing to copy!', 'warning');
           return;
       }
       
       navigator.clipboard.writeText(resultTextarea.value).then(() => {
           window.showToast('Copied to clipboard!', 'info');
       }).catch(err => {
           window.showToast('Failed to copy text.', 'error');
       });
   });

   clearBtn.addEventListener('click', () => {
       resultTextarea.value = '';
       imagePreview.src = '';
       imagePreview.style.display = 'none';
       uploadPrompt.style.display = 'block';
       extractBtn.setAttribute('disabled', 'true');
       imageInput.value = '';
       currentFile = null;
   });
});
