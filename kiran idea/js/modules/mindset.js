window.App.Modules.mindset = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'mindset-module animate-fade-in';
        
        const currentMood = state.mindset.dailyMood;
        
        div.innerHTML = `
            <style>
                .mood-grid { display: flex; justify-content: space-between; gap: 12px; margin-top: 16px; }
                .mood-btn { flex: 1; padding: 16px; text-align: center; background: var(--bg-dark); border: 2px solid var(--border); border-radius: 12px; cursor: pointer; transition: 0.2s; font-size: 24px; }
                .mood-btn:hover { border-color: var(--accent); transform: translateY(-2px); }
                .mood-btn.active { border-color: var(--success); background: rgba(16, 185, 129, 0.1); }
                .affirmation-list { margin-top: 16px; display: flex; flex-direction: column; gap: 12px; }
                .affirmation-item { padding: 16px; background: var(--bg-dark); border-radius: 12px; font-style: italic; position: relative; }
                .affirmation-form { display: flex; gap: 12px; margin-top: 16px; }
            </style>
            
            <div class="card delay-1 animate-slide-up" style="margin-bottom: 24px;">
                <div class="card-title">How are you feeling today?</div>
                <div class="mood-grid">
                    <div class="mood-btn ${currentMood === 'Awful' ? 'active' : ''}" data-mood="Awful">😫</div>
                    <div class="mood-btn ${currentMood === 'Bad' ? 'active' : ''}" data-mood="Bad">🙁</div>
                    <div class="mood-btn ${currentMood === 'Neutral' ? 'active' : ''}" data-mood="Neutral">😐</div>
                    <div class="mood-btn ${currentMood === 'Good' ? 'active' : ''}" data-mood="Good">🙂</div>
                    <div class="mood-btn ${currentMood === 'Amazing' ? 'active' : ''}" data-mood="Amazing">🤩</div>
                </div>
            </div>
            
            <div class="card delay-2 animate-slide-up">
                <div class="card-title">Daily Affirmations</div>
                <div class="affirmation-list">
                    ${state.mindset.affirmations.length === 0 ? '<div class="empty-state">No affirmations added yet.</div>' : ''}
                    ${state.mindset.affirmations.map((a, i) => `
                        <div class="affirmation-item">"${a}"</div>
                    `).join('')}
                </div>
                <form id="affirmation-form" class="affirmation-form">
                    <input type="text" id="affirmation-text" placeholder="I am capable of..." style="flex:1" required>
                    <button type="submit" class="btn btn-primary">Add</button>
                </form>
            </div>
        `;
        return div;
    },
    init: function(el) {
        el.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mood = btn.getAttribute('data-mood');
                const state = window.App.Store.getState();
                state.mindset.dailyMood = mood;
                window.App.Store.update('mindset', state.mindset);
                window.App.notify('Mood logged: ' + mood, 'success');
                document.querySelector('.nav-link[data-module="mindset"]').click();
            });
        });
        
        el.querySelector('#affirmation-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const text = el.querySelector('#affirmation-text').value;
            const state = window.App.Store.getState();
            state.mindset.affirmations.push(text);
            window.App.Store.update('mindset', state.mindset);
            document.querySelector('.nav-link[data-module="mindset"]').click();
        });
    }
};
