document.addEventListener('DOMContentLoaded', () => {
    // ===== Elements =====
    const form = document.getElementById('scraperForm');
    const urlContainer = document.getElementById('urlContainer');
    const sessionListEl = document.getElementById('sessionList');
    const historyDirInput = document.getElementById('historyDirInput');
    const resultsSection = document.getElementById('resultsSection');
    const visualContainer = document.getElementById('visualContainer');
    const jsonContainer = document.getElementById('jsonContainer');
    const outputPre = document.getElementById('outputPre');
    const resultCountBadge = document.getElementById('resultCount');
    const statusIndicator = document.getElementById('statusIndicator');
    const toast = document.getElementById('toast');

    // ===== State =====
    let sessions = [];
    let currentData = null;

    // ===== Init =====
    addUrlInput(); // At least one URL input

    // ===== Event Listeners =====

    // Add URL
    document.getElementById('btnAddUrl').addEventListener('click', () => addUrlInput());

    // Load/Save Config
    document.getElementById('btnLoadConfig').addEventListener('click', () => document.getElementById('configFile').click());
    document.getElementById('configFile').addEventListener('change', loadConfig);
    document.getElementById('btnSaveConfig').addEventListener('click', saveConfig);

    // History folder input
    historyDirInput.addEventListener('change', handleFolderSelect);
    document.getElementById('btnClearHistory').addEventListener('click', () => {
        sessions = [];
        renderSessionList();
        showToast('Đã xóa danh sách lịch sử');
    });

    // Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await runScraper();
    });

    // View Toggle
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.view === 'visual') {
                visualContainer.style.display = 'grid';
                jsonContainer.style.display = 'none';
            } else {
                visualContainer.style.display = 'none';
                jsonContainer.style.display = 'block';
            }
        });
    });

    // Copy & Download
    document.getElementById('btnCopyJson').addEventListener('click', () => {
        if (!currentData) return;
        navigator.clipboard.writeText(JSON.stringify(currentData, null, 2));
        showToast('Đã sao chép JSON!');
    });
    document.getElementById('btnDownloadResult').addEventListener('click', () => {
        if (currentData) downloadJson(currentData, `fb_data_${Date.now()}.json`);
    });

    // ===== Functions =====

    function addUrlInput(value = '') {
        const div = document.createElement('div');
        div.className = 'url-item';
        div.innerHTML = `
            <input type="url" placeholder="https://www.facebook.com/groups/..." value="${value}" required>
            <button type="button" class="btn-remove">✕</button>
        `;
        div.querySelector('.btn-remove').addEventListener('click', () => {
            if (urlContainer.children.length > 1) div.remove();
            else div.querySelector('input').value = '';
        });
        urlContainer.appendChild(div);
    }

    async function handleFolderSelect(e) {
        const files = Array.from(e.target.files).filter(f => f.name.endsWith('.json'));
        if (files.length === 0) {
            showToast('Không tìm thấy file JSON nào.');
            return;
        }

        sessions = [];
        setStatus('Đang đọc...', 'loading');

        for (const file of files) {
            try {
                const text = await file.text();
                const data = JSON.parse(text);
                if (typeof data === 'object') {
                    sessions.push({
                        id: file.lastModified,
                        name: file.name,
                        date: new Date(file.lastModified).toLocaleString('vi-VN'),
                        data: Array.isArray(data) ? data : [data]
                    });
                }
            } catch (err) {
                console.warn(`Lỗi đọc ${file.name}:`, err);
            }
        }

        sessions.sort((a, b) => b.id - a.id);
        renderSessionList();
        setStatus('Sẵn Sàng', 'ready');
        showToast(`Đã tải ${sessions.length} file lịch sử.`);
    }

    function renderSessionList() {
        sessionListEl.innerHTML = '';
        if (sessions.length === 0) {
            sessionListEl.innerHTML = `<div class="empty-state"><p>Chưa có lịch sử.</p><small>Bấm 📂 để tải file JSON.</small></div>`;
            return;
        }

        sessions.forEach((s, idx) => {
            const el = document.createElement('div');
            el.className = 'session-item';
            el.innerHTML = `
                <span class="name">${s.name}</span>
                <span class="meta">${s.date} • ${s.data.length} mục</span>
            `;
            el.addEventListener('click', () => {
                document.querySelectorAll('.session-item').forEach(i => i.classList.remove('active'));
                el.classList.add('active');
                displayResults(s.data);
            });
            sessionListEl.appendChild(el);
        });
    }

    async function runScraper() {
        const token = document.getElementById('apiToken').value.trim();
        const mode = document.getElementById('endpointSelect').value;
        const urls = Array.from(urlContainer.querySelectorAll('input'))
            .map(i => ({ url: i.value.trim() }))
            .filter(u => u.url);

        if (!token || urls.length === 0) {
            showToast('Vui lòng nhập Token và ít nhất 1 URL.');
            return;
        }

        const payload = { startUrls: urls };
        const limit = document.getElementById('resultsLimit').value;
        const viewOpt = document.getElementById('viewOption').value;
        const keyword = document.getElementById('searchGroupKeyword').value.trim();
        const year = document.getElementById('searchGroupYear').value.trim();
        const newerThan = document.getElementById('onlyPostsNewerThan').value.trim();

        if (limit) payload.resultsLimit = parseInt(limit);
        if (viewOpt) payload.viewOption = viewOpt;
        if (keyword) payload.searchGroupKeyword = keyword;
        if (year) payload.searchGroupYear = year;
        if (newerThan) payload.onlyPostsNewerThan = newerThan;

        setStatus('Đang quét...', 'loading');
        resultsSection.style.display = 'block';
        visualContainer.innerHTML = '<p style="text-align:center; color:#8b949e; padding: 2rem;">Đang tải dữ liệu...</p>';

        const apiUrl = `https://api.apify.com/v2/acts/apify~facebook-groups-scraper/${mode}?token=${token}`;

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error(await response.text());

            let data = await response.json();
            if (data.data && Array.isArray(data.data)) data = data.data;
            if (!Array.isArray(data)) data = [data];

            // Add to session
            sessions.unshift({ id: Date.now(), name: `Mới (${new Date().toLocaleTimeString('vi-VN')})`, date: new Date().toLocaleString('vi-VN'), data });
            renderSessionList();
            displayResults(data);

            setStatus('Hoàn thành', 'ready');
            showToast('Quét thành công!');

        } catch (err) {
            console.error(err);
            setStatus('Lỗi', 'error');
            showToast('Lỗi: ' + err.message);
            visualContainer.innerHTML = `<p style="color: #f85149; padding: 1rem;">${err.message}</p>`;
        }
    }

    function displayResults(data) {
        currentData = data;
        resultCountBadge.textContent = `${data.length} mục`;
        outputPre.textContent = JSON.stringify(data, null, 2);
        resultsSection.style.display = 'block';

        visualContainer.innerHTML = '';
        if (data.length === 0) {
            visualContainer.innerHTML = '<p style="text-align:center; color:#8b949e; padding: 2rem;">Không có bài viết nào.</p>';
            return;
        }

        data.forEach(post => {
            const card = document.createElement('div');
            card.className = 'post-card';

            const avatarUrl = post.user?.id ? `https://graph.facebook.com/${post.user.id}/picture?type=large` : '';
            const name = post.user?.name || 'Ẩn danh';
            const date = post.time ? new Date(post.time).toLocaleString('vi-VN') : '';
            const text = post.text || '(Không có nội dung)';
            const link = post.url || '#';

            let imgHtml = '';
            if (post.attachments?.[0]) {
                const att = post.attachments[0];
                const imgUrl = att.thumbnail || att.photo_image?.uri || att.image?.uri;
                if (imgUrl) imgHtml = `<img src="${imgUrl}" class="post-image" loading="lazy" onerror="this.style.display='none'">`;
            }

            card.innerHTML = `
                <div class="post-card-header">
                    <img src="${avatarUrl}" class="post-avatar" onerror="this.src='https://www.gravatar.com/avatar/?d=mp'">
                    <div class="post-meta">
                        <h4>${name}</h4>
                        <span>${date}</span>
                    </div>
                </div>
                <div class="post-content">${text}</div>
                ${imgHtml}
                <div class="post-stats">
                    <span>👍 ${post.likesCount || 0}</span>
                    <span>💬 ${post.commentsCount || 0}</span>
                    <span>↗️ ${post.sharesCount || 0}</span>
                </div>
                <a href="${link}" target="_blank" class="post-link">Xem trên Facebook →</a>
            `;
            visualContainer.appendChild(card);
        });
    }

    // ===== Helpers =====

    function setStatus(text, type) {
        statusIndicator.textContent = text;
        statusIndicator.className = 'status-badge';
        if (type === 'loading') statusIndicator.classList.add('status-loading');
        else if (type === 'error') statusIndicator.classList.add('status-error');
        else statusIndicator.classList.add('status-ready');
    }

    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    function downloadJson(obj, name) {
        const a = document.createElement('a');
        a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(obj, null, 2));
        a.download = name;
        a.click();
    }

    function saveConfig() {
        const config = {
            token: document.getElementById('apiToken').value.trim(),
            mode: document.getElementById('endpointSelect').value,
            limit: document.getElementById('resultsLimit').value,
            viewOption: document.getElementById('viewOption').value,
            urls: Array.from(urlContainer.querySelectorAll('input')).map(i => i.value.trim()).filter(Boolean)
        };
        downloadJson(config, 'fb_scraper_config.json');
    }

    function loadConfig(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const c = JSON.parse(evt.target.result);
                if (c.token) document.getElementById('apiToken').value = c.token;
                if (c.mode) document.getElementById('endpointSelect').value = c.mode;
                if (c.limit) document.getElementById('resultsLimit').value = c.limit;
                if (c.viewOption) document.getElementById('viewOption').value = c.viewOption;
                urlContainer.innerHTML = '';
                (c.urls || []).forEach(u => addUrlInput(u));
                if (urlContainer.children.length === 0) addUrlInput();
                showToast('Đã tải cấu hình.');
            } catch { showToast('File cấu hình lỗi.'); }
        };
        reader.readAsText(file);
        e.target.value = '';
    }
});
