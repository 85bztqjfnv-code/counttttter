// Nanshan Calculation Engine (Global) - 11501 Supervisor Rules
window.NANSHAN_CALC = {
    findProductRate: function (code, term, age, isGroup = false) {
        // 1. 正規化輸入代碼 (移除空格、轉大寫)
        const cleanCode = code.trim().toUpperCase();

        return window.NANSHAN_PRODUCTS.find(p => {
            // 2. 險種代碼匹配 (支援完全匹配或 / 分隔的包含匹配)
            const pCodes = p.code.toUpperCase().split('/');
            const codeMatch = pCodes.includes(cleanCode) || p.code.toUpperCase() === cleanCode;
            if (!codeMatch) return false;

            if (p.isGroup !== isGroup) return false;

            // 3. 年期匹配 (支援數字或 '附約'/'主約' 關鍵字)
            let termMatch = false;
            if (typeof p.term === 'number' && !isNaN(parseInt(term))) {
                termMatch = p.term === parseInt(term);
            } else if (typeof p.term === 'string') {
                // 如果產品定義是字串 (如 '附約')，則只要輸入包含該關鍵字或輸入也非數字即可
                termMatch = (term === p.term) || (typeof term === 'string' && term.includes(p.term));
            } else {
                // 預設容錯：若沒抓到年期但代碼對了，先算匹配
                termMatch = true;
            }

            // 4. 年齡匹配
            let ageMatch = true;
            if (p.ageMin !== undefined && p.ageMax !== undefined) {
                ageMatch = age >= p.ageMin && age <= p.ageMax;
            }

            return termMatch && ageMatch;
        });
    },

    calculatePolicy: function (premium, product, options = {}) {
        const { isTransfer = false, parentPolicy = null } = options;

        let fycRate = product.fyc;

        // Special Logic for WOP
        if (product.code === 'WOP') {
            fycRate = this.getWOPRate(parentPolicy);
        }

        const fyc = premium * fycRate;
        const mkt = premium * product.mkt;

        // 轉帳加碼: Base_FYC * 10% (Excludes Investment)
        let transferBonus = 0;
        if (isTransfer && !product.isInvestment) {
            transferBonus = fyc * 0.10;
        }

        return {
            productName: product.name,
            productCode: product.code,
            premium,
            fyc,
            mkt,
            fycRate: fycRate, // Added for audit
            transferBonus,
            total: fyc + mkt + transferBonus
        };
    },

    getWOPRate: function (parent) {
        if (!parent) return 0;

        const code = parent.productCode || "";
        // Extract numeric term from parent. Some products have string terms or '附約'
        // For WOP parents, we care about the main product's payment term
        const term = parent.term || 0;

        // 1. 特定固定費率主約
        const group25 = ["ILTC", "1NHI", "1HI", "PBB", "NPBB"];
        const group50 = ["NCL", "20ICA", "20IFCA", "(G)CAB"];

        if (group25.some(c => code.includes(c))) return 0.25;
        if (group50.some(c => code.includes(c))) return 0.50;

        // 2. 壽險主約或其它，依年期判斷
        // 注意：這裡的 term 應該是指主約的繳費年期
        if (term >= 15) return 0.50;
        if (term >= 10) return 0.40;
        if (term >= 6) return 0.30;
        if (term >= 2) return 0.15;

        return 0;
    },

    /**
     * Calculate Supervisor Overrides based on 115 H1 Rules
     */
    calculateSupervisor: function (unitFyc, tenure, additives = {}) {
        // 重要：115 規則第五條 - FYC 加成 10% 計入獎金計算基礎
        const basisFyc = unitFyc * 1.1;

        // Step 1: 單位獎金 (Unit Bonus)
        let unitBonus = 0;
        if (basisFyc >= 110000) unitBonus = 13800;
        else if (basisFyc >= 82000) unitBonus = 11200;
        else if (basisFyc >= 57000) unitBonus = 9000;
        else if (basisFyc >= 36000) unitBonus = 7800;
        else if (basisFyc >= 25000) unitBonus = 4000;
        else if (basisFyc >= 15300) unitBonus = 2200;

        // Step 2: 每月業績獎金 (Performance Bonus)
        let perfRate = 0;
        if (basisFyc >= 54400) perfRate = 0.20;
        else if (basisFyc >= 39100) perfRate = 0.17;
        else if (basisFyc >= 31450) perfRate = 0.15;
        else if (basisFyc >= 23800) perfRate = 0.12;
        else if (basisFyc >= 15300) perfRate = 0.09;

        const performanceBonus = basisFyc * perfRate;

        // 給付款項一 (Item 1)
        const item1 = unitBonus + performanceBonus;

        // 給付款項二 (Item 2) - Additives from manual input
        const {
            upgradeBonus = 0,
            specialBonus = 0,
            trainingBonus = 0,
            recruitmentBonus = 0,
            odBonus = 0
        } = additives;
        const item2 = upgradeBonus + specialBonus + trainingBonus + recruitmentBonus + odBonus;

        // Total Basic Bonus (for Remuneration basis)
        const totalBasicIncome = item1 + item2;

        // Step 3: 主管津貼
        // 1. 每月業務報酬一: Total Income * 6%, Max 3000
        const remuneration1 = Math.min(totalBasicIncome * 0.06, 3000);

        // 2. 每月業務報酬二: Progressive
        // 0-40k (12%), 40k-100k (5%), 100k+ (3%), Max 10300
        let rem2 = 0;
        if (totalBasicIncome > 100000) {
            rem2 = (40000 * 0.12) + (60000 * 0.05) + ((totalBasicIncome - 100000) * 0.03);
        } else if (totalBasicIncome > 40000) {
            rem2 = (40000 * 0.12) + ((totalBasicIncome - 40000) * 0.05);
        } else {
            rem2 = totalBasicIncome * 0.12;
        }
        const remuneration2 = Math.min(rem2, 10300);

        // 3. 業務主管每月獎金(二): Tenure based
        // < 5yr: (Item 1 + Item 2) * 6%
        // 5-10yr: (Item 1 * 8%) + (Item 2 * 6%)
        // 10yr+: (Item 1 * 10%) + (Item 2 * 6%)
        // Max 9000
        let supBonus2 = 0;
        if (tenure >= 10) {
            supBonus2 = (item1 * 0.10) + (item2 * 0.06);
        } else if (tenure >= 5) {
            supBonus2 = (item1 * 0.08) + (item2 * 0.06);
        } else {
            supBonus2 = (item1 + item2) * 0.06;
        }
        const supervisorBonus2 = Math.min(supBonus2, 9000);

        // Step 4: 每季加權保費成效獎金 (僅試算，目標業績以每月 1/3 估計或是直接乘法)
        // 假設加權保費即為 FYC 的某種比例或是由外部傳入。這裡根據規則八：目標 80 萬/季。
        // 此處我們簡化為：根據輸入的達成率，計算獎金 = 加權保費(估計) * 費率
        const weightedRate = additives.weightedRate || 0;
        let weightedBonusPct = 0;
        if (weightedRate >= 240) weightedBonusPct = 0.00404;
        else if (weightedRate >= 190) weightedBonusPct = 0.00354;
        else if (weightedRate >= 150) weightedBonusPct = 0.00304;
        else if (weightedRate >= 120) weightedBonusPct = 0.00254;
        else if (weightedRate >= 90) weightedBonusPct = 0.00204;
        else if (weightedRate >= 60) weightedBonusPct = 0.00102;

        // 假設加權保費基數 (實際情況較複雜，此處以 (FYC * 5) 作為模擬加權保費基數，或由 user 提供)
        // 為了準確，我們通常需要加權保費金額。
        const simulatedWeightedPremium = unitFyc * 5; // 模擬值
        const weightedPremiumBonus = simulatedWeightedPremium * weightedBonusPct;

        // Step 5: 超額業績獎金 (半年達 16 萬 FYC)
        // 此處以單月業績推估：如果單月 >= 26,667 (16萬/6)，則符合超額比例
        let excessBonus = 0;
        if (unitFyc >= 26667) {
            excessBonus = unitFyc * 0.0225;
        }

        return {
            unitFyc: unitFyc,
            basisFyc: basisFyc,
            unitBonus,
            performanceBonus,
            remuneration1,
            remuneration2,
            supervisorBonus2,
            item1,
            item2,
            weightedPremiumBonus,
            excessBonus,
            totalOverride: remuneration1 + remuneration2 + supervisorBonus2 + item1 + item2 + weightedPremiumBonus + excessBonus
        };
    }
};
