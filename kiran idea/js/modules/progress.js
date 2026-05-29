window.App.Modules.progress = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'progress-module animate-fade-in';
        
        div.innerHTML = `
            <style>
                .chart-container { position: relative; height: 300px; width: 100%; margin-bottom: 24px; }
            </style>
            <div class="card delay-1 animate-slide-up" style="margin-bottom: 24px;">
                <div class="card-title">Habit Streaks</div>
                <div class="chart-container">
                    <canvas id="habitChart"></canvas>
                </div>
            </div>
            
            <div class="grid-2 delay-2 animate-slide-up">
                <div class="card">
                    <div class="card-title">Fitness Log</div>
                    ${state.fitness.length === 0 ? '<p class="text-secondary">No fitness data.</p>' : ''}
                    ${state.fitness.slice(0,5).map(f => `<div style="margin-bottom:8px; display:flex; justify-content:space-between;"><span>${f.name}</span> <span class="text-accent">${f.duration}m</span></div>`).join('')}
                </div>
                <div class="card">
                    <div class="card-title">Focus Time</div>
                    <h2 style="font-size: 32px; color: var(--success);">${state.focusState.totalMinutes}m</h2>
                    <p class="text-secondary">Across ${state.focusState.sessionsCompleted} sessions</p>
                </div>
            </div>
        `;
        return div;
    },
    init: function(el) {
        // Render Chart.js
        const state = window.App.Store.getState();
        const ctx = el.querySelector('#habitChart');
        if(!ctx) return;
        
        const labels = state.habits.map(h => h.name);
        const data = state.habits.map(h => h.streak);
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Current Streak (Days)',
                    data: data,
                    backgroundColor: 'rgba(59, 130, 246, 0.5)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1, color: '#94a3b8' },
                        grid: { color: 'rgba(255,255,255,0.05)' }
                    },
                    x: {
                        ticks: { color: '#94a3b8' },
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { labels: { color: '#f0f2f5' } }
                }
            }
        });
    }
};
