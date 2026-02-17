(function () {
    // --- Synthesized Audio Engine ---
    // --- Synthesized Audio Engine (v2.0 Premium) ---
    const AudioEngine = {
        ctx: new (window.AudioContext || window.webkitAudioContext)(),

        // Helper to play a tone
        playTone(freq, type, duration, vol = 0.1, startTime = 0) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain); gain.connect(this.ctx.destination);

            const now = this.ctx.currentTime + startTime;
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(vol, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            osc.start(now);
            osc.stop(now + duration);
            return { osc, gain };
        },

        playSfx(type) {
            if (this.ctx.state === 'suspended') this.ctx.resume();
            const now = this.ctx.currentTime;

            switch (type) {
                case 'click':
                    // Crisp, short UI tick
                    this.playTone(800, 'sine', 0.05, 0.05);
                    this.playTone(2000, 'triangle', 0.02, 0.02);
                    break;

                case 'add':
                    // Positive futuristic confirmation
                    this.playTone(600, 'sine', 0.3, 0.1);
                    this.playTone(1200, 'sine', 0.4, 0.05, 0.05);
                    break;

                case 'settle':
                    // Deep warp charge engine
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.connect(gain); gain.connect(this.ctx.destination);

                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(50, now);
                    osc.frequency.exponentialRampToValueAtTime(800, now + 2.5);

                    gain.gain.setValueAtTime(0.05, now);
                    gain.gain.linearRampToValueAtTime(0.3, now + 2.0);
                    gain.gain.linearRampToValueAtTime(0, now + 2.5);

                    osc.start(now); osc.stop(now + 2.5);
                    break;

                case 'reveal':
                    // Epic cinematic impact
                    const boom = this.ctx.createOscillator();
                    const boomGain = this.ctx.createGain();
                    boom.connect(boomGain); boomGain.connect(this.ctx.destination);

                    boom.frequency.setValueAtTime(150, now);
                    boom.frequency.exponentialRampToValueAtTime(40, now + 1.5);

                    boomGain.gain.setValueAtTime(0.5, now);
                    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

                    boom.start(now); boom.stop(now + 1.5);

                    // High shimmer
                    this.playTone(2000, 'triangle', 1.0, 0.1);
                    break;

                case 'levelUp':
                    // Success Major Chord Arpeggio
                    const root = 523.25; // C5
                    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
                        this.playTone(root * ratio, 'sine', 0.6, 0.1, i * 0.1);
                        this.playTone(root * ratio * 2, 'triangle', 0.6, 0.05, i * 0.1); // Octave overtone
                    });
                    break;
            }
        }
    };

    // --- Toast Notification System ---
    const Toast = {
        container: null,
        show(title, text, type = 'success', duration = 4000) {
            if (!this.container) this.container = document.getElementById('toastContainer');
            if (!this.container) return; // Fallback

            const el = document.createElement('div');
            el.className = `toast ${type}`;
            const icon = type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
            el.innerHTML = `
                <div class="toast-icon"><i class="fa-solid ${icon}"></i></div>
                <div class="toast-body">
                    <span class="toast-title">${title}</span>
                    <span class="toast-text">${text}</span>
                </div>
            `;
            this.container.appendChild(el);
            setTimeout(() => {
                el.classList.add('removing');
                setTimeout(() => el.remove(), 400);
            }, duration);
        }
    };

    const state = { customerName: '', policies: [], generalPolicies: [], tenure: 1, allProducts: [] };

    // DOM Elements - Setup
    const customerNameInput = document.getElementById('customerName'), premiumInput = document.getElementById('premiumInput'),
        ageInput = document.getElementById('ageInput'), termSelect = document.getElementById('termSelect'),
        groupFlag = document.getElementById('groupFlag'), transferFlag = document.getElementById('transferFlag'),
        tenureInput = document.getElementById('tenureInput'), recruitmentInput = document.getElementById('recruitmentInput'),
        trainingInput = document.getElementById('trainingInput'), upgradeBonusInput = document.getElementById('upgradeBonusInput'),
        odBonusInput = document.getElementById('odBonusInput'), weightedRateInput = document.getElementById('weightedRateInput'),
        addPolicyBtn = document.getElementById('addPolicyBtn'), policyContainer = document.getElementById('policyContainer');

    // DOM - Life Picker
    const lifePickerTrigger = document.getElementById('lifePickerTrigger'), lifePickerModal = document.getElementById('lifePickerModal'),
        lifePickerSearch = document.getElementById('lifePickerSearch'), lifePickerGrid = document.getElementById('lifePickerGrid'),
        selectedLifeNameLabel = document.getElementById('selectedLifeName'), productSelectHidden = document.getElementById('productSelect');

    function initProductList() {
        const products = window.NANSHAN_PRODUCTS, seen = new Set();
        state.allProducts = products.reduce((acc, p) => {
            if (!seen.has(p.code)) { acc.push({ code: p.code, name: p.name }); seen.add(p.code); }
            return acc;
        }, []);
        renderLifePicker('');
    }

    function initLifePicker() {
        if (!lifePickerTrigger) return;
        lifePickerTrigger.onclick = () => { lifePickerModal.classList.add('active'); setTimeout(() => lifePickerSearch.focus(), 100); };
        lifePickerSearch.oninput = e => renderLifePicker(e.target.value);
    }

    function renderLifePicker(query) {
        const q = query.toLowerCase();
        const filtered = state.allProducts.filter(p => p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q));
        lifePickerGrid.innerHTML = filtered.map(p => `
            <div class="life-item" onclick="window.selectLifeProduct('${p.code}', '${p.name}')">
                <div class="code">${p.code}</div>
                <div class="name">${p.name}</div>
            </div>`).join('') || '<p style="grid-column: 1/-1; text-align:center; padding: 20px; color: var(--text-muted);">查無此險種代碼</p>';
    }

    window.selectLifeProduct = (code, name) => {
        productSelectHidden.value = code; selectedLifeNameLabel.innerText = `[${code}] ${name}`;
        lifePickerModal.classList.remove('active'); updateTermDropdown(code); premiumInput.focus();
    };

    function updateTermDropdown(code) {
        const terms = Array.from(new Set(window.NANSHAN_PRODUCTS.filter(p => p.code === code).map(p => p.term)));
        if (terms.length === 0) { termSelect.innerHTML = '<option value="">請先選擇險種</option>'; return; }
        termSelect.innerHTML = terms.map(t => `<option value="${t}">${t === 99 ? '躉繳' : t + '年'}</option>`).join('');
    }

    // --- Tab Switching ---
    const tabSetup = document.getElementById('tabSetup'), tabDashboard = document.getElementById('tabDashboard'), tabGeneral = document.getElementById('tabGeneral'),
        setupView = document.getElementById('setupView'), dashboardView = document.getElementById('dashboardView'), generalView = document.getElementById('generalView');

    function switchTab(target) {
        [tabSetup, tabDashboard, tabGeneral].forEach(t => t?.classList.remove('active'));
        [setupView, dashboardView, generalView].forEach(v => v?.classList.add('view-hidden'));
        if (target === 'setup') { tabSetup.classList.add('active'); setupView.classList.remove('view-hidden'); }
        else if (target === 'dashboard') { tabDashboard.classList.add('active'); dashboardView.classList.remove('view-hidden'); }
        else if (target === 'general') { tabGeneral.classList.add('active'); generalView.classList.remove('view-hidden'); }
        AudioEngine.playSfx('click');
    }
    tabSetup.onclick = () => switchTab('setup');
    tabDashboard.onclick = () => switchTab('dashboard');
    tabGeneral.onclick = () => switchTab('general');

    // --- Settlement Logic ---
    const performSettleBtn = document.getElementById('performSettleBtn'), settleOverlay = document.getElementById('settleOverlay'), revealFlash = document.getElementById('revealFlash');

    // Helper for async delays
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

    performSettleBtn.onclick = async () => {
        const warpText = document.getElementById('warpText');
        const warpSub = document.getElementById('warpSub');

        if (state.policies.length === 0 && state.generalPolicies.length === 0) {
            Toast.show('結算異常', '請至少登錄一筆業績再進行大盤結算。', 'warning');
            return;
        }

        try {
            // Phase 1: Initialize
            settleOverlay.classList.add('active');
            AudioEngine.playSfx('settle');
            if (warpText) warpText.innerText = 'INITIALIZING';
            if (warpSub) warpSub.innerText = 'System Synchronization';

            await delay(1200);

            // Phase 2: Processing
            if (warpText) warpText.innerText = 'ANALYZING';
            if (warpSub) warpSub.innerText = 'Encrypting Commission Data';

            await delay(1200);

            // Phase 3: Finalize
            if (warpText) warpText.innerText = 'COMPLETE';
            if (warpSub) warpSub.innerText = 'Access Granted';

            await delay(600);

            // Phase 4: Reveal
            revealFlash.classList.add('active');
            AudioEngine.playSfx('reveal');

            await delay(600);

            // Cleanup & Switch
            settleOverlay.classList.remove('active');
            revealFlash.classList.remove('active');
            switchTab('dashboard');
            updateUI(false);
            window.scrollTo(0, 0);
            Toast.show('結算成功', '全年度佣獎數據已解析完成。', 'success');

        } catch (error) {
            console.error('Animation error:', error);
            settleOverlay.classList.remove('active');
            revealFlash.classList.remove('active');
            Toast.show('系統錯誤', '動畫播放失敗，但數據已嘗試保存。', 'error');
        }
    };

    function updateUI(listOnly = true) {
        if (state.policies.length === 0) {
            policyContainer.innerHTML = '<div style="text-align: center; padding: 3rem; color: var(--text-muted);"><i class="fa-solid fa-folder-open fa-3x" style="opacity:0.2;"></i><p>尚未加入任何保單</p></div>';
        } else {
            policyContainer.innerHTML = state.policies.map((p, i) => `
                <div class="policy-list-item" style="animation: slideUpFade 0.4s ease-out forwards;">
                    <div class="policy-list-info">
                        <h4>${p.productName} (${p.productCode})</h4>
                        <p>${p.customerName || '保戶'} | ${p.term}年期 | ${p.premium.toLocaleString()}元</p>
                    </div>
                    <div style="display: flex; align-items: center;">
                        <div class="policy-list-amount">$${Math.round(p.total).toLocaleString()}</div>
                        <div class="policy-list-delete" onclick="window.removePolicy(${i})">
                            <i class="fa-solid fa-xmark"></i>
                        </div>
                    </div>
                </div>`).join('');
        }
        if (listOnly) return;

        const fycVal = state.policies.reduce((a, b) => a + (b.fyc || 0), 0);
        const mktVal = state.policies.reduce((a, b) => a + (b.mkt || 0), 0);
        const transVal = state.policies.reduce((a, b) => a + (b.transferBonus || 0), 0);
        animateValue('fycTotal', fycVal); animateValue('mktTotal', mktVal); animateValue('transferTotal', transVal);
        animateValue('totalPersonal', fycVal + mktVal + transVal);

        const additives = {
            recruitmentBonus: parseFloat(recruitmentInput.value) || 0, trainingBonus: parseFloat(trainingInput.value) || 0,
            upgradeBonus: parseFloat(upgradeBonusInput.value) || 0, odBonus: parseFloat(odBonusInput.value) || 0,
            weightedRate: parseFloat(weightedRateInput.value) || 0
        };
        const sup = window.NANSHAN_CALC.calculateSupervisor(fycVal, parseInt(tenureInput.value) || 1, additives);
        animateValue('totalSupervisor', sup.totalOverride);
        const it12 = document.getElementById('item12Display');
        if (it12) animateValue('item12Display', sup.item1 + sup.item2);
        const rem12 = document.getElementById('rem12Display');
        if (rem12) animateValue('rem12Display', sup.remuneration1 + sup.remuneration2);
        animateValue('supBonus2Display', sup.supervisorBonus2);
        updateRank(fycVal); saveToLocal();
    }

    function animateValue(id, end) {
        const el = document.getElementById(id); if (!el) return;
        const start = parseInt(el.innerText.replace(/[^0-9]/g, '')) || 0;
        let startTimestamp = null;
        const step = (ts) => {
            if (!startTimestamp) startTimestamp = ts;
            const progress = Math.min((ts - startTimestamp) / 500, 1);
            el.innerText = `$${Math.floor(progress * (end - start) + start).toLocaleString()}`;
            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    }

    let lastRankName = '';
    function updateRank(fyc) {
        const ranks = [{ name: '實習主任', min: 0, next: 15300 }, { name: '精銳主任', min: 15300, next: 36000 }, { name: '榮耀主任', min: 36000, next: 82000 }, { name: '傳奇主任', min: 82000, next: 110000 }, { name: '巔峰主管', min: 110000, next: 250000 }];
        let r = ranks.find((x, i) => fyc < (ranks[i + 1]?.min || 999999)) || ranks[ranks.length - 1];
        document.getElementById('rankName').innerText = r.name;
        const pct = Math.min(((fyc - r.min) / (r.next - r.min)) * 100, 100);
        document.getElementById('rankProgress').style.width = `${pct}%`;
        document.getElementById('progressText').innerText = `${Math.floor(pct)}%`;
        if (lastRankName && lastRankName !== r.name) {
            AudioEngine.playSfx('levelUp');
            Toast.show('職級晉升！', `成就解鎖：恭喜榮登 ${r.name}！`, 'success');
            showAchievement('職級晉升！', `恭喜榮登 ${r.name}`);
        }
        lastRankName = r.name;
    }

    function showAchievement(title, desc) {
        const el = document.getElementById('achievementOverlay');
        document.getElementById('achievementTitle').innerText = title; document.getElementById('achievementDesc').innerText = desc;
        el.classList.add('active'); setTimeout(() => el.classList.remove('active'), 5000);
    }

    addPolicyBtn.onclick = () => {
        const code = productSelectHidden.value, prem = parseFloat(premiumInput.value), age = parseInt(ageInput.value) || 25, term = termSelect.value;
        if (!code || isNaN(prem)) {
            Toast.show('登錄失敗', '請先選擇險種代碼並提供保費金額。', 'error');
            return;
        }
        const p = window.NANSHAN_CALC.findProductRate(code, term.includes('附') ? term : parseInt(term), age, groupFlag.checked);
        if (!p) {
            Toast.show('匹配失敗', '查無此組合配置費率，請確認年期或投保年齡。', 'warning');
            return;
        }
        const res = window.NANSHAN_CALC.calculatePolicy(prem, p, { isTransfer: transferFlag.checked });
        res.customerName = customerNameInput.value.trim() || '保戶';
        state.policies.push(res); AudioEngine.playSfx('add'); triggerParticles(window.innerWidth / 2, window.innerHeight / 2);
        showLootResult(res); updateUI(true); premiumInput.value = '';
    };

    function showLootResult(policy, type = 'life') {
        const t = document.getElementById('lootToast'), a = document.getElementById('lootAmount'), p = document.getElementById('lootProduct');
        if (type === 'life') {
            t.className = 'loot-toast'; a.innerText = `$${Math.round(policy.total).toLocaleString()}`;
            p.innerText = `[${policy.productCode}] ${policy.productName}`;
        } else {
            t.className = 'loot-toast gi-loot'; a.innerText = `$${Math.round(policy.commission).toLocaleString()} 💎`;
            p.innerText = `[產險] ${policy.name}`;
        }
        t.classList.add('active'); setTimeout(() => { t.classList.remove('active'); type === 'life' ? updateUI() : updateGeneralUI(); }, 1500);
    }

    function triggerParticles(x, y) {
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('div'); p.className = 'particle';
            p.style.left = `${x}px`; p.style.top = `${y}px`;
            const colors = ['#00d2ff', '#9d50bb', '#f1c40f', '#ffffff'];
            p.style.background = colors[Math.floor(Math.random() * colors.length)];
            const angle = Math.random() * Math.PI * 2, vel = 5 + Math.random() * 10, vx = Math.cos(angle) * vel, vy = Math.sin(angle) * vel;
            document.body.appendChild(p);
            let frames = 0, px = x, py = y;
            const anim = () => {
                px += vx; py += vy; p.style.left = `${px}px`; p.style.top = `${py}px`; p.style.opacity = 1 - (frames / 60); frames++;
                if (frames < 60) requestAnimationFrame(anim); else p.remove();
            };
            requestAnimationFrame(anim);
        }
    }

    // --- General Insurance ---
    const giTrigger = document.getElementById('giPickerTrigger'), giModal = document.getElementById('giPickerModal'), giSearch = document.getElementById('giPickerSearch'), giGrid = document.getElementById('giPickerGrid'),
        giNameLabel = document.getElementById('selectedGiName'), giHidden = document.getElementById('generalProductSelect'),
        giPremInput = document.getElementById('generalPremiumInput'), addGiBtn = document.getElementById('addGeneralBtn'),
        giContainer = document.getElementById('generalPolicyContainer'), giTotalDisplay = document.getElementById('generalTotalDisplay');

    function initGeneralInsurance() {
        if (!giTrigger) return;
        renderGiPicker('');
        giTrigger.onclick = () => { giModal.classList.add('active'); setTimeout(() => giSearch.focus(), 100); };
        giSearch.oninput = e => renderGiPicker(e.target.value);
    }
    function renderGiPicker(q) {
        const filtered = window.GENERAL_PRODUCTS.filter(x => x.name.includes(q) || x.category.includes(q.toUpperCase()));
        giGrid.innerHTML = filtered.map(p => {
            const idx = window.GENERAL_PRODUCTS.indexOf(p);
            return `<div class="gi-item" onclick="window.selectGiProduct(${idx})"><div class="cat">${p.category}</div><div class="name">${p.name}</div><p style="font-size:0.7rem; color:#888;">${p.rate}${p.unit}</p></div>`;
        }).join('');
    }
    window.selectGiProduct = (idx) => {
        const p = window.GENERAL_PRODUCTS[idx];
        giHidden.value = idx;
        giNameLabel.innerText = p.name;

        // Update Label based on isFixed
        const label = document.getElementById('generalInputLabel');
        if (label) {
            label.innerText = p.isFixed ? '件數 (件)' : '保費金額 (元)';
        }
        giPremInput.placeholder = p.isFixed ? '請輸入件數 (例如: 1)' : '請輸入保費金額';

        giModal.classList.remove('active');
        giPremInput.focus();
    };

    addGiBtn.onclick = () => {
        const idx = giHidden.value, val = parseFloat(giPremInput.value);
        if (idx === "" || isNaN(val)) {
            Toast.show('登錄失敗', '請選擇產險項目並輸入有效數值。', 'error');
            return;
        }
        const p = window.GENERAL_PRODUCTS[idx];
        const commission = Math.round(p.isFixed ? p.rate * val : val * p.rate);

        const res = {
            name: p.name,
            commission: commission,
            note: p.isFixed ? `${val} 件` : `$${val.toLocaleString()}`
        };

        state.generalPolicies.push(res);
        AudioEngine.playSfx('add');
        showLootResult(res, 'general');
        giPremInput.value = '';
        Toast.show('產險登錄', `成功加入 ${p.name}。`, 'info');
    };

    function updateGeneralUI() {
        if (!giContainer) return;
        giContainer.innerHTML = state.generalPolicies.map((p, i) => `
            <div class="gi-list-item" style="animation: slideUpFade 0.4s ease-out forwards;">
                <div class="gi-list-info">
                    <h4>${p.name}</h4>
                    <p>${p.note || '產險項目'}</p>
                </div>
                <div style="display: flex; align-items: center;">
                    <div class="gi-list-amount">$${p.commission.toLocaleString()}</div>
                    <div class="policy-list-delete" onclick="window.removeGeneralPolicy(${i})">
                        <i class="fa-solid fa-xmark"></i>
                    </div>
                </div>
            </div>`).join('') || '<p style="text-align:center; padding:20px; color:#888;">尚未加入產險</p>';
        giTotalDisplay.innerText = `$${state.generalPolicies.reduce((a, b) => a + b.commission, 0).toLocaleString()}`;
    }

    window.removeGeneralPolicy = (i) => {
        const name = state.generalPolicies[i].name;
        state.generalPolicies.splice(i, 1);
        updateGeneralUI(); saveToLocal();
        Toast.show('移除項目', `已移除 ${name}。`, 'info');
    };

    // --- Persistence ---
    function saveToLocal() { localStorage.setItem('ns_v2', JSON.stringify({ p: state.policies, g: state.generalPolicies })); }
    function loadFromLocal() {
        const s = JSON.parse(localStorage.getItem('ns_v2') || '{}');
        state.policies = s.p || []; state.generalPolicies = s.g || [];
    }

    // --- Report ---
    const genReportBtn = document.getElementById('generateReportBtn'), reportOverlay = document.getElementById('reportOverlay'),
        reportItems = document.getElementById('reportItems'), reportGrandTotal = document.getElementById('reportGrandTotal');
    genReportBtn.onclick = () => {
        if (state.policies.length === 0) {
            Toast.show('報告失敗', '尚無任何保單數據可產出明細報告。', 'warning');
            return;
        }
        const fyc = state.policies.reduce((a, b) => a + (b.fyc || 0), 0);
        const additives = { recruitmentBonus: parseFloat(recruitmentInput.value) || 0, trainingBonus: parseFloat(trainingInput.value) || 0, upgradeBonus: parseFloat(upgradeBonusInput.value) || 0, odBonus: parseFloat(odBonusInput.value) || 0, weightedRate: parseFloat(weightedRateInput.value) || 0 };
        const sup = window.NANSHAN_CALC.calculateSupervisor(fyc, parseInt(tenureInput.value) || 1, additives);

        reportItems.innerHTML = state.policies.map(p => `<tr><td>${p.productName}</td><td>${p.productCode}</td><td style="text-align:right">$${Math.round(p.total).toLocaleString()}</td></tr>`).join('');
        reportItems.innerHTML += `<tr><td>主管組織獎金</td><td>115 H1 規則試算</td><td style="text-align:right">$${sup.totalOverride.toLocaleString()}</td></tr>`;
        reportGrandTotal.innerText = `$${Math.round(state.policies.reduce((a, b) => a + b.total, 0) + sup.totalOverride).toLocaleString()}`;
        reportOverlay.classList.add('active');
        Toast.show('報表生成', '尊榮級明細報告已準備就緒。', 'info');
    };

    // --- Supervisor Settings Modal ---
    const openSupervisorSettingsBtn = document.getElementById('openSupervisorSettingsBtn');
    if (openSupervisorSettingsBtn) {
        openSupervisorSettingsBtn.onclick = () => {
            const modal = document.getElementById('supervisorSettingsModal');
            if (modal) modal.classList.add('active');
        };
    }

    // --- Settings Logic ---
    const openSettingsBtn = document.getElementById('openSettingsBtn'), settingsModal = document.getElementById('settingsModal'),
        saveSettingsBtn = document.getElementById('saveSettingsBtn');

    if (openSettingsBtn) openSettingsBtn.onclick = () => settingsModal.classList.add('active');

    if (saveSettingsBtn) {
        saveSettingsBtn.onclick = () => {
            // General settings save logic if needed in future
            settingsModal.classList.remove('active');
            Toast.show('設定儲存', '系統參數已更新。', 'info');
        };
    }

    // --- Legacy AI/Scan placeholders removed ---

    window.removePolicy = (i) => {
        const name = state.policies[i].productName;
        state.policies.splice(i, 1);
        updateUI(true); saveToLocal();
        Toast.show('保單刪除', `已移除 ${name} 的數據記錄。`, 'info');
    };

    window.removePolicy = (i) => {
        const name = state.policies[i].productName;
        state.policies.splice(i, 1);
        updateUI(true); saveToLocal();
        Toast.show('保單刪除', `已移除 ${name} 的數據記錄。`, 'info');
    };

    initProductList(); initLifePicker(); initGeneralInsurance(); loadFromLocal(); updateUI(); updateGeneralUI();
})();
