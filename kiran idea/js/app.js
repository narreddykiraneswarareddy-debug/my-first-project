window.App = window.App || {};

window.App.Modules = {};

document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const container = document.getElementById('module-container');
    const title = document.getElementById('module-title');

    function loadModule(moduleId) {
        // Update Active Link
        navLinks.forEach(link => {
            if(link.dataset.module === moduleId) link.classList.add('active');
            else link.classList.remove('active');
        });

        // Update Title
        const selectedLink = [...navLinks].find(l => l.dataset.module === moduleId);
        if(selectedLink) {
             title.textContent = selectedLink.textContent.trim();
        }

        // Check if module exists
        if(window.App.Modules[moduleId]) {
             // Fade out animation
             container.style.opacity = 0;
             setTimeout(() => {
                 container.innerHTML = '';
                 const moduleElement = window.App.Modules[moduleId].render();
                 container.appendChild(moduleElement);
                 
                 // If the module has an init function, run it after DOM is attached
                 if(window.App.Modules[moduleId].init) {
                     window.App.Modules[moduleId].init(moduleElement);
                 }
                 
                 // Fade in
                 container.style.opacity = 1;
             }, 150);
        } else {
             container.innerHTML = `<div class="empty-state"><h3>Module not found</h3><p>The ${moduleId} module is currently under construction.</p></div>`;
             container.style.opacity = 1;
        }
    }

    // Attach click listeners to nav
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const moduleId = link.dataset.module;
            loadModule(moduleId);
        });
    });

    // Initial Load
    setTimeout(() => loadModule('dashboard'), 100);
});
