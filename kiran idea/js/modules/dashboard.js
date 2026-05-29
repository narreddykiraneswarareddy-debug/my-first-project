window.App.Modules.dashboard = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'dashboard-module module-fade-in';
        
        const focusMins = state.focusState.totalMinutes;
        const activePlants = state.plants.length;
        const activeTasks = state.timetable.filter(t => t.status !== 'completed').length;
        const completedHabits = state.habits.filter(h => h.completedToday).length;

        const quotes = [
            "The secret of getting ahead is getting started.",
            "What you do today can improve all your tomorrows.",
            "Don't watch the clock; do what it does. Keep going.",
            "You don't have to be great to start, but you have to start to be great."
        ];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

        div.innerHTML = `
            <style>
                .dashboard-module .list-wrapper { display: flex; flex-direction: column; gap: 12px; }
                .dashboard-module .list-item { 
                    display: flex; justify-content: space-between; align-items: center; 
                    padding: 12px; background: var(--bg-dark); border-radius: 8px; border: 1px solid var(--border);
                }
                .dashboard-module .list-item.completed { opacity: 0.5; text-decoration: line-through; }
                .streak-badge { background: rgba(245, 158, 11, 0.1); color: var(--warning); padding: 4px 8px; border-radius: 12px; font-size: 12px; font-weight: bold; display: flex; align-items: center; gap: 4px; }
                .welcome-banner { background: linear-gradient(135deg, var(--bg-panel) 0%, rgba(59, 130, 246, 0.1) 100%); margin-bottom: 30px; display: flex; align-items: center; justify-content: space-between; }
                .activity-feed { display: flex; flex-direction: column; gap: 12px; }
                .activity-item { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 8px; background: var(--bg-dark); border: 1px solid var(--border); }
            </style>
            
            <div class="card welcome-banner delay-1 animate-slide-up">
                <div>
                    <h2 style="font-size: 28px; margin-bottom: 8px;">Welcome back!</h2>
                    <p class="text-secondary" style="font-style: italic;">"${randomQuote}"</p>
                </div>
                <div style="font-size: 48px; opacity: 0.2;">✨</div>
            </div>

            <div class="grid-4 delay-2 animate-slide-up" style="margin-bottom: 30px;">
                <div class="card">
                    <div class="card-title"><i class="fa-solid fa-list-check text-accent"></i> Active Tasks</div>
                    <h2 style="font-size: 32px; font-weight: 700;">${activeTasks}</h2>
                </div>
                <div class="card">
                    <div class="card-title"><i class="fa-solid fa-stopwatch text-success"></i> Focus Time</div>
                    <h2 style="font-size: 32px; font-weight: 700;">${focusMins} <span style="font-size: 16px; color: var(--text-secondary)">Mins</span></h2>
                </div>
                <div class="card">
                    <div class="card-title"><i class="fa-solid fa-chart-line text-warning"></i> Habits Today</div>
                    <h2 style="font-size: 32px; font-weight: 700;">${completedHabits} <span style="font-size: 16px; color: var(--text-secondary)">/ ${state.habits.length}</span></h2>
                </div>
                <div class="card">
                    <div class="card-title"><i class="fa-solid fa-seedling text-danger"></i> Active Plants</div>
                    <h2 style="font-size: 32px; font-weight: 700;">${activePlants}</h2>
                </div>
            </div>
            
            <div class="grid-2 delay-3 animate-slide-up" style="margin-bottom: 30px;">
                <div class="card">
                    <div class="card-title">Today's Timetable</div>
                    <div class="list-wrapper">
                        ${state.timetable.length === 0 ? '<p class="text-secondary" style="text-align: center; padding: 20px;">No tasks assigned today.</p>' : ''}
                        ${state.timetable.map(t => `
                            <div class="list-item ${t.status === 'completed' ? 'completed' : ''}">
                                <span><b>${t.time}</b> - ${t.topic}</span>
                                <div>
                                    ${t.status === 'completed' ? '<i class="text-success fa-solid fa-check-circle"></i>' : '<i class="text-warning fa-solid fa-clock"></i>'}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="card">
                    <div class="card-title">Habit Streaks</div>
                    <div class="list-wrapper">
                        ${state.habits.map(h => `
                            <div class="list-item">
                                <span>${h.name}</span>
                                <span class="streak-badge"><i class="fa-solid fa-fire text-warning"></i> ${h.streak}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="card delay-4 animate-slide-up" style="margin-bottom: 30px;">
                <div class="card-title"><i class="fa-solid fa-bolt text-warning"></i> Recent Activity</div>
                <div class="activity-feed">
                    ${(!state.activityFeed || state.activityFeed.length === 0) ? '<p class="text-secondary" style="text-align:center; padding: 20px;">No activity logged yet.</p>' : ''}
                    ${(state.activityFeed || []).slice(0, 5).map(act => `
                        <div class="activity-item">
                            <i class="fa-solid ${act.icon}" style="color: ${act.color}; width: 24px; text-align: center;"></i>
                            <div style="flex:1;">${act.message}</div>
                            <div class="text-secondary" style="font-size: 12px;">${act.time}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        return div;
    }
};
