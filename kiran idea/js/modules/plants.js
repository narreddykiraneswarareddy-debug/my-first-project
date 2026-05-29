window.App.Modules.plants = {
    render: function() {
        const state = window.App.Store.getState();
        const div = document.createElement('div');
        div.className = 'plants-module';
        
        div.innerHTML = `
            <style>
                .plant-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
                .plant-card { text-align: center; position: relative; overflow: hidden; }
                
                .plant-visual { height: 120px; font-size: 80px; display: flex; align-items: center; justify-content: center; margin: 20px 0; transition: transform 0.3s; }
                .plant-card:hover .plant-visual { transform: scale(1.1); }
                
                .plant-name { font-size: 20px; font-weight: 600; margin-bottom: 4px;}
                .plant-stage { color: var(--text-secondary); font-size: 14px; margin-bottom: 20px;}
                
                .progress-container { width: 100%; height: 8px; background: var(--bg-dark); border-radius: 4px; margin-bottom: 20px; overflow: hidden; position: relative;}
                .water-progress { height: 100%; background: var(--accent); transition: width 0.5s;}
                .water-progress.danger { background: var(--danger); }
                .water-progress.warning { background: var(--warning); }
                
                .water-label { font-size: 12px; color: var(--text-secondary); text-align: left; margin-bottom: 8px; display:flex; justify-content:space-between; }
            </style>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
               <p class="text-secondary">Plants grow over time and require watering to survive.</p>
               <button class="btn btn-primary" id="btn-add-plant"><i class="fa-solid fa-seedling"></i> Plant a Seed</button>
            </div>
            
            <div class="plant-grid" id="plant-grid">
               <!-- Plants Render -->
            </div>
        `;

        this.renderPlants(state.plants, div.querySelector('#plant-grid'));
        return div;
    },

    getPlantStageStatus: function(plantedDate) {
        // Simplified growth algorithm based on days passed
        const d1 = new Date(plantedDate);
        const d2 = new Date(window.App.getTodayStr());
        const diffTime = Math.abs(d2 - d1);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays < 3) return { stage: 'Seed', icon: '🌰' };
        if (diffDays < 10) return { stage: 'Sprout', icon: '🌱' };
        if (diffDays < 20) return { stage: 'Plant', icon: '🌿' };
        return { stage: 'Tree / Fruit', icon: '🌳' };
    },

    renderPlants: function(plants, container) {
        if(plants.length === 0) {
            container.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No plants yet. Plant a seed to start!</div>`;
            return;
        }

        container.innerHTML = plants.map((p, idx) => {
            const growth = this.getPlantStageStatus(p.plantedDate);
            const wLvl = p.waterLevel;
            let wgClass = 'danger';
            if (wLvl > 20) wgClass = 'warning';
            if (wLvl > 60) wgClass = '';

            return `
            <div class="card plant-card animate-slide-up" style="animation-delay: ${idx * 0.1}s;">
                <button class="btn-icon delete" style="position:absolute; top: 10px; right: 10px;" onclick="window.App.Modules.plants.deletePlant('${p.id}')">
                    <i class="fa-solid fa-times"></i>
                </button>
                <div class="plant-name">${p.name}</div>
                <div class="plant-stage">Stage: ${growth.stage}</div>
                
                <div class="plant-visual">
                    ${growth.icon}
                </div>
                
                <div class="water-label">
                    <span>Water Level</span>
                    <span>${wLvl}%</span>
                </div>
                <div class="progress-container">
                    <div class="water-progress ${wgClass}" style="width: ${wLvl}%"></div>
                </div>
                
                <button class="btn" style="width:100%" onclick="window.App.Modules.plants.waterPlant('${p.id}')">
                   <i class="fa-solid fa-droplet" style="color:#3b82f6;"></i> Water Plant
                </button>
            </div>
        `}).join('');
    },

    init: function(el) {
        const btnAdd = el.querySelector('#btn-add-plant');
        btnAdd.addEventListener('click', () => {
             const name = prompt("Enter a name for your new plant:");
             if(!name) return;
             
             const state = window.App.Store.getState();
             state.plants.push({
                 id: 'p_' + Date.now(),
                 name,
                 plantedDate: window.App.getTodayStr(),
                 waterLevel: 50 // starts halfway
             });
             window.App.Store.update('plants', state.plants);
             this.renderPlants(state.plants, el.querySelector('#plant-grid'));
             window.App.notify('Seed planted successfully!', 'success');
        });
    },

    waterPlant: function(id) {
        const state = window.App.Store.getState();
        const plant = state.plants.find(p => p.id === id);
        if(plant) {
            plant.waterLevel = Math.min(100, plant.waterLevel + 40);
            window.App.Store.update('plants', state.plants);
            
            // Re-render local scope
            const container = document.querySelector('.plants-module #plant-grid');
            if(container) this.renderPlants(state.plants, container);
            
            // Dispatch to sync with habits seamlessly
            window.App.Store.dispatch('PLANT_WATERED', { id });
        }
    },

    deletePlant: function(id) {
         if(!confirm("Are you sure you want to pull this plant out?")) return;
         const state = window.App.Store.getState();
         window.App.Store.update('plants', state.plants.filter(p => p.id !== id));
         const container = document.querySelector('.plants-module #plant-grid');
         if(container) this.renderPlants(window.App.Store.getState().plants, container);
    }
};
