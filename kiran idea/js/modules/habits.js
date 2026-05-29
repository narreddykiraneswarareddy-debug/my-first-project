window.App.Modules.habits = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'habits-module';
        
        div.innerHTML = `
            <style>
                .habit-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
                .habit-card { background: var(--bg-panel); border: 1px solid var(--border); border-radius: 16px; padding: 20px; position: relative; overflow: hidden; transition: 0.3s; }
                .habit-card:hover { border-color: var(--text-secondary); }
                .habit-card.completed { border-color: var(--success); }
                .habit-card.completed::before {
                    content: ''; position: absolute; top:0; left:0; right:0; height: 4px; background: var(--success);
                }
                .habit-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
                .habit-title { font-size: 18px; font-weight: 600; margin-bottom: 4px; }
                .habit-type { font-size: 12px; color: var(--text-secondary); background: var(--bg-dark); padding: 2px 8px; border-radius: 12px;}
                .habit-streak { font-size: 24px; font-weight: 700; color: var(--warning); display: flex; align-items: center; gap: 8px;}
                
                .habit-actions { display: flex; gap: 12px; }
                .btn-habit { flex: 1; padding: 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-dark); color: var(--text-primary); cursor: pointer; transition: 0.2s; font-weight: 600; }
                .btn-habit:hover { background: var(--bg-panel-hover); }
                .btn-habit.active { background: rgba(16, 185, 129, 0.1); border-color: var(--success); color: var(--success); }
                
                .add-habit-card { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; border: 2px dashed var(--border); background: transparent; cursor: pointer; min-height: 160px; color: var(--text-secondary); }
                .add-habit-card:hover { border-color: var(--accent); color: var(--accent); }
            </style>
            
            <div class="habit-grid" id="habit-grid">
                <!-- Habits Rendered Here -->
            </div>
            
            <!-- Hidden Modal form for adding Habit -->
            <div id="add-habit-modal" style="display: none; margin-top: 30px; background: var(--bg-panel); padding: 24px; border-radius: 16px; border: 1px solid var(--border);">
               <div class="card-title">Create New Habit</div>
               <div style="display: flex; gap: 12px; margin-bottom: 16px;">
                   <input type="text" id="new-habit-name" placeholder="e.g. Morning Jog" required>
                   <select id="new-habit-type">
                       <option value="Personal">Personal</option>
                       <option value="Study">Study</option>
                       <option value="Plant">Plant</option>
                       <option value="Reading">Reading</option>
                   </select>
               </div>
               <div style="display: flex; gap: 12px;">
                   <button class="btn btn-primary" id="btn-save-habit">Save</button>
                   <button class="btn" id="btn-cancel-habit">Cancel</button>
               </div>
            </div>
        `;

        this.renderHabits(state.habits, div.querySelector('#habit-grid'));
        return div;
    },

    renderHabits: function(habits, container) {
        let html = habits.map(h => `
            <div class="habit-card ${h.completedToday ? 'completed' : ''}" data-id="${h.id}">
                <div class="habit-header">
                    <div>
                        <div class="habit-title">${h.name}</div>
                        <span class="habit-type">${h.type}</span>
                    </div>
                    <div>
                        <button class="btn-icon delete" style="font-size: 14px;" onclick="window.App.Modules.habits.deleteHabit('${h.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
                <div class="habit-streak">
                     <i class="fa-solid fa-fire"></i> ${h.streak} <span style="font-size: 14px; font-weight: normal; color: var(--text-secondary);">Days</span>
                </div>
                <div style="margin-top: 20px;">
                    <button class="btn-habit ${h.completedToday ? 'active' : ''}" onclick="window.App.Modules.habits.toggleHabit('${h.id}')">
                        ${h.completedToday ? '<i class="fa-solid fa-check"></i> Completed' : 'Mark Complete'}
                    </button>
                </div>
            </div>
        `).join('');
        
        html += `
            <div class="habit-card add-habit-card" id="btn-add-habit">
                <i class="fa-solid fa-plus" style="font-size: 24px;"></i>
                <span>Add Habit</span>
            </div>
        `;
        
        container.innerHTML = html;
        
        // Bind Add button
        const btnAdd = container.querySelector('#btn-add-habit');
        btnAdd.addEventListener('click', () => {
             document.getElementById('add-habit-modal').style.display = 'block';
        });
    },

    init: function(el) {
        const modal = el.querySelector('#add-habit-modal');
        const btnSave = el.querySelector('#btn-save-habit');
        const btnCancel = el.querySelector('#btn-cancel-habit');
        const inputName = el.querySelector('#new-habit-name');
        const inputType = el.querySelector('#new-habit-type');
        
        btnSave.addEventListener('click', () => {
             const name = inputName.value.trim();
             const type = inputType.value;
             if(!name) return;
             
             const state = window.App.Store.getState();
             state.habits.push({
                 id: 'h_' + Date.now(),
                 name,
                 type,
                 streak: 0,
                 completedToday: false,
                 lastCompleted: null
             });
             window.App.Store.update('habits', state.habits);
             
             inputName.value = '';
             modal.style.display = 'none';
             this.renderHabits(state.habits, el.querySelector('#habit-grid'));
             window.App.notify('Habit created', 'success');
        });
        
        btnCancel.addEventListener('click', () => {
             modal.style.display = 'none';
             inputName.value = '';
        });
    },

    toggleHabit: function(id) {
        const state = window.App.Store.getState();
        const habit = state.habits.find(h => h.id === id);
        
        if(habit) {
            if(!habit.completedToday) {
                habit.completedToday = true;
                habit.streak += 1;
                habit.lastCompleted = window.App.getTodayStr();
                window.App.notify(`Awesome! You completed ${habit.name}.`, 'success');
            } else {
                habit.completedToday = false;
                habit.streak = Math.max(0, habit.streak - 1);
                // Last completed technically should roll back, but for simplicity we keep it.
            }
            window.App.Store.update('habits', state.habits);
            const container = document.querySelector('.habits-module #habit-grid');
            if(container) this.renderHabits(state.habits, container);
        }
    },

    deleteHabit: function(id) {
        const state = window.App.Store.getState();
        window.App.Store.update('habits', state.habits.filter(h => h.id !== id));
        const container = document.querySelector('.habits-module #habit-grid');
        if(container) this.renderHabits(window.App.Store.getState().habits, container);
    }
};
