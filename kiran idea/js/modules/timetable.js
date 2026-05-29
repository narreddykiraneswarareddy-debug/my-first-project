window.App.Modules.timetable = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'timetable-module';
        
        div.innerHTML = `
            <style>
                .task-form { display: grid; grid-template-columns: 100px 1fr auto; gap: 12px; margin-bottom: 24px; align-items: center; }
                .task-list { display: flex; flex-direction: column; gap: 12px; }
                .task-item { display: grid; grid-template-columns: 100px 1fr auto auto; gap: 16px; align-items: center; padding: 16px; background: var(--bg-panel); border: 1px solid var(--border); border-radius: 12px; transition: all 0.2s; }
                .task-item:hover { border-color: var(--text-secondary); }
                .task-item.completed { opacity: 0.6; }
                .task-item.completed .task-topic { text-decoration: line-through; }
                .task-time { font-weight: 600; color: var(--accent); }
                .task-topic { font-size: 16px; }
                .btn-icon { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 8px; border-radius: 50%; transition: all 0.2s; }
                .btn-icon:hover { background: var(--bg-panel-hover); color: var(--text-primary); }
                .btn-icon.delete:hover { color: var(--danger); }
                .btn-icon.check:hover { color: var(--success); }
                .task-item.completed .btn-icon.check { color: var(--success); }
            </style>
            
            <div class="card delay-1 animate-slide-up" style="margin-bottom: 24px;">
                <div class="card-title">Add New Task</div>
                <form id="add-task-form" class="task-form">
                    <input type="time" id="task-time" required>
                    <input type="text" id="task-topic" placeholder="What are you focusing on?" required>
                    <button type="submit" class="btn btn-primary">Add Task</button>
                </form>
            </div>

            <div class="card delay-2 animate-slide-up">
                <div class="card-title" style="justify-content: space-between;">
                    <span>Today's Schedule</span>
                    <span id="timetable-progress-text" class="text-accent" style="font-size: 14px;">0%</span>
                </div>
                <div style="height: 6px; background: var(--border); border-radius: 3px; margin-bottom: 20px; overflow: hidden;">
                    <div id="timetable-progress-fill" style="height: 100%; width: 0%; background: var(--accent); transition: width 0.3s ease;"></div>
                </div>
                <div class="task-list" id="task-list">
                    <!-- Tasks injected here -->
                </div>
            </div>
        `;

        this.renderTasks(state, div.querySelector('#task-list'));
        return div;
    },

    renderTasks: function(state, container) {
        if (state.timetable.length === 0) {
            container.innerHTML = `<div class="empty-state">No tasks scheduled for today. Add one above!</div>`;
            const pt = document.getElementById('timetable-progress-text');
            const pf = document.getElementById('timetable-progress-fill');
            if(pt) pt.textContent = '0%';
            if(pf) pf.style.width = '0%';
            return;
        }

        const completedCount = state.timetable.filter(t => t.status === 'completed').length;
        const pct = Math.round((completedCount / state.timetable.length) * 100);
        
        const pt = document.getElementById('timetable-progress-text');
        const pf = document.getElementById('timetable-progress-fill');
        if(pt) pt.textContent = pct + '%';
        if(pf) pf.style.width = pct + '%';

        // Sort by time
        const sortedTasks = [...state.timetable].sort((a, b) => a.time.localeCompare(b.time));

        container.innerHTML = sortedTasks.map((t, idx) => `
            <div class="task-item animate-fade-in ${t.status === 'completed' ? 'completed' : ''}" style="animation-delay: ${idx * 0.05}s;" data-id="${t.id}">
                <div class="task-time">${t.time}</div>
                <div class="task-topic">${t.topic}</div>
                <button class="btn-icon check" onclick="window.App.Modules.timetable.toggleTask('${t.id}')">
                    <i class="fa-solid ${t.status === 'completed' ? 'fa-circle-check' : 'fa-circle'}"></i>
                </button>
                <button class="btn-icon delete" onclick="window.App.Modules.timetable.deleteTask('${t.id}')">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `).join('');
    },

    init: function(el) {
        const form = el.querySelector('#add-task-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const time = el.querySelector('#task-time').value;
            const topic = el.querySelector('#task-topic').value;
            
            const state = window.App.Store.getState();
            state.timetable.push({
                id: 'task_' + Date.now(),
                time,
                topic,
                status: 'pending'
            });
            window.App.Store.update('timetable', state.timetable);
            
            form.reset();
            this.renderTasks(state, el.querySelector('#task-list'));
            window.App.notify('Task added successfully', 'success');
        });
    },

    toggleTask: function(id) {
        const state = window.App.Store.getState();
        const task = state.timetable.find(t => t.id === id);
        if (task) {
            task.status = task.status === 'completed' ? 'pending' : 'completed';
            window.App.Store.update('timetable', state.timetable);
            
            // Re-render
            const container = document.querySelector('.timetable-module #task-list');
            if(container) this.renderTasks(state, container);
        }
    },

    deleteTask: function(id) {
        const state = window.App.Store.getState();
        const newTimetable = state.timetable.filter(t => t.id !== id);
        window.App.Store.update('timetable', newTimetable);
        
        // Re-render
        const container = document.querySelector('.timetable-module #task-list');
        if(container) this.renderTasks(window.App.Store.getState(), container);
        window.App.notify('Task removed', 'info');
    }
};
