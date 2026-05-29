window.App.Modules.diet = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'diet-module animate-fade-in';
        
        const waterGlasses = state.diet.waterGlasses || 0;
        
        div.innerHTML = `
            <style>
                .water-grid { display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
                .glass { width: 40px; height: 50px; border: 2px solid var(--accent); border-radius: 4px 4px 12px 12px; display: flex; align-items: flex-end; padding: 2px; cursor: pointer; transition: 0.2s; }
                .glass.filled .water-level { height: 100%; background: var(--accent); width: 100%; border-radius: 0 0 8px 8px; transition: 0.3s; }
                .glass .water-level { height: 0%; width: 100%; background: var(--accent); border-radius: 0 0 8px 8px; transition: 0.3s; }
                .meal-form { display: grid; grid-template-columns: 100px 1fr auto; gap: 12px; margin-bottom: 24px; }
                .meal-item { padding: 16px; background: var(--bg-dark); border-radius: 12px; border: 1px solid var(--border); margin-bottom: 12px; }
            </style>
            
            <div class="grid-2">
                <div class="card delay-1 animate-slide-up">
                    <div class="card-title">Daily Water Intake</div>
                    <p class="text-secondary">Goal: 8 glasses</p>
                    <div class="water-grid" id="water-grid">
                        ${[1,2,3,4,5,6,7,8].map(i => `
                            <div class="glass ${i <= waterGlasses ? 'filled' : ''}" data-index="${i}">
                                <div class="water-level"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="card delay-2 animate-slide-up">
                    <div class="card-title">Log Meal</div>
                    <form id="meal-form" class="meal-form">
                        <select id="meal-type">
                            <option value="Breakfast">Breakfast</option>
                            <option value="Lunch">Lunch</option>
                            <option value="Dinner">Dinner</option>
                            <option value="Snack">Snack</option>
                        </select>
                        <input type="text" id="meal-desc" placeholder="What did you eat?" required>
                        <button type="submit" class="btn btn-primary">+</button>
                    </form>
                    <div id="meal-list">
                        ${state.diet.meals.length === 0 ? '<div class="empty-state">No meals logged today.</div>' : ''}
                        ${state.diet.meals.map(m => `
                            <div class="meal-item">
                                <span class="text-warning" style="font-size: 12px; font-weight: bold;">${m.type}</span><br>
                                ${m.desc}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        return div;
    },
    init: function(el) {
        // Water Logic
        const glasses = el.querySelectorAll('.glass');
        glasses.forEach(glass => {
            glass.addEventListener('click', () => {
                const state = window.App.Store.getState();
                let current = state.diet.waterGlasses || 0;
                const index = parseInt(glass.getAttribute('data-index'));
                
                if (current === index) {
                    state.diet.waterGlasses = index - 1; // toggle off
                } else {
                    state.diet.waterGlasses = index;
                }
                
                window.App.Store.update('diet', state.diet);
                
                if(state.diet.waterGlasses === 8 && current < 8) {
                    window.App.Store.dispatch('ACTIVITY_LOGGED', {
                        message: 'Completed daily water goal!',
                        icon: 'fa-droplet',
                        color: 'var(--accent)'
                    });
                }
                document.querySelector('.nav-link[data-module="diet"]').click();
            });
        });

        // Meal Logic
        el.querySelector('#meal-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const type = el.querySelector('#meal-type').value;
            const desc = el.querySelector('#meal-desc').value;
            const state = window.App.Store.getState();
            
            state.diet.meals.unshift({ type, desc });
            window.App.Store.update('diet', state.diet);
            
            window.App.Store.dispatch('ACTIVITY_LOGGED', {
                message: 'Logged ' + type,
                icon: 'fa-utensils',
                color: 'var(--warning)'
            });
            
            document.querySelector('.nav-link[data-module="diet"]').click();
        });
    }
};
