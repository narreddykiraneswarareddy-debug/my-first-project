window.App.Modules.journal = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'journal-module animate-fade-in';
        
        div.innerHTML = `
            <style>
                .journal-textarea { width: 100%; height: 150px; background: var(--bg-dark); color: var(--text-primary); border: 1px solid var(--border); border-radius: 12px; padding: 16px; font-family: inherit; resize: vertical; margin-bottom: 16px; }
                .journal-textarea:focus { outline: none; border-color: var(--accent); }
                .entry-list { display: flex; flex-direction: column; gap: 16px; margin-top: 24px; }
                .entry-item { padding: 20px; background: var(--bg-panel); border: 1px solid var(--border); border-radius: 12px; }
                .entry-date { font-size: 12px; color: var(--text-secondary); margin-bottom: 8px; font-weight: bold; }
                .entry-text { white-space: pre-wrap; line-height: 1.6; }
            </style>
            
            <div class="card delay-1 animate-slide-up">
                <div class="card-title"><i class="fa-solid fa-pen-nib text-accent"></i> Daily Reflection</div>
                <form id="journal-form">
                    <textarea id="journal-text" class="journal-textarea" placeholder="What's on your mind today?" required></textarea>
                    <button type="submit" class="btn btn-primary">Save Entry</button>
                </form>
            </div>
            
            <div class="entry-list delay-2 animate-slide-up">
                ${state.journal.length === 0 ? '<div class="empty-state card">No entries yet. Start writing!</div>' : ''}
                ${state.journal.map(j => `
                    <div class="entry-item">
                        <div class="entry-date">${j.date}</div>
                        <div class="entry-text">${j.text}</div>
                    </div>
                `).join('')}
            </div>
        `;
        return div;
    },
    init: function(el) {
        el.querySelector('#journal-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const text = el.querySelector('#journal-text').value;
            const state = window.App.Store.getState();
            
            state.journal.unshift({
                id: 'jour_' + Date.now(),
                text: text,
                date: new Date().toLocaleString()
            });
            
            window.App.Store.update('journal', state.journal);
            window.App.Store.dispatch('ACTIVITY_LOGGED', {
                message: 'Wrote a journal entry',
                icon: 'fa-book',
                color: 'var(--text-secondary)'
            });
            window.App.notify('Journal entry saved.', 'success');
            document.querySelector('.nav-link[data-module="journal"]').click();
        });
    }
};
