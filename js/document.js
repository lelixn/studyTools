document.addEventListener('DOMContentLoaded', () => {
   const dropZone = document.getElementById('dropZone');
   const fileInput = document.getElementById('fileInput');
   const dropTitle = document.getElementById('dropTitle');
   const processingArea = document.getElementById('processingArea');
   const processTitle = document.getElementById('processTitle');
   const docProgressBar = document.getElementById('docProgressBar');
   const progressPercentage = document.getElementById('progressPercentage');
   const successArea = document.getElementById('successArea');
   const toolTabs = document.querySelectorAll('.tool-tab');
   const resetAreaBtn = document.getElementById('resetAreaBtn');
   const downloadBtn = document.getElementById('downloadBtn');

   let currentMode = 'merge';
   let processedFileBuffer = null;
   let outputFileName = 'Document.pdf';

   // Tool Switcher Logic
   toolTabs.forEach(tab => {
       tab.addEventListener('click', (e) => {
           // Reset styles
           toolTabs.forEach(t => {
               t.style.borderColor = 'var(--border-color)';
               t.style.color = 'var(--text-secondary)';
           });
           
           e.target.style.borderColor = 'var(--secondary)';
           e.target.style.color = 'var(--secondary)';
           
           currentMode = e.target.getAttribute('data-tool');
           
           if(currentMode === 'merge') {
               dropTitle.textContent = 'Select or Drop PDFs to Merge';
               fileInput.setAttribute('multiple', true);
           } else if(currentMode === 'compress') {
               dropTitle.textContent = 'Select or Drop PDF to Compress (Mock)';
               fileInput.removeAttribute('multiple');
           } else if(currentMode === 'word') {
               dropTitle.textContent = 'Select or Drop PDF to Convert to Word (Mock)';
               fileInput.removeAttribute('multiple');
           }
       });
   });

   // Trigger File Select
   dropZone.querySelector('button').addEventListener('click', () => {
       fileInput.click();
   });

   dropZone.addEventListener('click', (e) => {
       if(e.target !== dropZone.querySelector('button') && e.target !== dropZone.querySelector('input')) {
           fileInput.click();
       }
   });

   // Drag & Drop
   dropZone.addEventListener('dragover', (e) => {
       e.preventDefault();
       dropZone.style.backgroundColor = 'var(--surface)';
       dropZone.style.borderColor = 'var(--primary)';
   });

   dropZone.addEventListener('dragleave', (e) => {
       e.preventDefault();
       dropZone.style.backgroundColor = 'transparent';
       dropZone.style.borderColor = 'var(--secondary)';
   });

   dropZone.addEventListener('drop', (e) => {
       e.preventDefault();
       dropZone.style.backgroundColor = 'transparent';
       dropZone.style.borderColor = 'var(--secondary)';
       
       if (e.dataTransfer.files.length > 0) {
           handleFiles(e.dataTransfer.files);
       }
   });

   fileInput.addEventListener('change', (e) => {
       if (e.target.files.length > 0) {
           handleFiles(e.target.files);
       }
   });

   async function handleFiles(files) {
       if(files.length === 0) return;
       
       if(currentMode === 'merge' && files.length < 2) {
           window.showToast('Please select at least 2 PDF files to merge.', 'warning');
           return;
       }

       // Start Processing UI
       dropZone.style.display = 'none';
       processingArea.style.display = 'block';
       docProgressBar.style.width = '0%';
       
       if(currentMode === 'merge') processTitle.textContent = `Merging ${files.length} PDFs...`;
       if(currentMode === 'compress') processTitle.textContent = `Compressing ${files[0].name}... (Mock)`;
       if(currentMode === 'word') processTitle.textContent = `Converting ${files[0].name} into Docx... (Mock)`;

       // If it's merge, we actually do it using PDF-Lib!
       if(currentMode === 'merge') {
           try {
               const { PDFDocument } = PDFLib;
               const mergedPdf = await PDFDocument.create();

               let progress = 0;
               docProgressBar.style.width = '10%'; // initial

               for (let i = 0; i < files.length; i++) {
                   const file = files[i];
                   const arrayBuffer = await file.arrayBuffer();
                   const pdfDoc = await PDFDocument.load(arrayBuffer);
                   
                   const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
                   copiedPages.forEach((page) => mergedPdf.addPage(page));

                   // Update UI progress
                   progress = Math.round(((i + 1) / files.length) * 80) + 10;
                   docProgressBar.style.width = progress + '%';
                   progressPercentage.textContent = progress + '%';
               }

               docProgressBar.style.width = '95%';
               progressPercentage.textContent = '95%';

               processedFileBuffer = await mergedPdf.save();
               outputFileName = `Merged_${files[0].name}`;

               docProgressBar.style.width = '100%';
               progressPercentage.textContent = '100%';

               showSuccess();

           } catch (err) {
               console.error('Merge Error:', err);
               window.showToast('Failed to merge PDFs. Are they valid PDF files?', 'error');
               resetAreaBtn.click();
           }
       } else {
           // Fake Loading for "Compress" and "Word", because client-side native implementations are complex beyond PDF-Lib capabilities.
           processedFileBuffer = null;
           let progress = { val: 0 };
           gsap.to(progress, {
               val: 100,
               duration: 3,
               ease: 'power1.inOut',
               onUpdate: () => {
                   docProgressBar.style.width = progress.val + '%';
                   progressPercentage.textContent = Math.round(progress.val) + '%';
               },
               onComplete: showSuccess
           });
       }
   }

   function showSuccess() {
       processingArea.style.display = 'none';
       successArea.style.display = 'block';
       
       gsap.from(successArea, {
           y: 30,
           opacity: 0,
           duration: 0.5,
           ease: 'power2.out'
       });
       
       window.showToast('Document Processed Successfully!', 'success');
   }

   resetAreaBtn.addEventListener('click', () => {
       successArea.style.display = 'none';
       processingArea.style.display = 'none';
       dropZone.style.display = 'block';
       fileInput.value = '';
       processedFileBuffer = null;
   });

   downloadBtn.addEventListener('click', () => {
       if (currentMode === 'merge' && processedFileBuffer) {
           download(processedFileBuffer, outputFileName, 'application/pdf');
           window.showToast('Downloading Merged PDF...', 'info');
       } else {
           window.showToast('This is a mock response (Feature requires backend API).', 'warning');
       }
   });

});
