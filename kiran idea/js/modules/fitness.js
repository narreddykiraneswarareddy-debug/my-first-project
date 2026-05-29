window.App.Modules.fitness = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'fitness-module animate-fade-in';
        
        div.innerHTML = `
            <style>
                .workout-form { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; margin-bottom: 24px; }
                .workout-item { padding: 16px; background: var(--bg-dark); border-radius: 12px; border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
            </style>
            <div class="card delay-1 animate-slide-up" style="margin-bottom: 24px;">
                <div class="card-title">Log Workout</div>
                <form id="workout-form" class="workout-form">
                    <input type="text" id="workout-name" placeholder="E.g., 5km Run, Upper Body" required>
                    <input type="number" id="workout-duration" placeholder="Duration (mins)" required>
                    <button type="submit" class="btn btn-primary">Log Activity</button>
                </form>
            </div>
            
            <div class="card delay-2 animate-slide-up">
                <div class="card-title">Recent Workouts</div>
                <div id="workout-list">
                    ${state.fitness.length === 0 ? '<div class="empty-state">No workouts logged yet.</div>' : ''}
                    ${state.fitness.map(w => `
                        <div class="workout-item">
                            <div>
                                <b>${w.name}</b><br>
                                <span class="text-secondary" style="font-size: 12px;">${w.date}</span>
                            </div>
                            <div class="text-accent"><b>${w.duration}</b> mins</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        return div;
    },
    init: function(el) {
        el.querySelector('#workout-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = el.querySelector('#workout-name').value;
            const duration = el.querySelector('#workout-duration').value;
            const state = window.App.Store.getState();
            
            state.fitness.unshift({
                id: 'fit_' + Date.now(),
                name,
                duration: parseInt(duration),
                date: window.App.getTodayStr()
            });
            
            window.App.Store.update('fitness', state.fitness);
            window.App.Store.dispatch('ACTIVITY_LOGGED', {
                message: `Completed workout: ${name} for ${duration} mins`,
                icon: 'fa-dumbbell',
                color: 'var(--accent)'
            });
            window.App.notify('Workout logged!', 'success');
            
            // Reload module
            document.querySelector('.nav-link[data-module="fitness"]').click();
        });
    }
};
