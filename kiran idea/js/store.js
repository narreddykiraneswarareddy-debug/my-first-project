window.App = window.App || {};

window.App.Store = (function() {
    const defaultState = {
        timetable: [], 
        habits: [
             {id: 'h1', name: 'Study', type: 'Study', streak: 0, completedToday: false, lastCompleted: null},
             {id: 'h2', name: 'Water Plant', type: 'Plant', streak: 0, completedToday: false, lastCompleted: null},
             {id: 'h3', name: 'Read 10 Pages', type: 'Reading', streak: 0, completedToday: false, lastCompleted: null}
        ], 
        plants: [], 
        reading: [], 
        focusState: {
             totalMinutes: 0,
             sessionsCompleted: 0
        },
        readingStats: {
             timeSpentSeconds: 0,
             pagesReadToday: 0
        },
        fitness: [],
        diet: { waterGlasses: 0, meals: [] },
        mindset: { dailyMood: null, affirmations: [] },
        journal: [],
        activityFeed: []
    };

    let state = JSON.parse(localStorage.getItem('lifeDashState')) || defaultState;
    if(!state.fitness) state.fitness = [];
    if(!state.diet) state.diet = { waterGlasses: 0, meals: [] };
    if(!state.mindset) state.mindset = { dailyMood: null, affirmations: [] };
    if(!state.journal) state.journal = [];
    if(!state.activityFeed) state.activityFeed = [];
    const listeners = [];

    function getTodayStr() {
         return new Date().toISOString().split('T')[0];
    }

    function getYesterdayStr() {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return d.toISOString().split('T')[0];
    }

    function initDailyReset() {
        const lastLogin = localStorage.getItem('lifeDashLastLogin');
        const todayStr = getTodayStr();
        if(lastLogin !== todayStr) {
             const yesterdayStr = getYesterdayStr();
             state.habits.forEach(h => {
                 if (!h.completedToday && h.streak > 0 && h.lastCompleted !== yesterdayStr && h.lastCompleted !== todayStr) {
                       h.streak = 0; 
                 }
                 if(h.completedToday && h.lastCompleted !== todayStr) {
                    h.completedToday = false;
                 }
             });
             
             if (state.readingStats) {
                 state.readingStats.pagesReadToday = 0;
             }
             if (state.diet) {
                 state.diet.waterGlasses = 0;
                 state.diet.meals = [];
             }
             if (state.mindset) {
                 state.mindset.dailyMood = null;
             }
             
             state.plants.forEach(p => {
                 if (p.waterLevel > 0) p.waterLevel -= 30; 
                 if (p.waterLevel < 0) p.waterLevel = 0;
             });
             
             localStorage.setItem('lifeDashLastLogin', todayStr);
             saveState();
        }
    }

    initDailyReset();

    function saveState() {
        localStorage.setItem('lifeDashState', JSON.stringify(state));
        listeners.forEach(listener => listener(state));
    }

    const DB_NAME = 'LifeDashStorage';
    const DB_VERSION = 1;
    const STORE_NAME = 'pdfBlobs';

    function initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME);
                }
            };
        });
    }

    const DB = {
        savePDF: async (id, fileOrBlob) => {
            const db = await initDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(STORE_NAME, 'readwrite');
                const store = transaction.objectStore(STORE_NAME);
                const req = store.put(fileOrBlob, id);
                req.onsuccess = () => resolve();
                req.onerror = () => reject(req.error);
            });
        },
        getPDF: async (id) => {
            const db = await initDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(STORE_NAME, 'readonly');
                const store = transaction.objectStore(STORE_NAME);
                const req = store.get(id);
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        },
        deletePDF: async (id) => {
            const db = await initDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(STORE_NAME, 'readwrite');
                const store = transaction.objectStore(STORE_NAME);
                const req = store.delete(id);
                req.onsuccess = () => resolve();
                req.onerror = () => reject(req.error);
            });
        }
    };

    return {
        getState: () => state,
        DB,
        subscribe: (listener) => { 
             listeners.push(listener);
             listener(state);
        },
        update: (moduleName, newData) => {
             state[moduleName] = newData;
             saveState();
        },
        dispatch: (event, payload) => {
             if(event === 'FOCUS_COMPLETED') {
                 state.focusState.totalMinutes += payload.minutes;
                 state.focusState.sessionsCompleted += 1;
                 
                 const studyHabit = state.habits.find(h => h.type === 'Study');
                 if(studyHabit && !studyHabit.completedToday) {
                     studyHabit.completedToday = true;
                     studyHabit.streak += 1;
                     studyHabit.lastCompleted = getTodayStr();
                     window.App.notify('Focus completed! Study habit auto-updated.', 'success');
                 } else {
                     window.App.notify('Focus session complete!', 'success');
                 }

                 const activeTimetableTask = state.timetable.find(t => !t.status);
                 if (activeTimetableTask) {
                      activeTimetableTask.status = 'completed';
                      window.App.notify(`Task "${activeTimetableTask.topic}" marked complete.`, 'info');
                 }
             }

             if(event === 'PLANT_WATERED') {
                 const waterHabit = state.habits.find(h => h.type === 'Plant');
                 if(waterHabit && !waterHabit.completedToday) {
                     waterHabit.completedToday = true;
                     waterHabit.streak += 1;
                     waterHabit.lastCompleted = getTodayStr();
                     window.App.notify('Plant watered! Habit auto-updated.', 'success');
                 }
             }

             if(event === 'READING_PROGRESS') {
                 if(!state.readingStats) state.readingStats = { timeSpentSeconds: 0, pagesReadToday: 0 };
                 state.readingStats.pagesReadToday += payload.pages;

                 const readHabit = state.habits.find(h => h.type === 'Reading');
                 if(readHabit && !readHabit.completedToday) {
                     readHabit.completedToday = true;
                     readHabit.streak += 1;
                     readHabit.lastCompleted = getTodayStr();
                     window.App.notify('Reading progress made! Habit auto-updated.', 'success');
                 }
             }

             if(event === 'READING_TIME_ADDED') {
                 if(!state.readingStats) state.readingStats = { timeSpentSeconds: 0, pagesReadToday: 0 };
                 state.readingStats.timeSpentSeconds += payload.seconds;
             }

             if(event === 'ACTIVITY_LOGGED') {
                 if(!state.activityFeed) state.activityFeed = [];
                 state.activityFeed.unshift({
                     id: 'act_' + Date.now(),
                     message: payload.message,
                     icon: payload.icon || 'fa-bolt',
                     color: payload.color || 'var(--text-secondary)',
                     time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                 });
                 // Keep only the 10 most recent activities
                 if(state.activityFeed.length > 10) {
                     state.activityFeed.pop();
                 }
             }
             saveState();
        }
    };
})();

window.App.notify = function(message, type='info') {
    const container = document.getElementById('notifications-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'fa-check-circle' : (type === 'warning' ? 'fa-triangle-exclamation' : 'fa-info-circle');
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    requestAnimationFrame(() => toast.classList.add('show'));
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

window.App.getTodayStr = function() {
    return new Date().toISOString().split('T')[0];
};
