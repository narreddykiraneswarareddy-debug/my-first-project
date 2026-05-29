window.App.Modules.reading = {
    pdfDoc: null,
    pageNum: 1,
    pageRendering: false,
    pageNumPending: null,
    scale: 1.2,
    canvas: null,
    ctx: null,
    currentBookId: null,
    readingStartTime: null,
    lofiAudio: new Audio('https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3'),

    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'reading-module';
        
        div.innerHTML = `
            <style>
                .book-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px; }
                .book-card { background: var(--bg-panel); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: flex; gap: 20px;}
                .book-cover { width: 80px; height: 120px; background: var(--bg-dark); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px; color: var(--text-secondary); box-shadow: 4px 4px 10px rgba(0,0,0,0.2); }
                .book-info { flex: 1; display:flex; flex-direction: column; justify-content: space-between;}
                
                .progress-container { width: 100%; height: 6px; background: var(--bg-dark); border-radius: 3px; margin: 12px 0; overflow: hidden; position: relative;}
                .read-progress { height: 100%; background: var(--success); transition: width 0.5s;}

                /* PDF Upload specific */
                .file-upload-wrapper { position: relative; display: flex; align-items: center;}
                .file-upload-wrapper input[type="file"] { position: absolute; left: 0; top: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer;}
                .file-btn { background: var(--bg-dark); color: var(--text-primary); border: 1px dashed var(--border); padding: 10px 16px; border-radius: 8px; font-size: 14px; text-align: center; cursor: pointer; transition: 0.2s;}
                .file-upload-wrapper:hover .file-btn { border-color: var(--accent); color: var(--accent); }

                /* Fullscreen Reader Modal - Canvas Based */
                .reader-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: var(--reader-bg, rgba(15, 17, 21, 0.85)); color: var(--reader-text, #fff); z-index: 10000; display: none; flex-direction: column; backdrop-filter: blur(12px) saturate(180%); opacity: 0; transform: scale(0.98); visibility: hidden; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
                .reader-modal.active { opacity: 1; transform: scale(1); visibility: visible; }
                .reader-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 32px; background: transparent; backdrop-filter: blur(8px); border-bottom: 1px solid var(--reader-border, rgba(255,255,255,0.05)); transition: border 0.3s;}
                .reader-controls { display: flex; align-items: center; gap: 12px; }
                .reader-body { flex: 1; overflow: auto; padding: 60px 40px; scroll-behavior: smooth; text-align: center; }
                .reader-canvas-container { position: relative; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25), 0 0 0 1px rgba(128,128,128,0.05); border-radius: 8px; overflow: hidden; background: #fff; display: inline-flex; flex-direction: column; text-align: left; margin: 0 auto; }
                canvas#pdf-canvas { display: block; border-radius: 4px; }
                
                .reader-footer { padding: 16px 32px; background: transparent; backdrop-filter: blur(8px); border-top: 1px solid var(--reader-border, rgba(255,255,255,0.05)); display: flex; justify-content: space-between; align-items: center; font-size: 14px; color: var(--reader-text, var(--text-secondary)); transition: border 0.3s;}
                .reader-progress-bar { flex: 1; height: 4px; background: var(--reader-border, var(--border)); margin: 0 24px; border-radius: 2px; overflow: hidden; }
                .reader-progress-fill { height: 100%; background: var(--accent); transition: width 0.3s; }
                
                .theme-btn { width: 24px; height: 24px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
                .theme-btn:hover { transform: scale(1.15); }
                .theme-btn.dark { background: #121212; border-color: #444; }
                .theme-btn.sepia { background: #f4ecd8; border-color: #d4c5b0; }
                .theme-btn.light { background: #fcfcfc; border-color: #ddd; }
                
                .reader-tool-btn { background: transparent; color: inherit; border: none; padding: 8px 12px; cursor: pointer; font-size: 16px; border-radius: 8px; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); display: flex; align-items: center; gap: 8px;}
                .reader-tool-btn:hover { background: rgba(128,128,128,0.1); transform: translateY(-1px); }
                .reader-tool-btn:active { transform: translateY(1px); }
            </style>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="font-size: 20px;">Reading Library</h2>
                <div class="card" style="padding: 12px 20px; display: flex; gap: 16px; align-items: center; margin: 0;">
                    <div style="text-align: center;"><div class="text-secondary" style="font-size: 12px;">Pages Today</div><div style="font-size: 18px; font-weight: 600; color: var(--success);" id="stats-pages">0</div></div>
                    <div style="width: 1px; height: 30px; background: var(--border);"></div>
                    <div style="text-align: center;"><div class="text-secondary" style="font-size: 12px;">Time Spent</div><div style="font-size: 18px; font-weight: 600; color: var(--accent);" id="stats-time">0m</div></div>
                </div>
            </div>

            <div class="card" style="margin-bottom: 24px; display: flex; gap: 16px; align-items:flex-end; flex-wrap: wrap;">
               <div style="flex: 1; min-width: 200px;">
                   <label class="card-title">Book Title</label>
                   <input type="text" id="new-book-title" placeholder="e.g. Atomic Habits">
               </div>
               <div>
                   <label class="card-title">Upload PDF (Required)</label>
                   <div class="file-upload-wrapper" style="width: 250px;">
                       <div class="file-btn" id="file-btn-text"><i class="fa-solid fa-file-pdf"></i> Select PDF to add</div>
                       <input type="file" id="new-book-pdf" accept="application/pdf">
                   </div>
               </div>
               <button class="btn btn-primary" id="btn-add-book" disabled>Add Book</button>
            </div>
            
            <div class="book-grid" id="book-grid">
               <!-- Books -->
            </div>

            <!-- Fullscreen PDF.js Canvas Reader -->
            <div class="reader-modal theme-dark" id="reader-modal">
                <div class="reader-header">
                    <div style="font-weight: 600; font-size: 18px;" id="reader-title">Reading...</div>
                    <div class="reader-controls">
                        <div style="display:flex; gap:8px; margin-right: 12px;">
                            <div class="theme-btn dark" data-theme="theme-dark" title="Dark Mode"></div>
                            <div class="theme-btn sepia" data-theme="theme-sepia" title="Sepia Mode"></div>
                            <div class="theme-btn light" data-theme="theme-light" title="Light Mode"></div>
                        </div>
                        <button class="reader-tool-btn" id="btn-lofi" title="Toggle Lofi Focus Music"><i class="fa-solid fa-music"></i></button>
                        <button class="reader-tool-btn" id="btn-bookmark" title="Bookmark Page"><i class="fa-regular fa-bookmark"></i></button>
                        <button class="reader-tool-btn" id="btn-zoom-out" title="Zoom Out"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
                        <button class="reader-tool-btn" id="btn-zoom-in" title="Zoom In"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
                        <button class="btn-icon" id="btn-close-reader" style="font-size: 24px; margin-left: 20px;"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="reader-body" id="reader-body-container">
                     <div class="reader-canvas-container fade-out" id="reader-canvas-wrapper">
                         <canvas id="pdf-canvas"></canvas>
                     </div>
                </div>
                <div class="reader-footer">
                    <button class="reader-tool-btn" id="btn-prev-page"><i class="fa-solid fa-chevron-left"></i> Prev</button>
                    <div class="reader-progress-bar">
                        <div class="reader-progress-fill" id="reader-progress-fill" style="width: 0%;"></div>
                    </div>
                    <span><span id="page-num">1</span> / <span id="page-count">---</span> (<span id="reader-percent">0</span>%)</span>
                    <button class="reader-tool-btn" id="btn-next-page" style="margin-left: 24px;">Next <i class="fa-solid fa-chevron-right"></i></button>
                </div>
            </div>
        `;

        this.renderBooks(state.reading, div.querySelector('#book-grid'));
        this.updateStatsDisplay(div);
        return div;
    },

    updateStatsDisplay: function(el) {
        const state = window.App.Store.getState();
        if(state.readingStats) {
            el.querySelector('#stats-pages').textContent = state.readingStats.pagesReadToday;
            el.querySelector('#stats-time').textContent = Math.floor(state.readingStats.timeSpentSeconds / 60) + 'm';
        }
    },

    renderBooks: function(books, container) {
        if(books.length === 0) {
            container.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No books tracked. Upload a new PDF to auto-extract pages!</div>`;
            return;
        }

        container.innerHTML = books.map(b => {
             const pct = b.totalPages > 0 ? Math.round((b.readPages / b.totalPages) * 100) : 0;
             return `
             <div class="book-card">
                 <div class="book-cover">
                    <i class="fa-solid fa-file-pdf text-accent"></i>
                 </div>
                 <div class="book-info">
                     <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                        <h3 style="font-size: 18px; margin-bottom: 8px;">${b.title}</h3>
                        <div style="display: flex; gap: 8px;">
                            <button class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;" onclick="window.App.Modules.reading.openReader('${b.id}')">Read Now</button>
                            <button class="btn-icon" style="font-size:12px; color: var(--text-secondary);" onclick="window.App.Modules.reading.deleteBook('${b.id}')"><i class="fa-solid fa-times"></i></button>
                        </div>
                     </div>
                     
                     <div>
                         <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-secondary);">
                             <span>Page ${b.readPages} of ${b.totalPages}</span>
                             <span>${pct}%</span>
                         </div>
                         <div class="progress-container">
                             <div class="read-progress" style="width: ${pct}%"></div>
                         </div>
                     </div>
                 </div>
             </div>
             `;
        }).join('');
    },

    init: function(el) {
        const btnAdd = el.querySelector('#btn-add-book');
        const iTitle = el.querySelector('#new-book-title');
        const iFile = el.querySelector('#new-book-pdf');
        const fileText = el.querySelector('#file-btn-text');
        
        this.canvas = el.querySelector('#pdf-canvas');
        this.ctx = this.canvas.getContext('2d');

        let extractedPages = 0;

        iFile.addEventListener('change', async (e) => {
            if(iFile.files.length > 0) {
                const file = iFile.files[0];
                fileText.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-accent"></i> Extracting...';
                btnAdd.disabled = true;

                try {
                    const blobUrl = URL.createObjectURL(file);
                    const loadingTask = pdfjsLib.getDocument(blobUrl);
                    const pdf = await loadingTask.promise;
                    extractedPages = pdf.numPages;
                    
                    fileText.innerHTML = '<i class="fa-solid fa-check text-success"></i> ' + file.name.substring(0, 15) + '... (' + extractedPages + ' pgs)';
                    if(iTitle.value.trim() === '') {
                        iTitle.value = file.name.replace(/\.[^/.]+$/, ""); // strip extension
                    }
                    btnAdd.disabled = false;
                    URL.revokeObjectURL(blobUrl);
                } catch (error) {
                    fileText.innerHTML = '<i class="fa-solid fa-triangle-exclamation text-danger"></i> Parse Error';
                    window.App.notify('Could not parse PDF.', 'danger');
                }
            } else {
                fileText.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Select PDF to add';
                btnAdd.disabled = true;
                extractedPages = 0;
            }
        });

        btnAdd.addEventListener('click', async () => {
             const title = iTitle.value.trim();
             const file = iFile.files[0];
             
             if(!title || !file || extractedPages <= 0) {
                 window.App.notify('Please provide a valid title and PDF.', 'warning');
                 return;
             }
             
             const id = 'b_' + Date.now();
             btnAdd.disabled = true;
             btnAdd.textContent = 'Saving PDF...';

             try {
                 await window.App.Store.DB.savePDF(id, file);
             } catch(err) {
                 window.App.notify('Failed to save PDF offline.', 'danger');
                 btnAdd.disabled = false;
                 btnAdd.textContent = 'Add Book';
                 return;
             }

             const state = window.App.Store.getState();
             state.reading.push({
                 id,
                 title,
                 totalPages: extractedPages,
                 readPages: 1, // Start at page 1
                 hasPdf: true,
                 bookmarks: []
             });
             window.App.Store.update('reading', state.reading);
             
             iTitle.value = '';
             iFile.value = '';
             fileText.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Select PDF to add';
             btnAdd.disabled = true;
             btnAdd.textContent = 'Add Book';
             extractedPages = 0;
             
             this.renderBooks(state.reading, el.querySelector('#book-grid'));
             window.App.notify('PDF imported completely!', 'success');
        });

        // Reader Controls
        el.querySelector('#btn-prev-page').addEventListener('click', () => this.onPrevPage());
        el.querySelector('#btn-next-page').addEventListener('click', () => this.onNextPage());
        
        el.querySelector('#btn-zoom-in').addEventListener('click', () => { this.scale += 0.2; this.renderPage(this.pageNum); });
        el.querySelector('#btn-zoom-out').addEventListener('click', () => { this.scale = Math.max(0.6, this.scale - 0.2); this.renderPage(this.pageNum); });

        // Themes
        const readerModal = el.querySelector('#reader-modal');
        el.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.getAttribute('data-theme');
                readerModal.className = 'reader-modal ' + theme;
                
                // Invert PDF colors for dark mode by applying filter to canvas wrapper
                const wrapper = el.querySelector('#reader-canvas-wrapper');
                if(theme === 'theme-dark') {
                    wrapper.style.filter = 'invert(0.9) hue-rotate(180deg)';
                } else if(theme === 'theme-sepia') {
                    wrapper.style.filter = 'sepia(0.3)';
                } else {
                    wrapper.style.filter = 'none';
                }
            });
        });

        // Bookmark Toggle
        el.querySelector('#btn-bookmark').addEventListener('click', () => {
            const state = window.App.Store.getState();
            const book = state.reading.find(b => b.id === this.currentBookId);
            if(book) {
                if(!book.bookmarks) book.bookmarks = [];
                const icon = el.querySelector('#btn-bookmark i');
                if(book.bookmarks.includes(this.pageNum)) {
                    book.bookmarks = book.bookmarks.filter(p => p !== this.pageNum);
                    icon.className = 'fa-regular fa-bookmark';
                } else {
                    book.bookmarks.push(this.pageNum);
                    icon.className = 'fa-solid fa-bookmark text-accent';
                }
                window.App.Store.update('reading', state.reading);
            }
        });

        // Lofi Audio
        this.lofiAudio.loop = true;
        el.querySelector('#btn-lofi').addEventListener('click', (e) => {
            const btn = e.currentTarget;
            if(this.lofiPlaying) {
                this.lofiAudio.pause();
                this.lofiPlaying = false;
                btn.style.color = 'inherit';
            } else {
                this.lofiAudio.play().catch(e => window.App.notify('Audio play blocked. Interact first.', 'warning'));
                this.lofiPlaying = true;
                btn.style.color = 'var(--accent)';
            }
        });

        el.querySelector('#btn-close-reader').addEventListener('click', () => {
            const modal = el.querySelector('#reader-modal');
            modal.classList.remove('active');
            
            setTimeout(() => {
                modal.style.display = 'none';
                if(this.lofiPlaying) {
                    this.lofiAudio.pause();
                    this.lofiPlaying = false;
                    el.querySelector('#btn-lofi').style.color = 'inherit';
                }
                
                // Calculate time spent
                if(this.readingStartTime) {
                    const timeSpent = Math.floor((Date.now() - this.readingStartTime) / 1000);
                    if(timeSpent > 0) {
                        window.App.Store.dispatch('READING_TIME_ADDED', { seconds: timeSpent });
                    }
                    this.readingStartTime = null;
                }

                // Trigger UI update
                this.renderBooks(window.App.Store.getState().reading, el.querySelector('#book-grid'));
                this.updateStatsDisplay(el);
            }, 300); // Wait for transition
        });

        // Keyboard Navigation Support
        document.addEventListener('keydown', (e) => {
            const modal = document.getElementById('reader-modal');
            if (modal && modal.style.display === 'flex') {
                if (e.key === 'ArrowRight') {
                    this.onNextPage();
                } else if (e.key === 'ArrowLeft') {
                    this.onPrevPage();
                }
            }
        });
    },

    openReader: async function(id) {
        try {
            window.App.notify('Booting PDF Reader...', 'info');
            const blob = await window.App.Store.DB.getPDF(id);
            if(!blob) throw new Error('Blob not found');
            
            this.currentBookId = id;
            const state = window.App.Store.getState();
            const book = state.reading.find(b => b.id === id);
            
            document.getElementById('reader-title').textContent = book.title;
            const readerModal = document.getElementById('reader-modal');
            readerModal.style.display = 'flex';
            // Trigger animation
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    readerModal.classList.add('active');
                });
            });
            
            const blobUrl = URL.createObjectURL(blob);
            const loadingTask = pdfjsLib.getDocument(blobUrl);
            this.pdfDoc = await loadingTask.promise;
            
            document.getElementById('page-count').textContent = this.pdfDoc.numPages;
            
            // Start reading timer
            this.readingStartTime = Date.now();
            
            // load to last read page
            this.pageNum = book.readPages > 0 ? book.readPages : 1; 
            await this.renderPage(this.pageNum);
            
            URL.revokeObjectURL(blobUrl);
        } catch(err) {
            window.App.notify('Error opening PDF. It may be corrupt or missing.', 'danger');
        }
    },

    renderPage: async function(num) {
        this.pageRendering = true;
        
        const wrapper = document.getElementById('reader-canvas-wrapper');
        if(wrapper) wrapper.classList.add('fade-out');

        const page = await this.pdfDoc.getPage(num);
        
        // High resolution rendering for sharp text
        const outputScale = Math.max(2, window.devicePixelRatio || 1);
        const viewport = page.getViewport({scale: this.scale});
        
        this.canvas.width = Math.floor(viewport.width * outputScale);
        this.canvas.height = Math.floor(viewport.height * outputScale);
        this.canvas.style.width = Math.floor(viewport.width) + "px";
        this.canvas.style.height = Math.floor(viewport.height) + "px";

        const transform = outputScale !== 1 
            ? [outputScale, 0, 0, outputScale, 0, 0] 
            : null;

        const renderContext = {
            canvasContext: this.ctx,
            transform: transform,
            viewport: viewport
        };
        const renderTask = page.render(renderContext);

        await renderTask.promise;
        this.pageRendering = false;
        
        if(wrapper) {
            setTimeout(() => { wrapper.classList.remove('fade-out'); }, 50);
        }
        
        if (this.pageNumPending !== null) {
            this.renderPage(this.pageNumPending);
            this.pageNumPending = null;
        }

        document.getElementById('page-num').textContent = num;
        
        const pct = Math.round((num / this.pdfDoc.numPages) * 100);
        document.getElementById('reader-percent').textContent = pct;
        document.getElementById('reader-progress-fill').style.width = pct + '%';

        const state = window.App.Store.getState();
        const book = state.reading.find(b => b.id === this.currentBookId);
        
        // Update Bookmark Icon
        const bIcon = document.querySelector('#btn-bookmark i');
        if(bIcon && book) {
            if(book.bookmarks && book.bookmarks.includes(num)) {
                bIcon.className = 'fa-solid fa-bookmark text-accent';
            } else {
                bIcon.className = 'fa-regular fa-bookmark';
            }
        }

        // Auto Tracker!
        if(book && num > book.readPages) {
            const diff = num - book.readPages;
            book.readPages = num;
            window.App.Store.update('reading', state.reading);
            window.App.Store.dispatch('READING_PROGRESS', { pages: diff });
            
            const container = document.querySelector('.reading-module');
            if(container) this.updateStatsDisplay(container);
        }
    },

    queueRenderPage: function(num) {
        if (this.pageRendering) {
            this.pageNumPending = num;
        } else {
            this.renderPage(num);
        }
    },

    onPrevPage: function() {
        if (this.pageNum <= 1) return;
        this.pageNum--;
        this.queueRenderPage(this.pageNum);
    },

    onNextPage: function() {
        if (this.pageNum >= this.pdfDoc.numPages) return;
        this.pageNum++;
        this.queueRenderPage(this.pageNum);
    },
    
    deleteBook: async function(id) {
        if(!confirm("Delete this book? PDF will be permanently removed.")) return;
        const state = window.App.Store.getState();
        try {
            await window.App.Store.DB.deletePDF(id);
        } catch(e) { /* silent fail */ }
        
        window.App.Store.update('reading', state.reading.filter(b => b.id !== id));
        const container = document.querySelector('.reading-module #book-grid');
        if(container) this.renderBooks(window.App.Store.getState().reading, container);
        window.App.notify('Book removed', 'info');
    }
};
