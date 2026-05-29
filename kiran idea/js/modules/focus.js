window.App.Modules.focus = {
    timerInterval: null,   
    timeLeft: 25 * 60,
    isRunning: false,
    duration: 25,

    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'focus-module';
        
        div.innerHTML = `
            <style>
                .timer-container { text-align: center; padding: 60px 20px; background: var(--bg-panel); border-radius: 24px; border: 1px solid var(--border); margin-bottom: 24px; position: relative; overflow: hidden;}
                /* Add a subtle lofi-style animated background gradient */
                .timer-container::before {
                    content: ''; position: absolute; top:0; left:0; right:0; bottom:0;
                    background: linear-gradient(45deg, rgba(15,23,42,0.8), rgba(88,28,135,0.2), rgba(15,23,42,0.8));
                    background-size: 200% 200%;
                    animation: gradientBG 10s ease infinite;
                    z-index: 0;
                    opacity: 0.5;
                }
                @keyframes gradientBG { 0% {background-position: 0% 50%} 50% {background-position: 100% 50%} 100% {background-position: 0% 50%} }
                
                .timer-content { position: relative; z-index: 1; }
                .timer-display { font-size: 96px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -2px; margin: 20px 0; color: #fff;}
                .timer-controls { display: flex; gap: 16px; justify-content: center; }
                .btn-timer { font-size: 20px; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #fff; cursor: pointer; transition: all 0.2s;}
                .btn-timer:hover { background: rgba(255,255,255,0.2); transform: scale(1.05); }
                .btn-timer.play { background: var(--accent); border-color: var(--accent); }
                .btn-timer.play:hover { background: #2563eb; }
                
                .time-durations { display: flex; gap: 12px; justify-content: center; margin-bottom: 30px; }
                .duration-pill { padding: 6px 16px; border-radius: 20px; border: 1px solid var(--border); font-size: 14px; cursor: pointer; transition: 0.2s; background: var(--bg-dark); }
                .duration-pill.active { background: var(--text-primary); color: var(--bg-dark); font-weight: 600;}
                .duration-pill:hover:not(.active) { background: var(--bg-panel-hover); }

                .focus-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
            </style>
            
            <div class="timer-container">
                <div class="timer-content">
                    <div class="time-durations" id="duration-selector">
                        <div class="duration-pill ${this.duration === 25 ? 'active' : ''}" data-min="25">25 min</div>
                        <div class="duration-pill ${this.duration === 50 ? 'active' : ''}" data-min="50">50 min</div>
                        <div class="duration-pill ${this.duration === 15 ? 'active' : ''}" data-min="15">15 min (Break)</div>
                    </div>
                    
                    <div class="timer-display" id="timer-display">
                        ${this.formatTime(this.timeLeft)}
                    </div>
                    
                    <div class="timer-controls">
                        <button class="btn-timer play" id="btn-toggle"><i class="fa-solid ${this.isRunning ? 'fa-pause' : 'fa-play'}"></i></button>
                        <button class="btn-timer" id="btn-reset"><i class="fa-solid fa-rotate-right"></i></button>
                    </div>
                </div>
            </div>

            <div class="focus-stats">
                <div class="card" style="display: flex; align-items:center; gap: 16px;">
                    <div style="font-size: 32px; color: var(--warning);"><i class="fa-solid fa-fire"></i></div>
                    <div>
                        <div class="card-title" style="margin-bottom: 4px;">Sessions Completed</div>
                        <h2 id="stat-sessions">${state.focusState.sessionsCompleted}</h2>
                    </div>
                </div>
                <div class="card" style="display: flex; align-items:center; gap: 16px;">
                    <div style="font-size: 32px; color: var(--accent);"><i class="fa-solid fa-chart-pie"></i></div>
                    <div>
                        <div class="card-title" style="margin-bottom: 4px;">Total Focus Time</div>
                        <h2 id="stat-minutes">${state.focusState.totalMinutes} Mins</h2>
                    </div>
                </div>
            </div>
            
            <div class="card" style="margin-top: 24px;">
               <div class="card-title"><i class="fa-solid fa-music"></i> Lofi Background Music (Mock)</div>
               <p class="text-secondary">In a fully featured app, an embedded lofi player or iframe goes here.</p>
            </div>
        `;
        return div;
    },

    formatTime: function(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    },

    init: function(el) {
        const display = el.querySelector('#timer-display');
        const btnToggle = el.querySelector('#btn-toggle');
        const btnReset = el.querySelector('#btn-reset');
        const durationSelects = el.querySelectorAll('.duration-pill');

        const updateDisplay = () => {
            display.textContent = this.formatTime(this.timeLeft);
        };

        const stopTimer = () => {
             clearInterval(this.timerInterval);
             this.isRunning = false;
             btnToggle.innerHTML = '<i class="fa-solid fa-play"></i>';
        };

        const startTimer = () => {
             this.isRunning = true;
             btnToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
             
             this.timerInterval = setInterval(() => {
                 this.timeLeft--;
                 if(this.timeLeft <= 0) {
                     stopTimer();
                     this.timeLeft = this.duration * 60;
                     updateDisplay();
                     
                     // Dispatch event to Smart Connection Engine (Store)
                     window.App.Store.dispatch('FOCUS_COMPLETED', { minutes: this.duration });
                     
                     // Update local stat views immediately
                     const state = window.App.Store.getState();
                     el.querySelector('#stat-sessions').textContent = state.focusState.sessionsCompleted;
                     el.querySelector('#stat-minutes').textContent = state.focusState.totalMinutes + ' Mins';
                 }
                 updateDisplay();
             }, 1000);
        };

        btnToggle.addEventListener('click', () => {
            if(this.isRunning) stopTimer();
            else startTimer();
        });

        btnReset.addEventListener('click', () => {
            stopTimer();
            this.timeLeft = this.duration * 60;
            updateDisplay();
        });

        durationSelects.forEach(pill => {
            pill.addEventListener('click', (e) => {
                const mins = parseInt(e.target.dataset.min);
                this.duration = mins;
                stopTimer();
                this.timeLeft = mins * 60;
                updateDisplay();
                
                durationSelects.forEach(p => p.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    }
};
