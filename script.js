document.addEventListener('DOMContentLoaded', () => {
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    const defaultLinksData = [
        { title: 'More Stuff', url: 'https://works.nimd.me', icon: 'flower', type: 'lucide' },
        { title: 'YouTube', url: 'https://youtube.com', icon: 'monitor-play', type: 'lucide' },
        { title: 'GitHub', url: 'https://github.com', icon: 'code', type: 'lucide' },
        { title: 'Gmail', url: 'https://mail.google.com', icon: 'mail', type: 'lucide' }
    ];

    const defaultEnginesData = [
        { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' },
        { name: 'Kagi', url: 'https://kagi.com/search?q=%s' },
        { name: 'Google', url: 'https://www.google.com/search?q=%s' },
        { name: 'GitHub', url: 'https://github.com/search?q=%s' },
        { name: 'YouTube', url: 'https://www.youtube.com/results?search_query=%s' }
    ];

    const defaultName = "Explorer";
    const defaultTheme = "auto";
    const defaultAccent = "#f5a191";

    let userLinks = JSON.parse(localStorage.getItem('petals_links')) || defaultLinksData;
    let userEngines = JSON.parse(localStorage.getItem('petals_engines')) || defaultEnginesData;
    let userEngine = localStorage.getItem('petals_engine') || defaultEnginesData[0].url;
    let userName = localStorage.getItem('petals_username') || defaultName;
    let currentTheme = localStorage.getItem('petals_theme') || defaultTheme;
    let currentAccent = localStorage.getItem('petals_accent') || defaultAccent;

    const saveLinks = () => localStorage.setItem('petals_links', JSON.stringify(userLinks));
    const saveEngines = () => localStorage.setItem('petals_engines', JSON.stringify(userEngines));
    const saveEngine = () => localStorage.setItem('petals_engine', userEngine);
    const saveUserName = () => localStorage.setItem('petals_username', userName);
    const saveTheme = () => localStorage.setItem('petals_theme', currentTheme);
    const saveAccent = () => localStorage.setItem('petals_accent', currentAccent);

    const dateElement = document.getElementById('date-display');
    const clockElement = document.getElementById('clock');
    const greetingElement = document.getElementById('greeting');
    const linksContainer = document.getElementById('links-container');
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');

    const customDropdown = document.getElementById('engine-dropdown');
    const dropdownTrigger = document.getElementById('dropdown-trigger');
    const dropdownLabel = document.getElementById('dropdown-label');
    const dropdownMenu = document.getElementById('dropdown-menu');

    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');

    const themeSetting = document.getElementById('theme-setting');
    const accentSetting = document.getElementById('accent-color-setting');
    const accentHexDisplay = document.getElementById('accent-hex-display');
    const defaultEngineSetting = document.getElementById('default-engine-setting');
    const usernameSetting = document.getElementById('username-setting');

    const editLinksList = document.getElementById('edit-links-list');
    const editEnginesList = document.getElementById('edit-engines-list');
    const resetBtn = document.getElementById('reset-defaults');

    const exportBtn = document.getElementById('export-btn');
    const importBtn = document.getElementById('import-btn');
    const importFile = document.getElementById('import-file');

    const openAddLinkBtn = document.getElementById('open-add-link-btn');
    const addLinkModal = document.getElementById('add-link-modal');
    const closeAddLink = document.getElementById('close-add-link');
    const addLinkForm = document.getElementById('add-link-form');
    const linkTypeSelect = document.getElementById('new-link-type');
    const iconNameGroup = document.getElementById('icon-name-group');
    const linkIconInput = document.getElementById('new-link-icon');

    const openAddEngineBtn = document.getElementById('open-add-engine-btn');
    const addEngineModal = document.getElementById('add-engine-modal');
    const closeAddEngine = document.getElementById('close-add-engine');
    const addEngineForm = document.getElementById('add-engine-form');

    function applyAppearance() {
        let actualTheme = currentTheme;
        if (currentTheme === 'auto') {
            actualTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }

        document.documentElement.setAttribute('data-theme', actualTheme);
        themeSetting.value = currentTheme;
        document.documentElement.style.setProperty('--accent-color', currentAccent);

        const hexToRgb = hex => hex.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i, (m, r, g, b) => '#' + r + r + g + g + b + b)
        .substring(1).match(/.{2}/g).map(x => parseInt(x, 16)).join(', ');

        try {
            const rgb = hexToRgb(currentAccent);
            document.documentElement.style.setProperty('--accent-glow', `rgba(${rgb}, 0.15)`);
            document.documentElement.style.setProperty('--accent-strong-glow', `rgba(${rgb}, 0.4)`);
            document.documentElement.style.setProperty('--accent-selection', `rgba(${rgb}, 0.3)`);
        } catch(e) {} // Fallback gracefully if bad hex

        accentSetting.value = currentAccent;
        accentHexDisplay.textContent = currentAccent;
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (currentTheme === 'auto') applyAppearance();
    });

        // --- 2. clock n date ---
        function updateClockAndGreeting() {
            const now = new Date();
            if (dateElement) {
                const options = { weekday: 'long', month: 'long', day: 'numeric' };
                dateElement.textContent = now.toLocaleDateString('en-US', options);
            }
            const hours = now.getHours();
            const minutes = String(now.getMinutes()).padStart(2, '0');
            if (clockElement) clockElement.textContent = `${String(hours).padStart(2, '0')}:${minutes}`;
            if (greetingElement) {
                let timeOfDay = "evening";
                if (hours >= 5 && hours < 12) timeOfDay = "morning";
                else if (hours >= 12 && hours < 17) timeOfDay = "afternoon";
                greetingElement.innerHTML = `Welcome back, <span class="stylized theme-transition" id="display-name">${escapeHTML(userName)}</span>. It is a good ${timeOfDay}.`;
            }
        }
        updateClockAndGreeting();
        setInterval(updateClockAndGreeting, 1000);

        function renderApp() {
            applyAppearance();
            usernameSetting.value = userName;

            dropdownMenu.innerHTML = '';
            defaultEngineSetting.innerHTML = '';
            editEnginesList.innerHTML = '';

            if (!userEngines.find(e => e.url === userEngine) && userEngines.length > 0) {
                userEngine = userEngines[0].url;
                saveEngine();
            }

            userEngines.forEach((engine, index) => {
                const safeName = escapeHTML(engine.name);
                const dropItem = document.createElement('div');
                dropItem.className = 'dropdown-item theme-transition';
                dropItem.dataset.value = engine.url;
                dropItem.textContent = safeName;
                dropdownMenu.appendChild(dropItem);

                if (engine.url === userEngine) {
                    dropdownLabel.textContent = safeName;
                    searchInput.placeholder = `Search ${safeName}...`;
                }

                const option = document.createElement('option');
                option.value = engine.url;
                option.textContent = safeName;
                defaultEngineSetting.appendChild(option);

                const editEl = document.createElement('div');
                editEl.className = 'edit-link-item theme-transition';
                const upBtn = index > 0 ? `<button class="action-btn icon-only sm move-engine-up theme-transition" data-index="${index}"><i data-lucide="chevron-up" width="16" height="16"></i></button>` : `<div style="width: 26px;"></div>`;
                const downBtn = index < userEngines.length - 1 ? `<button class="action-btn icon-only sm move-engine-down theme-transition" data-index="${index}"><i data-lucide="chevron-down" width="16" height="16"></i></button>` : `<div style="width: 26px;"></div>`;
                const delBtn = userEngines.length > 1 ? `<button class="action-btn danger-sm delete-engine theme-transition" data-index="${index}" title="Remove Engine"><i data-lucide="trash-2" width="16" height="16"></i></button>` : `<div style="width: 44px;"></div>`;

                editEl.innerHTML = `
                <div class="edit-link-info"><i data-lucide="search" width="16" height="16"></i><span>${safeName}</span></div>
                <div class="edit-link-actions">${upBtn}${downBtn}${delBtn}</div>
                `;
                editEnginesList.appendChild(editEl);
            });
            defaultEngineSetting.value = userEngine;

            linksContainer.innerHTML = '';
            editLinksList.innerHTML = '';

            userLinks.forEach((link, index) => {
                const safeTitle = escapeHTML(link.title);
                const isFavicon = link.type === 'favicon';
                let iconHtml = '';

                if (isFavicon) {
                    try {
                        const domain = new URL(link.url).hostname;
                        iconHtml = `<img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" class="favicon-img" alt="icon" onerror="this.outerHTML='<i data-lucide=\\'globe\\'></i>'; lucide.createIcons();">`;
                    } catch(e) { iconHtml = `<i data-lucide="globe"></i>`; }
                } else {
                    iconHtml = `<i data-lucide="${escapeHTML(link.icon) || 'link'}"></i>`;
                }

                const linkEl = document.createElement('a');
                linkEl.href = link.url;
                linkEl.className = 'link-item theme-transition';
                linkEl.title = link.url;
                linkEl.innerHTML = `<span class="icon-wrap theme-transition">${iconHtml}</span><span class="text-wrap">${safeTitle}</span>`;
                linksContainer.appendChild(linkEl);

                const editEl = document.createElement('div');
                editEl.className = 'edit-link-item theme-transition';
                const upBtn = index > 0 ? `<button class="action-btn icon-only sm move-up theme-transition" data-index="${index}"><i data-lucide="chevron-up" width="16" height="16"></i></button>` : `<div style="width: 26px;"></div>`;
                const downBtn = index < userLinks.length - 1 ? `<button class="action-btn icon-only sm move-down theme-transition" data-index="${index}"><i data-lucide="chevron-down" width="16" height="16"></i></button>` : `<div style="width: 26px;"></div>`;
                editEl.innerHTML = `
                <div class="edit-link-info">${iconHtml}<span>${safeTitle}</span></div>
                <div class="edit-link-actions">${upBtn}${downBtn}<button class="action-btn danger-sm delete-link theme-transition" data-index="${index}" title="Remove Link"><i data-lucide="trash-2" width="16" height="16"></i> Remove</button></div>
                `;
                editLinksList.appendChild(editEl);
            });

            lucide.createIcons();
            attachListListeners();
        }

        function attachListListeners() {
            document.querySelectorAll('.move-up').forEach(btn => btn.addEventListener('click', (e) => { const i = parseInt(e.currentTarget.dataset.index); [userLinks[i - 1], userLinks[i]] = [userLinks[i], userLinks[i - 1]]; saveLinks(); renderApp(); }));
            document.querySelectorAll('.move-down').forEach(btn => btn.addEventListener('click', (e) => { const i = parseInt(e.currentTarget.dataset.index); [userLinks[i + 1], userLinks[i]] = [userLinks[i], userLinks[i + 1]]; saveLinks(); renderApp(); }));
            document.querySelectorAll('.delete-link').forEach(btn => btn.addEventListener('click', (e) => { userLinks.splice(parseInt(e.currentTarget.dataset.index), 1); saveLinks(); renderApp(); }));
            document.querySelectorAll('.move-engine-up').forEach(btn => btn.addEventListener('click', (e) => { const i = parseInt(e.currentTarget.dataset.index); [userEngines[i - 1], userEngines[i]] = [userEngines[i], userEngines[i - 1]]; saveEngines(); renderApp(); }));
            document.querySelectorAll('.move-engine-down').forEach(btn => btn.addEventListener('click', (e) => { const i = parseInt(e.currentTarget.dataset.index); [userEngines[i + 1], userEngines[i]] = [userEngines[i], userEngines[i + 1]]; saveEngines(); renderApp(); }));
            document.querySelectorAll('.delete-engine').forEach(btn => btn.addEventListener('click', (e) => { userEngines.splice(parseInt(e.currentTarget.dataset.index), 1); saveEngines(); renderApp(); }));
        }

        themeSetting.addEventListener('change', (e) => { currentTheme = e.target.value; saveTheme(); applyAppearance(); });
        accentSetting.addEventListener('input', (e) => { currentAccent = e.target.value; saveAccent(); applyAppearance(); });

        dropdownTrigger.addEventListener('click', (e) => { e.stopPropagation(); customDropdown.classList.toggle('open'); });
        dropdownTrigger.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); customDropdown.classList.toggle('open'); }});
        document.addEventListener('click', () => customDropdown.classList.remove('open'));
        dropdownMenu.addEventListener('click', (e) => {
            if(e.target.classList.contains('dropdown-item')) {
                userEngine = e.target.dataset.value; saveEngine(); renderApp();
                customDropdown.classList.remove('open'); searchInput.focus();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'SELECT') {
                e.preventDefault(); searchInput.focus();
            }
        });

        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                const url = userEngine.includes('%s') ? userEngine.replace('%s', encodeURIComponent(query)) : userEngine + encodeURIComponent(query);
                window.location.href = url;
            }
        });

        usernameSetting.addEventListener('input', (e) => { userName = e.target.value.trim() || defaultName; saveUserName(); updateClockAndGreeting(); });
        settingsBtn.addEventListener('click', () => settingsModal.classList.add('active'));
        closeSettings.addEventListener('click', () => settingsModal.classList.remove('active'));
        defaultEngineSetting.addEventListener('change', (e) => { userEngine = e.target.value; saveEngine(); renderApp(); });

        linkTypeSelect.addEventListener('change', (e) => {
            iconNameGroup.style.display = e.target.value === 'favicon' ? 'none' : 'block';
            if(e.target.value === 'favicon') linkIconInput.removeAttribute('required');
            else linkIconInput.setAttribute('required', 'true');
        });

            openAddLinkBtn.addEventListener('click', () => addLinkModal.classList.add('active'));
            closeAddLink.addEventListener('click', () => addLinkModal.classList.remove('active'));
            addLinkForm.addEventListener('submit', (e) => {
                e.preventDefault();
                userLinks.push({ title: document.getElementById('new-link-title').value, url: document.getElementById('new-link-url').value, type: document.getElementById('new-link-type').value, icon: document.getElementById('new-link-icon').value });
                saveLinks(); renderApp(); addLinkForm.reset();
                iconNameGroup.style.display = 'block'; linkIconInput.setAttribute('required', 'true');
                addLinkModal.classList.remove('active');
            });

            openAddEngineBtn.addEventListener('click', () => addEngineModal.classList.add('active'));
            closeAddEngine.addEventListener('click', () => addEngineModal.classList.remove('active'));
            addEngineForm.addEventListener('submit', (e) => {
                e.preventDefault();
                userEngines.push({ name: document.getElementById('new-engine-name').value, url: document.getElementById('new-engine-url').value });
                saveEngines(); renderApp(); addEngineForm.reset(); addEngineModal.classList.remove('active');
            });

            document.querySelectorAll('.modal-overlay').forEach(modal => {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        modal.classList.remove('active');
                        searchInput.focus();
                    }
                });
            });

            exportBtn.addEventListener('click', () => {
                const data = { links: userLinks, engines: userEngines, engine: userEngine, name: userName, theme: currentTheme, accent: currentAccent };
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `petals-tab-config-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
            });

            importBtn.addEventListener('click', () => importFile.click());
            importFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        if(data.links) { userLinks = data.links; saveLinks(); }
                        if(data.engines) { userEngines = data.engines; saveEngines(); }
                        if(data.engine) { userEngine = data.engine; saveEngine(); }
                        if(data.name) { userName = data.name; saveUserName(); }
                        if(data.theme) { currentTheme = data.theme; saveTheme(); }
                        if(data.accent) { currentAccent = data.accent; saveAccent(); }
                        renderApp(); updateClockAndGreeting();
                        alert('Config imported successfully!');
                    } catch (err) { alert('Error reading backup file. Make sure it is a valid JSON.'); }
                };
                reader.readAsText(file);
            });

            resetBtn.addEventListener('click', () => {
                if(confirm("WARNING: Are you sure you want to delete your custom layout and reset to defaults?")) {
                    userLinks = [...defaultLinksData]; userEngines = [...defaultEnginesData];
                    userEngine = defaultEnginesData[0].url; userName = defaultName;
                    currentTheme = defaultTheme; currentAccent = defaultAccent;
                    saveLinks(); saveEngines(); saveEngine(); saveUserName(); saveTheme(); saveAccent();
                    renderApp(); updateClockAndGreeting();
                }
            });

            renderApp();
});
