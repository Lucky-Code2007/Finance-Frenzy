// Finance Frenzy - Complete Game Logic with Heavy Logging

// Logging utility
function log(message, data = null) {
    console.log(`[GAME] ${message}`, data || '');
    const logDiv = document.getElementById('debugLog');
    if (logDiv) {
        logDiv.innerHTML += `<div>${new Date().toLocaleTimeString()}: ${message}</div>`;
        logDiv.scrollTop = logDiv.scrollHeight;
    }
}

let gameState = {
    age: 5,
    cash: 0,
    netWorth: 0,
    health: 100,
    happiness: 75,
    creditScore: 650,
    
    // Education
    education: {
        highestLevel: 'none', // Tracks highest completed level
        currentProgram: null,
        major: null,
        currentMajor: null,
        inSchool: false,
        yearsRemaining: 0,
        schoolName: null
    },
    
    // Career
    career: null,
    workExperience: 0,
    
    // Assets
    assets: {
        house: null,
        cars: [],
        other: []
    },
    
    // Investments
    investments: {
        stocks: [],
        bonds: [],
        retirement: {
            '401k': 0,
            'IRA': 0,
            'pension': 0
        }
    },
    
    // Family
    family: {
        relationship: null, // single, dating, married
        partner: null,
        kids: [],
        happiness: 75
    },
    
    // Debt
    debt: {
        studentLoans: [],
        carLoans: [],
        mortgage: null,
        creditCards: []
    },
    
    // Income & Expenses
    income: 0,
    expenses: 0,
    
    // Events
    events: [],
    pendingChoices: [],
    experienceByField: {},

    // Enhanced systems
    flags: {},
    lifeDecisionQueue: [],
    activeLifeEvent: null,
    relationships: [
        { id: 'mom', name: 'Mom', type: 'family', closeness: 85, yearsKnown: 5, notes: 'Supportive' },
        { id: 'friend_alex', name: 'Alex', type: 'friend', closeness: 65, yearsKnown: 3, notes: 'Ambitious gym buddy' },
        { id: 'crush_jamie', name: 'Jamie', type: 'romantic', closeness: 55, yearsKnown: 1, notes: 'Met in school' }
    ],
    relationshipLog: [],
    stockUniverse: [],
    stockPortfolio: [],
    portfolioHistory: [],
    aiMentor: {
        name: 'Nova',
        streak: 0,
        trust: 60,
        lastDelta: 0,
        mode: 'calm'
    },
    budgetPlan: {
        housing: 30,
        food: 15,
        transport: 12,
        insurance: 12,
        entertainment: 8,
        savings: 10,
        investments: 8,
        debt: 5
    },
    insuranceSelections: {
        health: null,
        auto: null,
        home: null,
        life: null
    },
    lastNetWorthSnapshot: 0,
    groupsSystem: {
        unlocked: false,
        currentUserId: 'nova_ops',
        groups: [],
        users: {},
        selectedGroupId: null,
        selectedUserId: null
    }
};

const educationHierarchy = ['none', 'high_school', 'trade_school', 'associates', 'bachelors', 'masters', 'phd'];

const insurancePlansLite = {
    health: [
        { id: 'uhc_bronze', name: 'UnitedHealthcare Bronze', monthly: 350, factor: 0.045 },
        { id: 'bluecross_silver', name: 'BlueCross Silver', monthly: 420, factor: 0.05 },
        { id: 'kaiser_gold', name: 'Kaiser Gold', monthly: 550, factor: 0.06 }
    ],
    auto: [
        { id: 'geico_basic', name: 'GEICO Basic', young: 180, adult: 110, senior: 140 },
        { id: 'statefarm_std', name: 'StateFarm Full', young: 220, adult: 150, senior: 175 }
    ],
    home: [
        { id: 'allstate_rent', name: 'Allstate Renters', monthly: 20, factor: 0.01 },
        { id: 'progressive_home', name: 'Progressive Home', monthly: 80, factor: 0.02 }
    ],
    life: [
        { id: 'nylife_term', name: 'NY Life Term', young: 25, adult: 42, senior: 95 }
    ]
};

function getEducationRank(level) {
    const idx = educationHierarchy.indexOf(level);
    return idx === -1 ? -1 : idx;
}

function meetsEducationRequirement(currentLevel, requiredLevel) {
    if (!requiredLevel) {
        return true;
    }
    if (requiredLevel === 'none') {
        return true;
    }
    return getEducationRank(currentLevel) >= getEducationRank(requiredLevel);
}

function normalizeMajorRequirement(majorRequirement) {
    if (!majorRequirement) return [];
    return Array.isArray(majorRequirement) ? majorRequirement : [majorRequirement];
}

function hasRequiredMajor(majorRequirement) {
    const majors = normalizeMajorRequirement(majorRequirement);
    if (majors.length === 0) return true;
    return majors.includes(gameState.education.major);
}

function describeMajorRequirement(majorRequirement) {
    const majors = normalizeMajorRequirement(majorRequirement);
    return majors.join(' or ');
}

function logStateSnapshot(context) {
    log(`STATE SNAPSHOT: ${context}`, {
        age: gameState.age,
        cash: gameState.cash,
        education: {
            highestLevel: gameState.education.highestLevel,
            currentProgram: gameState.education.currentProgram,
            major: gameState.education.major,
            currentMajor: gameState.education.currentMajor,
            inSchool: gameState.education.inSchool,
            yearsRemaining: gameState.education.yearsRemaining
        },
        career: gameState.career ? { id: gameState.career.id, name: gameState.career.name } : null
    });
}

function hexToRgb(hex) {
    const sanitized = hex.replace('#', '');
    const bigint = parseInt(sanitized, 16);
    return {
        r: (bigint >> 16) & 255,
        g: (bigint >> 8) & 255,
        b: bigint & 255
    };
}

function rgbToHex({r, g, b}) {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

function blendColors(color1, color2, factor) {
    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    const blended = {
        r: Math.round(c1.r + (c2.r - c1.r) * factor),
        g: Math.round(c1.g + (c2.g - c1.g) * factor),
        b: Math.round(c1.b + (c2.b - c1.b) * factor)
    };
    return rgbToHex(blended);
}

function applyDynamicTheme() {
    const happinessFactor = gameState.happiness / 100;
    const cashFactor = Math.min(1, gameState.cash / 50000);
    const startColor = blendColors('#F48FB1', '#00BCD4', happinessFactor);
    const endColor = blendColors('#673AB7', '#4CAF50', cashFactor);
    document.documentElement.style.setProperty('--accent', endColor);
    document.documentElement.style.setProperty('--accent-2', startColor);
    const layeredBackground = [
        `radial-gradient(circle at 20% 20%, ${startColor}33, transparent 35%)`,
        `radial-gradient(circle at 80% 0%, ${endColor}22, transparent 40%)`,
        'linear-gradient(135deg, #04060f, #0b1024 40%, #050814 70%)'
    ].join(', ');
    document.body.style.background = layeredBackground;
    const header = document.querySelector('.header');
    if (header) {
        header.style.background = `linear-gradient(135deg, ${endColor}66, ${startColor}55), radial-gradient(circle at 20% 20%, ${startColor}33, transparent 42%)`;
    }
}

// --- Lightweight engine glue for the web preview ---
function deriveLifeStage(age) {
    if (age < 13) return 'child';
    if (age < 18) return 'teen';
    if (age < 25) return 'young_adult';
    if (age < 60) return 'adult';
    return 'senior';
}

function buildPlayerStateFromGame() {
    const budget = gameState.budgetPlan || { needs: 50, wants: 20, investments: 15, savings: 10, debtPayments: 5 };
    const playerInvestments = (gameState.investments.stocks || []).map((stock, idx) => ({
        id: stock.symbol || `stock-${idx}`,
        name: stock.name || stock.symbol || 'Stock',
        type: 'stock',
        amount: stock.value || 0,
        expectedReturnRate: stock.expectedReturnRate || 6,
        volatility: 10
    }));
    const debts = [];
    (gameState.debt.studentLoans || []).forEach((loan, idx) => {
        debts.push({
            id: loan.id || `student-${idx}`,
            type: 'student',
            principal: loan.amount || loan.remaining || 0,
            apr: loan.interestRate || 4,
            remainingPrincipal: loan.remaining || loan.amount || 0,
            accruedInterest: 0,
            minimumPayment: loan.monthlyPayment ? loan.monthlyPayment * 12 : 600,
            termYears: 10,
            startYear: gameState.age
        });
    });
    (gameState.debt.carLoans || []).forEach((loan, idx) => {
        debts.push({
            id: loan.id || `auto-${idx}`,
            type: 'auto',
            principal: loan.remaining || 0,
            apr: loan.interestRate || 6,
            remainingPrincipal: loan.remaining || 0,
            accruedInterest: 0,
            minimumPayment: loan.monthlyPayment ? loan.monthlyPayment * 12 : 400,
            termYears: 5,
            startYear: gameState.age
        });
    });
    if (gameState.assets.house?.mortgage) {
        debts.push({
            id: 'mortgage',
            type: 'mortgage',
            principal: gameState.assets.house.mortgage.remaining || 0,
            apr: gameState.assets.house.mortgage.rate || 5,
            remainingPrincipal: gameState.assets.house.mortgage.remaining || 0,
            accruedInterest: 0,
            minimumPayment: gameState.assets.house.mortgage.monthlyPayment ? gameState.assets.house.mortgage.monthlyPayment * 12 : 12000,
            termYears: 30,
            startYear: gameState.age
        });
    }

    return {
        age: gameState.age,
        lifeStage: deriveLifeStage(gameState.age),
        money: gameState.cash,
        netWorth: gameState.netWorth,
        incomeSources: [{ id: 'job', label: gameState.career?.name || 'Income', amount: gameState.income || 0, type: 'salary' }],
        expenses: [{ id: 'baseline', label: 'Annual expenses', amount: gameState.expenses || 0 }],
        savingsAccounts: [],
        investments: playerInvestments,
        debts,
        creditScore: gameState.creditScore,
        educationLevel: gameState.education?.highestLevel || 'none',
        career: gameState.career ? { careerId: gameState.career.id, title: gameState.career.name, pay: gameState.income || 0, yearsInRole: gameState.workExperience || 0 } : undefined,
        skills: {
            programming: gameState.experienceByField.programming || 0,
            business: gameState.experienceByField.business || 0,
            medical: gameState.experienceByField.medical || 0,
            trade: gameState.experienceByField.trade || 0,
            customerService: gameState.experienceByField.customerService || 0,
            financialLiteracy: gameState.aiMentor.trust || 60
        },
        cars: gameState.assets.cars || [],
        houses: gameState.assets.house ? [gameState.assets.house] : [],
        businesses: [],
        family: { relationship: gameState.family.relationship || 'single', kids: gameState.family.kids.length || 0 },
        financialLiteracyScore: gameState.aiMentor.trust || 60,
        happiness: gameState.happiness,
        health: gameState.health,
        budget
    };
}

function applyYearTickLite(player) {
    const clone = JSON.parse(JSON.stringify(player));
    const income = clone.incomeSources.reduce((s, i) => s + i.amount, 0);
    const budgeted = applyBudgetLite(income, clone.budget);
    const expenses = clone.expenses.reduce((s, e) => s + e.amount, 0);
    clone.money += income;
    clone.money -= expenses;
    clone.money -= budgeted.investments + budgeted.savings;
    clone.money -= budgeted.debtPayments;
    const debtInterest = clone.debts.reduce((s, d) => s + d.remainingPrincipal * (d.apr / 100), 0);
    clone.money -= debtInterest;
    const investmentGain = clone.investments.reduce((sum, inv) => {
        const noise = (Math.random() - 0.5) * inv.volatility;
        const growth = inv.expectedReturnRate + noise;
        const gain = inv.amount * (growth / 100);
        inv.amount = Number((inv.amount + gain).toFixed(2));
        return sum + gain;
    }, 0);
    clone.money += investmentGain;
    clone.happiness = clampLite(clone.happiness + (income > expenses ? 1 : -1), 0, 100);
    clone.health = clampLite(clone.health - (expenses > income ? 1 : 0), 0, 100);
    const debtOutstanding = clone.debts.reduce((s, d) => s + d.remainingPrincipal + d.accruedInterest, 0);
    const invested = clone.investments.reduce((s, i) => s + i.amount, 0);
    clone.netWorth = clone.money + invested - debtOutstanding;
    return clone;
}

function applyBudgetLite(totalIncome, plan) {
    const defaultPlan = { needs: 50, wants: 20, investments: 15, savings: 10, debtPayments: 5 };
    const hasClassicShape = plan && ['needs','wants','investments','savings','debtPayments'].every(k => Number.isFinite(plan[k]));
    const looksLikeCategoryPlan = plan && ['housing','food','transport','insurance','entertainment','investments','savings','debt'].some(k => Number.isFinite(plan[k]));

    let normalized = defaultPlan;

    if (hasClassicShape) {
        normalized = plan;
    } else if (looksLikeCategoryPlan) {
        // Convert the category-style sliders into the simple 50/30/20 style buckets
        const mapped = {
            needs: (plan.housing || 0) + (plan.food || 0) + (plan.transport || 0) + (plan.insurance || 0),
            wants: plan.entertainment || 0,
            investments: Number.isFinite(plan.investments) ? plan.investments : defaultPlan.investments,
            savings: Number.isFinite(plan.savings) ? plan.savings : defaultPlan.savings,
            debtPayments: Number.isFinite(plan.debt) ? plan.debt : defaultPlan.debtPayments
        };
        const total = Object.values(mapped).reduce((sum, val) => sum + (Number.isFinite(val) ? val : 0), 0);
        if (total > 0) {
            const factor = total === 100 ? 1 : 100 / total;
            normalized = {
                needs: mapped.needs * factor,
                wants: mapped.wants * factor,
                investments: mapped.investments * factor,
                savings: mapped.savings * factor,
                debtPayments: mapped.debtPayments * factor
            };
        }
    }

    const toAmt = (pct) => (totalIncome * (Number.isFinite(pct) ? pct : 0)) / 100;
    return {
        needs: toAmt(normalized.needs),
        wants: toAmt(normalized.wants),
        investments: toAmt(normalized.investments),
        savings: toAmt(normalized.savings),
        debtPayments: toAmt(normalized.debtPayments)
    };
}

function clampLite(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

function syncGameFromPlayer(player) {
    gameState.cash = player.money;
    gameState.netWorth = player.netWorth;
    gameState.happiness = player.happiness;
    gameState.health = player.health;
    gameState.creditScore = player.creditScore || gameState.creditScore;
    gameState.family.kids = new Array(player.family.kids).fill(0).map((_, idx) => ({ name: `Child ${idx + 1}`, age: 0 }));
}

function applyChoiceEffectToGame(effect) {
    if (!effect) return;
    if (effect.moneyDelta) gameState.cash += effect.moneyDelta;
    if (effect.happinessDelta) gameState.happiness = clampLite(gameState.happiness + effect.happinessDelta, 0, 100);
    if (effect.healthDelta) gameState.health = clampLite(gameState.health + effect.healthDelta, 0, 100);
    if (effect.skillsDelta) {
        Object.entries(effect.skillsDelta).forEach(([skill, delta]) => {
            gameState.experienceByField[skill] = (gameState.experienceByField[skill] || 0) + delta;
        });
    }
    calculateNetWorth();
}

function generateYearChoicesLite(player) {
    const choices = [];
    const readyForCollege = player.educationLevel === 'high_school' && !gameState.flags.college_path_offered;
    if (readyForCollege && (player.age >= 17 && player.age <= 20)) {
        choices.push({
            id: 'college_path',
            title: 'Pick your post-school path',
            description: 'Choose how you want to start adulthood.',
            options: [
                {
                    id: 'uni_loan',
                    text: 'University with loans',
                    effect: { happinessDelta: 2 },
                    action: ({ continueToNext }) => {
                        showMajorSelection(() => {
                            gameState.flags.college_path_offered = true;
                            if (typeof continueToNext === 'function') continueToNext();
                        });
                        return false;
                    }
                },
                {
                    id: 'trade',
                    text: 'Trade school fast track',
                    effect: { moneyDelta: -1000, happinessDelta: 1 },
                    action: ({ continueToNext }) => {
                        startEducation('trade_school', null, () => {
                            gameState.flags.college_path_offered = true;
                            if (typeof continueToNext === 'function') continueToNext();
                        });
                        return false;
                    }
                },
                {
                    id: 'work',
                    text: 'Skip college, start working',
                    effect: { moneyDelta: 2000, healthDelta: -1 },
                    action: ({ continueToNext }) => {
                        gameState.flags.college_path_offered = true;
                        if (typeof continueToNext === 'function') continueToNext();
                    }
                }
            ]
        });
    }
    return choices.slice(0, 5);
}

function playYearChoices(choices) {
    if (!choices.length) {
        gameState.activeLifeEvent = null;
        updateUI();
        return;
    }
    const [current, ...rest] = choices;

    gameState.activeLifeEvent = { id: current.id, type: 'year-choice' };
    showChoiceModal(current.title, current.description, current.options.map((opt) => ({
        text: opt.text,
        action: () => {
            let continued = false;
            const continueToNext = () => {
                if (continued) return;
                continued = true;
                playYearChoices(rest);
            };
            applyChoiceEffectToGame(opt.effect);
            addEvent(`${current.title}: ${opt.text}`);
            if (typeof opt.action === 'function') {
                const result = opt.action({ continueToNext, choice: opt, event: current });
                if (result === false) {
                    return; // option handler will manually call continueToNext later
                }
            }
            continueToNext();
        }
    })));
}

const sampleGroupUsers = {
    'user-1': {
        userId: 'user-1',
        name: 'John Doe',
        age: 22,
        netWorth: 14300,
        completionRate: 52,
        financialLiteracyScore: 58,
        skillBreakdown: { budgeting: 45, saving: 55, investing: 32, debtManagement: 60 },
        netWorthHistory: [1200, 3600, 6200, 9100, 14300],
        recentActivity: ['Bought SPY Index Fund', 'Took student loan', 'Paid off credit card']
    },
    'user-2': {
        userId: 'user-2',
        name: 'Sarah Lin',
        age: 24,
        netWorth: 39200,
        completionRate: 77,
        financialLiteracyScore: 81,
        skillBreakdown: { budgeting: 82, saving: 85, investing: 78, debtManagement: 70 },
        netWorthHistory: [5200, 8400, 13500, 21000, 30500, 39200],
        recentActivity: ['Invested in blue-chip ETF', 'Rebalanced portfolio', 'Earned promotion']
    },
    'user-3': {
        userId: 'user-3',
        name: 'Leo Martin',
        age: 21,
        netWorth: 8200,
        completionRate: 38,
        financialLiteracyScore: 49,
        skillBreakdown: { budgeting: 40, saving: 42, investing: 28, debtManagement: 55 },
        netWorthHistory: [800, 1400, 2400, 4700, 6200, 8200],
        recentActivity: ['Opened HYSA', 'Attended budgeting workshop']
    },
    'user-4': {
        userId: 'user-4',
        name: 'Amelia Hart',
        age: 29,
        netWorth: 52000,
        completionRate: 88,
        financialLiteracyScore: 90,
        skillBreakdown: { budgeting: 90, saving: 92, investing: 85, debtManagement: 88 },
        netWorthHistory: [12000, 19000, 26000, 34000, 43000, 52000],
        recentActivity: ['Maxed out 401k contribution', 'Invested in VTI']
    },
    'user-5': {
        userId: 'user-5',
        name: 'Mateo Rivera',
        age: 26,
        netWorth: 21800,
        completionRate: 61,
        financialLiteracyScore: 67,
        skillBreakdown: { budgeting: 60, saving: 68, investing: 57, debtManagement: 70 },
        netWorthHistory: [3000, 6200, 9800, 14500, 21800],
        recentActivity: ['Refinanced student loan', 'Started auto-investing plan']
    }
};

const sampleGroups = [
    {
        id: 'group-1',
        name: 'Cypress High School',
        organizationType: 'school',
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 45,
        organizer: 'nova_ops',
        members: ['user-1', 'user-2', 'user-3'],
        metrics: {
            totalUsers: 42,
            avgCompletion: 51,
            avgNetWorth: 18920,
            avgFinancialScore: 66,
            distribution: { beginner: 20, intermediate: 14, advanced: 8 }
        },
        description: 'Upperclassmen cohort focused on personal finance readiness.'
    },
    {
        id: 'group-2',
        name: 'NovaTech Workplace',
        organizationType: 'workplace',
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20,
        organizer: 'nova_ops',
        members: ['user-4', 'user-5'],
        metrics: {
            totalUsers: 18,
            avgCompletion: 64,
            avgNetWorth: 32950,
            avgFinancialScore: 72,
            distribution: { beginner: 6, intermediate: 7, advanced: 5 }
        },
        description: 'Career accelerator program for new hires.'
    }
];

gameState.groupsSystem.groups = sampleGroups;
gameState.groupsSystem.users = sampleGroupUsers;

const MAJOR_PROGRAMS = new Set(['bachelors', 'masters', 'phd']);

// Education System
const educationOptions = {
    high_school: {
        name: 'High School',
        cost: 0,
        duration: 4,
        minAge: 14,
        maxAge: 18,
        requirements: { level: 'none' }
    },
    trade_school: {
        name: 'Trade School',
        cost: 15000,
        duration: 2,
        minAge: 18,
        maxAge: 50,
        requirements: { level: 'high_school' },
        careers: ['electrician', 'plumber', 'mechanic']
    },
    associates: {
        name: 'Associates Degree',
        cost: 20000,
        duration: 2,
        minAge: 18,
        maxAge: 50,
        requirements: { level: 'high_school' }
    },
    bachelors: {
        name: 'Bachelors Degree',
        cost: 40000,
        duration: 4,
        minAge: 18,
        maxAge: 50,
        requirements: { level: 'high_school' },
        majors: [
            'Computer Science',
            'Software Engineering',
            'Business Administration',
            'Finance',
            'Accounting',
            'Economics',
            'Marketing',
            'Nursing',
            'Engineering',
            'Education',
            'Psychology'
        ]
    },
    masters: {
        name: 'Masters Degree',
        cost: 50000,
        duration: 2,
        minAge: 22,
        maxAge: 60,
        requirements: { level: 'bachelors' }
    },
    phd: {
        name: 'PhD',
        cost: 60000,
        duration: 4,
        minAge: 24,
        maxAge: 65,
        requirements: { level: 'masters' }
    }
};

const CONFIGURED_JOBS = {};

function registerConfiguredJob(definition) {
    const job = {
        id: definition.id,
        name: definition.name,
        type: definition.type || 'salary',
        pay: definition.pay || 0,
        hoursPerWeek: definition.hoursPerWeek || 40,
        field: definition.field || 'general',
        degreeLevel: definition.degreeLevel || 'none',
        major: definition.major || null,
        minYearsExperience: definition.minYearsExperience || 0,
        maxYearsExperience: typeof definition.maxYearsExperience === 'number' ? definition.maxYearsExperience : null,
        seniority: definition.seniority || 'entry',
        lowEducationOnly: !!definition.lowEducationOnly
    };
    CONFIGURED_JOBS[job.id] = job;
    return job;
}

const LOW_EDUCATION_LEVELS = new Set(['high_school', 'associates', 'trade_school']);

const LOW_EDUCATION_JOB_POOL = [
    registerConfiguredJob({
        id: 'low_retail_cashier',
        name: 'Retail Cashier',
        type: 'hourly',
        pay: 15,
        hoursPerWeek: 35,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 5,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_barista',
        name: 'Barista',
        type: 'hourly',
        pay: 14,
        hoursPerWeek: 32,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 5,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_fast_food_worker',
        name: 'Fast Food Worker',
        type: 'hourly',
        pay: 13,
        hoursPerWeek: 30,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 5,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_warehouse_worker',
        name: 'Warehouse Worker',
        type: 'hourly',
        pay: 17,
        hoursPerWeek: 38,
        field: 'labor',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 6,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_delivery_driver',
        name: 'Delivery Driver',
        type: 'hourly',
        pay: 18,
        hoursPerWeek: 40,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 1,
        maxYearsExperience: 8,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_receptionist',
        name: 'Receptionist',
        type: 'salary',
        pay: 36000,
        hoursPerWeek: 40,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 6,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_customer_service_rep',
        name: 'Customer Service Representative',
        type: 'salary',
        pay: 38000,
        hoursPerWeek: 40,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 6,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_plumber_apprentice',
        name: 'Plumber Apprentice',
        type: 'hourly',
        pay: 20,
        hoursPerWeek: 40,
        field: 'trade',
        degreeLevel: 'associates',
        minYearsExperience: 0,
        maxYearsExperience: 4,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_construction_laborer',
        name: 'Construction Laborer',
        type: 'hourly',
        pay: 19,
        hoursPerWeek: 40,
        field: 'labor',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 6,
        seniority: 'entry',
        lowEducationOnly: true
    }),
    registerConfiguredJob({
        id: 'low_janitorial_staff',
        name: 'Janitorial Staff',
        type: 'hourly',
        pay: 14,
        hoursPerWeek: 35,
        field: 'service',
        degreeLevel: 'high_school',
        minYearsExperience: 0,
        maxYearsExperience: 6,
        seniority: 'entry',
        lowEducationOnly: true
    })
];

const DEGREE_PROMOTION_THRESHOLDS = {
    bachelors: { masters: 5 },
    masters: { phd: 8 }
};

const JOB_CONFIG = {
    'Computer Science': {
        bachelors: [
            registerConfiguredJob({ id: 'cs_bachelor_it_support', name: 'IT Support Specialist', major: 'Computer Science', degreeLevel: 'bachelors', pay: 48000, field: 'tech', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'cs_bachelor_jr_software_engineer', name: 'Junior Software Engineer', major: 'Computer Science', degreeLevel: 'bachelors', pay: 70000, field: 'tech', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'cs_bachelor_jr_web_developer', name: 'Junior Web Developer', major: 'Computer Science', degreeLevel: 'bachelors', pay: 65000, field: 'tech', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'cs_bachelor_qa_tester', name: 'QA Tester', major: 'Computer Science', degreeLevel: 'bachelors', pay: 60000, field: 'tech', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'cs_bachelor_technical_support', name: 'Technical Support Engineer', major: 'Computer Science', degreeLevel: 'bachelors', pay: 58000, field: 'tech', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'cs_bachelor_data_analyst', name: 'Entry-Level Data Analyst', major: 'Computer Science', degreeLevel: 'bachelors', pay: 62000, field: 'tech', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'cs_masters_software_engineer', name: 'Software Engineer', major: 'Computer Science', degreeLevel: 'masters', pay: 110000, field: 'tech', minYearsExperience: 3, maxYearsExperience: 6, seniority: 'mid' }),
            registerConfiguredJob({ id: 'cs_masters_backend_engineer', name: 'Backend Engineer', major: 'Computer Science', degreeLevel: 'masters', pay: 115000, field: 'tech', minYearsExperience: 3, maxYearsExperience: 6, seniority: 'mid' }),
            registerConfiguredJob({ id: 'cs_masters_fullstack_engineer', name: 'Full-Stack Developer', major: 'Computer Science', degreeLevel: 'masters', pay: 120000, field: 'tech', minYearsExperience: 4, maxYearsExperience: 7, seniority: 'mid' }),
            registerConfiguredJob({ id: 'cs_masters_ml_engineer', name: 'Machine Learning Engineer', major: 'Computer Science', degreeLevel: 'masters', pay: 130000, field: 'tech', minYearsExperience: 4, maxYearsExperience: 8, seniority: 'mid' }),
            registerConfiguredJob({ id: 'cs_masters_devops_engineer', name: 'DevOps Engineer', major: 'Computer Science', degreeLevel: 'masters', pay: 120000, field: 'tech', minYearsExperience: 4, maxYearsExperience: 8, seniority: 'mid' }),
            registerConfiguredJob({ id: 'cs_masters_tech_pm', name: 'Technical Product Manager', major: 'Computer Science', degreeLevel: 'masters', pay: 125000, field: 'tech', minYearsExperience: 4, maxYearsExperience: 8, seniority: 'mid' }),
            registerConfiguredJob({ id: 'cs_masters_systems_engineer', name: 'Systems Engineer', major: 'Computer Science', degreeLevel: 'masters', pay: 115000, field: 'tech', minYearsExperience: 4, maxYearsExperience: 8, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'cs_phd_principal_engineer', name: 'Principal Engineer', major: 'Computer Science', degreeLevel: 'phd', pay: 170000, field: 'tech', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'cs_phd_staff_engineer', name: 'Staff Engineer', major: 'Computer Science', degreeLevel: 'phd', pay: 180000, field: 'tech', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'cs_phd_research_scientist', name: 'Research Scientist (AI/ML)', major: 'Computer Science', degreeLevel: 'phd', pay: 175000, field: 'tech', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'cs_phd_director_engineering', name: 'Director of Engineering', major: 'Computer Science', degreeLevel: 'phd', pay: 190000, field: 'tech', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'cs_phd_cto', name: 'Chief Technology Officer (CTO)', major: 'Computer Science', degreeLevel: 'phd', pay: 220000, field: 'tech', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'cs_phd_professor', name: 'University Professor (Computer Science)', major: 'Computer Science', degreeLevel: 'phd', pay: 140000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'cs_phd_head_rd', name: 'Head of R&D (Tech Company)', major: 'Computer Science', degreeLevel: 'phd', pay: 200000, field: 'tech', minYearsExperience: 9, seniority: 'executive' })
        ]
    },
    'Software Engineering': {
        bachelors: [
            registerConfiguredJob({ id: 'se_bachelor_jr_software_engineer', name: 'Junior Software Engineer', major: 'Software Engineering', degreeLevel: 'bachelors', pay: 72000, field: 'tech', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'se_bachelor_frontend_dev', name: 'Frontend Developer', major: 'Software Engineering', degreeLevel: 'bachelors', pay: 70000, field: 'tech', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'se_bachelor_backend_dev_jr', name: 'Backend Developer (Junior)', major: 'Software Engineering', degreeLevel: 'bachelors', pay: 72000, field: 'tech', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'se_bachelor_mobile_dev', name: 'Mobile App Developer (Junior)', major: 'Software Engineering', degreeLevel: 'bachelors', pay: 68000, field: 'tech', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'se_bachelor_qa_engineer', name: 'QA Engineer', major: 'Software Engineering', degreeLevel: 'bachelors', pay: 65000, field: 'tech', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'se_bachelor_impl_specialist', name: 'Implementation Specialist', major: 'Software Engineering', degreeLevel: 'bachelors', pay: 67000, field: 'tech', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'se_masters_senior_engineer', name: 'Senior Software Engineer', major: 'Software Engineering', degreeLevel: 'masters', pay: 135000, field: 'tech', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'se_masters_solutions_architect', name: 'Solutions Architect', major: 'Software Engineering', degreeLevel: 'masters', pay: 145000, field: 'tech', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'se_masters_fullstack', name: 'Full-Stack Engineer (Mid/Senior)', major: 'Software Engineering', degreeLevel: 'masters', pay: 140000, field: 'tech', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'se_masters_scrum_master', name: 'Scrum Master / Technical PM', major: 'Software Engineering', degreeLevel: 'masters', pay: 120000, field: 'tech', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'se_masters_engineering_manager', name: 'Engineering Manager (Small Teams)', major: 'Software Engineering', degreeLevel: 'masters', pay: 150000, field: 'tech', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'se_masters_tech_pm', name: 'Technical Product Manager', major: 'Software Engineering', degreeLevel: 'masters', pay: 130000, field: 'tech', minYearsExperience: 4, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'se_phd_cto', name: 'Chief Technology Officer (CTO)', major: 'Software Engineering', degreeLevel: 'phd', pay: 230000, field: 'tech', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'se_phd_vp_engineering', name: 'VP of Engineering', major: 'Software Engineering', degreeLevel: 'phd', pay: 210000, field: 'tech', minYearsExperience: 9, seniority: 'executive' }),
            registerConfiguredJob({ id: 'se_phd_principal_architect', name: 'Principal Software Architect', major: 'Software Engineering', degreeLevel: 'phd', pay: 190000, field: 'tech', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'se_phd_rd_director', name: 'R&D Director (Software)', major: 'Software Engineering', degreeLevel: 'phd', pay: 200000, field: 'tech', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'se_phd_distinguished_engineer', name: 'Distinguished Engineer', major: 'Software Engineering', degreeLevel: 'phd', pay: 195000, field: 'tech', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'se_phd_professor', name: 'University Professor (Software Engineering)', major: 'Software Engineering', degreeLevel: 'phd', pay: 145000, field: 'education', minYearsExperience: 7, seniority: 'senior' })
        ]
    },
    'Business Administration': {
        bachelors: [
            registerConfiguredJob({ id: 'ba_bachelor_operations_coord', name: 'Operations Coordinator', major: 'Business Administration', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'ba_bachelor_business_analyst', name: 'Business Analyst (Entry-Level)', major: 'Business Administration', degreeLevel: 'bachelors', pay: 60000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'ba_bachelor_hr_assistant', name: 'HR Assistant', major: 'Business Administration', degreeLevel: 'bachelors', pay: 48000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'ba_bachelor_sales_rep', name: 'Sales Representative', major: 'Business Administration', degreeLevel: 'bachelors', pay: 50000, field: 'business', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'ba_bachelor_office_manager', name: 'Office Manager', major: 'Business Administration', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'ba_bachelor_customer_success', name: 'Customer Success Associate', major: 'Business Administration', degreeLevel: 'bachelors', pay: 55000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'ba_masters_operations_manager', name: 'Operations Manager', major: 'Business Administration', degreeLevel: 'masters', pay: 95000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'ba_masters_hr_manager', name: 'HR Manager', major: 'Business Administration', degreeLevel: 'masters', pay: 90000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'ba_masters_project_manager', name: 'Project Manager', major: 'Business Administration', degreeLevel: 'masters', pay: 100000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'ba_masters_strategy_consultant', name: 'Strategy Consultant (Associate)', major: 'Business Administration', degreeLevel: 'masters', pay: 115000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'ba_masters_product_manager', name: 'Product Manager (Business Focus)', major: 'Business Administration', degreeLevel: 'masters', pay: 110000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'ba_masters_biz_dev_manager', name: 'Business Development Manager', major: 'Business Administration', degreeLevel: 'masters', pay: 105000, field: 'business', minYearsExperience: 4, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'ba_phd_coo', name: 'Chief Operating Officer (COO)', major: 'Business Administration', degreeLevel: 'phd', pay: 210000, field: 'business', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'ba_phd_senior_consultant', name: 'Senior Management Consultant / Partner', major: 'Business Administration', degreeLevel: 'phd', pay: 200000, field: 'business', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'ba_phd_director_strategy', name: 'Director of Strategy', major: 'Business Administration', degreeLevel: 'phd', pay: 190000, field: 'business', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'ba_phd_professor', name: 'Business School Professor', major: 'Business Administration', degreeLevel: 'phd', pay: 150000, field: 'education', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'ba_phd_general_manager', name: 'General Manager / Division Head', major: 'Business Administration', degreeLevel: 'phd', pay: 180000, field: 'business', minYearsExperience: 8, seniority: 'senior' })
        ]
    },
    'Finance': {
        bachelors: [
            registerConfiguredJob({ id: 'fin_bachelor_intern', name: 'Finance Intern', major: 'Finance', degreeLevel: 'bachelors', pay: 42000, field: 'business', minYearsExperience: 0, maxYearsExperience: 1, seniority: 'entry' }),
            registerConfiguredJob({ id: 'fin_bachelor_junior_analyst', name: 'Junior Financial Analyst', major: 'Finance', degreeLevel: 'bachelors', pay: 65000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'fin_bachelor_commercial_banking', name: 'Commercial Banking Analyst', major: 'Finance', degreeLevel: 'bachelors', pay: 68000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'fin_bachelor_credit_analyst', name: 'Credit Analyst', major: 'Finance', degreeLevel: 'bachelors', pay: 63000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'fin_bachelor_tax_associate', name: 'Tax Associate (Entry-Level)', major: 'Finance', degreeLevel: 'bachelors', pay: 60000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'fin_bachelor_loan_officer', name: 'Loan Officer (Entry-Level)', major: 'Finance', degreeLevel: 'bachelors', pay: 58000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'fin_masters_senior_analyst', name: 'Senior Financial Analyst', major: 'Finance', degreeLevel: 'masters', pay: 95000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'fin_masters_ib_associate', name: 'Investment Banking Associate', major: 'Finance', degreeLevel: 'masters', pay: 130000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'fin_masters_corp_finance_manager', name: 'Corporate Finance Manager', major: 'Finance', degreeLevel: 'masters', pay: 120000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'fin_masters_fpa_manager', name: 'FP&A Manager', major: 'Finance', degreeLevel: 'masters', pay: 115000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'fin_masters_portfolio_manager', name: 'Portfolio Manager', major: 'Finance', degreeLevel: 'masters', pay: 125000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'fin_masters_risk_analyst', name: 'Risk Analyst (Mid-Level)', major: 'Finance', degreeLevel: 'masters', pay: 105000, field: 'business', minYearsExperience: 4, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'fin_phd_cfo', name: 'Chief Financial Officer (CFO)', major: 'Finance', degreeLevel: 'phd', pay: 220000, field: 'business', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'fin_phd_director_finance', name: 'Director of Finance', major: 'Finance', degreeLevel: 'phd', pay: 185000, field: 'business', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'fin_phd_hedge_fund_manager', name: 'Hedge Fund Manager', major: 'Finance', degreeLevel: 'phd', pay: 240000, field: 'business', minYearsExperience: 9, seniority: 'executive' }),
            registerConfiguredJob({ id: 'fin_phd_quant_researcher', name: 'Quantitative Researcher / Strategist', major: 'Finance', degreeLevel: 'phd', pay: 190000, field: 'business', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'fin_phd_professor', name: 'Finance Professor', major: 'Finance', degreeLevel: 'phd', pay: 150000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'fin_phd_director_risk', name: 'Director of Risk Management', major: 'Finance', degreeLevel: 'phd', pay: 185000, field: 'business', minYearsExperience: 9, seniority: 'senior' })
        ]
    },
    'Accounting': {
        bachelors: [
            registerConfiguredJob({ id: 'acct_bachelor_staff_accountant', name: 'Staff Accountant', major: 'Accounting', degreeLevel: 'bachelors', pay: 58000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'acct_bachelor_tax_accountant', name: 'Tax Accountant (Entry-Level)', major: 'Accounting', degreeLevel: 'bachelors', pay: 60000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'acct_bachelor_audit_associate', name: 'Audit Associate', major: 'Accounting', degreeLevel: 'bachelors', pay: 62000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'acct_bachelor_payroll_specialist', name: 'Payroll Specialist', major: 'Accounting', degreeLevel: 'bachelors', pay: 55000, field: 'business', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'acct_bachelor_ap_specialist', name: 'Accounts Payable Specialist', major: 'Accounting', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'acct_bachelor_ar_specialist', name: 'Accounts Receivable Specialist', major: 'Accounting', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'acct_masters_senior_accountant', name: 'Senior Accountant', major: 'Accounting', degreeLevel: 'masters', pay: 90000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'acct_masters_audit_manager', name: 'Audit Manager', major: 'Accounting', degreeLevel: 'masters', pay: 110000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'acct_masters_tax_manager', name: 'Tax Manager', major: 'Accounting', degreeLevel: 'masters', pay: 105000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'acct_masters_reporting_manager', name: 'Financial Reporting Manager', major: 'Accounting', degreeLevel: 'masters', pay: 112000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'acct_masters_cost_manager', name: 'Cost Accounting Manager', major: 'Accounting', degreeLevel: 'masters', pay: 100000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'acct_masters_assistant_controller', name: 'Assistant Controller', major: 'Accounting', degreeLevel: 'masters', pay: 115000, field: 'business', minYearsExperience: 5, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'acct_phd_chief_accounting_officer', name: 'Chief Accounting Officer', major: 'Accounting', degreeLevel: 'phd', pay: 200000, field: 'business', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'acct_phd_controller', name: 'Corporate Controller', major: 'Accounting', degreeLevel: 'phd', pay: 180000, field: 'business', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'acct_phd_partner', name: 'Accounting Firm Partner', major: 'Accounting', degreeLevel: 'phd', pay: 210000, field: 'business', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'acct_phd_director_internal_audit', name: 'Director of Internal Audit', major: 'Accounting', degreeLevel: 'phd', pay: 175000, field: 'business', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'acct_phd_professor', name: 'Accounting Professor', major: 'Accounting', degreeLevel: 'phd', pay: 145000, field: 'education', minYearsExperience: 7, seniority: 'senior' })
        ]
    },
    'Economics': {
        bachelors: [
            registerConfiguredJob({ id: 'econ_bachelor_research_assistant', name: 'Research Assistant (Economics)', major: 'Economics', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'econ_bachelor_jr_data_analyst', name: 'Junior Data Analyst', major: 'Economics', degreeLevel: 'bachelors', pay: 60000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'econ_bachelor_market_research', name: 'Market Research Analyst', major: 'Economics', degreeLevel: 'bachelors', pay: 58000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'econ_bachelor_policy_analyst', name: 'Policy Analyst (Entry-Level)', major: 'Economics', degreeLevel: 'bachelors', pay: 57000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'econ_bachelor_consultant', name: 'Economic Consultant (Junior)', major: 'Economics', degreeLevel: 'bachelors', pay: 63000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'econ_masters_economist', name: 'Economist (Corporate/Gov)', major: 'Economics', degreeLevel: 'masters', pay: 105000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'econ_masters_senior_data_analyst', name: 'Senior Data Analyst (Economics)', major: 'Economics', degreeLevel: 'masters', pay: 95000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'econ_masters_policy_advisor', name: 'Policy Advisor', major: 'Economics', degreeLevel: 'masters', pay: 110000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'econ_masters_pricing_strategist', name: 'Pricing Strategist', major: 'Economics', degreeLevel: 'masters', pay: 100000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'econ_masters_consultant_mid', name: 'Economic Consultant (Mid-Level)', major: 'Economics', degreeLevel: 'masters', pay: 115000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'econ_masters_forecasting', name: 'Forecasting Analyst', major: 'Economics', degreeLevel: 'masters', pay: 98000, field: 'business', minYearsExperience: 4, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'econ_phd_senior_economist', name: 'Senior Economist', major: 'Economics', degreeLevel: 'phd', pay: 165000, field: 'business', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'econ_phd_chief_economist', name: 'Chief Economist', major: 'Economics', degreeLevel: 'phd', pay: 190000, field: 'business', minYearsExperience: 9, seniority: 'executive' }),
            registerConfiguredJob({ id: 'econ_phd_professor', name: 'Tenured Economics Professor', major: 'Economics', degreeLevel: 'phd', pay: 150000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'econ_phd_director_research', name: 'Director of Economic Research', major: 'Economics', degreeLevel: 'phd', pay: 180000, field: 'business', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'econ_phd_policy_director', name: 'Policy Director (Think Tank)', major: 'Economics', degreeLevel: 'phd', pay: 170000, field: 'business', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'econ_phd_central_bank', name: 'Central Bank Economist (Senior)', major: 'Economics', degreeLevel: 'phd', pay: 185000, field: 'business', minYearsExperience: 9, seniority: 'senior' })
        ]
    },
    'Marketing': {
        bachelors: [
            registerConfiguredJob({ id: 'mkt_bachelor_coordinator', name: 'Marketing Coordinator', major: 'Marketing', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'mkt_bachelor_social_media', name: 'Social Media Manager', major: 'Marketing', degreeLevel: 'bachelors', pay: 54000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'mkt_bachelor_content_creator', name: 'Content Creator / Copywriter', major: 'Marketing', degreeLevel: 'bachelors', pay: 50000, field: 'business', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'mkt_bachelor_brand_assistant', name: 'Brand Assistant', major: 'Marketing', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'mkt_bachelor_sales_marketing', name: 'Sales & Marketing Representative', major: 'Marketing', degreeLevel: 'bachelors', pay: 50000, field: 'business', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'mkt_bachelor_seo_assistant', name: 'SEO/SEM Assistant', major: 'Marketing', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'mkt_masters_manager', name: 'Marketing Manager', major: 'Marketing', degreeLevel: 'masters', pay: 98000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'mkt_masters_brand_manager', name: 'Brand Manager', major: 'Marketing', degreeLevel: 'masters', pay: 105000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'mkt_masters_growth_marketer', name: 'Growth Marketer', major: 'Marketing', degreeLevel: 'masters', pay: 102000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'mkt_masters_product_marketing', name: 'Product Marketing Manager', major: 'Marketing', degreeLevel: 'masters', pay: 110000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'mkt_masters_digital_strategy', name: 'Digital Strategy Lead', major: 'Marketing', degreeLevel: 'masters', pay: 115000, field: 'business', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'mkt_masters_campaign_manager', name: 'Campaign Manager', major: 'Marketing', degreeLevel: 'masters', pay: 100000, field: 'business', minYearsExperience: 4, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'mkt_phd_cmo', name: 'Chief Marketing Officer (CMO)', major: 'Marketing', degreeLevel: 'phd', pay: 210000, field: 'business', minYearsExperience: 10, seniority: 'executive' }),
            registerConfiguredJob({ id: 'mkt_phd_vp_brand', name: 'VP of Brand', major: 'Marketing', degreeLevel: 'phd', pay: 190000, field: 'business', minYearsExperience: 9, seniority: 'executive' }),
            registerConfiguredJob({ id: 'mkt_phd_professor', name: 'Marketing Professor', major: 'Marketing', degreeLevel: 'phd', pay: 140000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'mkt_phd_consumer_insights', name: 'Director of Consumer Insights', major: 'Marketing', degreeLevel: 'phd', pay: 175000, field: 'business', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'mkt_phd_head_research', name: 'Head of Market Research', major: 'Marketing', degreeLevel: 'phd', pay: 170000, field: 'business', minYearsExperience: 8, seniority: 'senior' })
        ]
    },
    'Nursing': {
        bachelors: [
            registerConfiguredJob({ id: 'nurse_bachelor_rn', name: 'Registered Nurse (Staff RN)', major: 'Nursing', degreeLevel: 'bachelors', pay: 72000, field: 'medical', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'nurse_bachelor_clinic', name: 'Clinic Nurse', major: 'Nursing', degreeLevel: 'bachelors', pay: 68000, field: 'medical', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'nurse_bachelor_school', name: 'School Nurse', major: 'Nursing', degreeLevel: 'bachelors', pay: 65000, field: 'medical', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'nurse_bachelor_home_health', name: 'Home Health Nurse', major: 'Nursing', degreeLevel: 'bachelors', pay: 66000, field: 'medical', minYearsExperience: 1, maxYearsExperience: 4, seniority: 'entry' }),
            registerConfiguredJob({ id: 'nurse_bachelor_charge', name: 'Charge Nurse (Early)', major: 'Nursing', degreeLevel: 'bachelors', pay: 75000, field: 'medical', minYearsExperience: 2, maxYearsExperience: 4, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'nurse_masters_np', name: 'Nurse Practitioner', major: 'Nursing', degreeLevel: 'masters', pay: 115000, field: 'medical', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'nurse_masters_educator', name: 'Nurse Educator', major: 'Nursing', degreeLevel: 'masters', pay: 95000, field: 'medical', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'nurse_masters_manager', name: 'Nurse Manager', major: 'Nursing', degreeLevel: 'masters', pay: 105000, field: 'medical', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'nurse_masters_cns', name: 'Clinical Nurse Specialist', major: 'Nursing', degreeLevel: 'masters', pay: 110000, field: 'medical', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'nurse_masters_director_unit', name: 'Director of Nursing (Unit)', major: 'Nursing', degreeLevel: 'masters', pay: 120000, field: 'medical', minYearsExperience: 5, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'nurse_phd_cno', name: 'Chief Nursing Officer (CNO)', major: 'Nursing', degreeLevel: 'phd', pay: 190000, field: 'medical', minYearsExperience: 9, seniority: 'executive' }),
            registerConfiguredJob({ id: 'nurse_phd_professor', name: 'Nursing Professor', major: 'Nursing', degreeLevel: 'phd', pay: 140000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'nurse_phd_director_research', name: 'Director of Clinical Research (Nursing)', major: 'Nursing', degreeLevel: 'phd', pay: 165000, field: 'medical', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'nurse_phd_policy_leader', name: 'Healthcare Policy Leader (Nursing)', major: 'Nursing', degreeLevel: 'phd', pay: 175000, field: 'medical', minYearsExperience: 8, seniority: 'senior' })
        ]
    },
    'Engineering': {
        bachelors: [
            registerConfiguredJob({ id: 'eng_bachelor_jr_mechanical', name: 'Junior Mechanical Engineer', major: 'Engineering', degreeLevel: 'bachelors', pay: 70000, field: 'engineering', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'eng_bachelor_jr_civil', name: 'Junior Civil Engineer', major: 'Engineering', degreeLevel: 'bachelors', pay: 68000, field: 'engineering', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'eng_bachelor_jr_electrical', name: 'Junior Electrical Engineer', major: 'Engineering', degreeLevel: 'bachelors', pay: 70000, field: 'engineering', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'eng_bachelor_manufacturing', name: 'Manufacturing Engineer', major: 'Engineering', degreeLevel: 'bachelors', pay: 72000, field: 'engineering', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'eng_bachelor_project_engineer', name: 'Project Engineer', major: 'Engineering', degreeLevel: 'bachelors', pay: 74000, field: 'engineering', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'eng_bachelor_quality_engineer', name: 'Quality Engineer', major: 'Engineering', degreeLevel: 'bachelors', pay: 70000, field: 'engineering', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'eng_masters_senior_engineer', name: 'Senior Engineer', major: 'Engineering', degreeLevel: 'masters', pay: 115000, field: 'engineering', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'eng_masters_design_lead', name: 'Design Engineer Lead', major: 'Engineering', degreeLevel: 'masters', pay: 120000, field: 'engineering', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'eng_masters_systems_engineer', name: 'Systems Engineer', major: 'Engineering', degreeLevel: 'masters', pay: 118000, field: 'engineering', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'eng_masters_rd_engineer', name: 'R&D Engineer', major: 'Engineering', degreeLevel: 'masters', pay: 125000, field: 'engineering', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'eng_masters_project_manager', name: 'Engineering Project Manager', major: 'Engineering', degreeLevel: 'masters', pay: 125000, field: 'engineering', minYearsExperience: 5, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'eng_phd_chief_engineer', name: 'Chief Engineer', major: 'Engineering', degreeLevel: 'phd', pay: 200000, field: 'engineering', minYearsExperience: 9, seniority: 'executive' }),
            registerConfiguredJob({ id: 'eng_phd_engineering_director', name: 'Engineering Director', major: 'Engineering', degreeLevel: 'phd', pay: 190000, field: 'engineering', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'eng_phd_rd_director', name: 'R&D Director', major: 'Engineering', degreeLevel: 'phd', pay: 195000, field: 'engineering', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'eng_phd_professor', name: 'University Professor (Engineering)', major: 'Engineering', degreeLevel: 'phd', pay: 145000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'eng_phd_principal_scientist', name: 'Principal Scientist / Principal Engineer', major: 'Engineering', degreeLevel: 'phd', pay: 185000, field: 'engineering', minYearsExperience: 8, seniority: 'senior' })
        ]
    },
    'Education': {
        bachelors: [
            registerConfiguredJob({ id: 'edu_bachelor_elem_teacher', name: 'Elementary School Teacher', major: 'Education', degreeLevel: 'bachelors', pay: 52000, field: 'education', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'edu_bachelor_middle_teacher', name: 'Middle School Teacher', major: 'Education', degreeLevel: 'bachelors', pay: 54000, field: 'education', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'edu_bachelor_high_teacher', name: 'High School Teacher', major: 'Education', degreeLevel: 'bachelors', pay: 56000, field: 'education', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'edu_bachelor_ta', name: 'Teaching Assistant', major: 'Education', degreeLevel: 'bachelors', pay: 40000, field: 'education', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'edu_bachelor_special_ed', name: 'Special Education Teacher', major: 'Education', degreeLevel: 'bachelors', pay: 58000, field: 'education', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'edu_masters_instructional_coach', name: 'Instructional Coach', major: 'Education', degreeLevel: 'masters', pay: 75000, field: 'education', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'edu_masters_curriculum_dev', name: 'Curriculum Developer', major: 'Education', degreeLevel: 'masters', pay: 80000, field: 'education', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'edu_masters_school_counselor', name: 'School Counselor', major: 'Education', degreeLevel: 'masters', pay: 78000, field: 'education', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'edu_masters_assistant_principal', name: 'Assistant Principal', major: 'Education', degreeLevel: 'masters', pay: 90000, field: 'education', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'edu_masters_program_manager', name: 'Education Program Manager', major: 'Education', degreeLevel: 'masters', pay: 85000, field: 'education', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'edu_masters_department_chair', name: 'Department Chair', major: 'Education', degreeLevel: 'masters', pay: 88000, field: 'education', minYearsExperience: 5, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'edu_phd_principal', name: 'Principal', major: 'Education', degreeLevel: 'phd', pay: 120000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'edu_phd_district_admin', name: 'School District Administrator', major: 'Education', degreeLevel: 'phd', pay: 140000, field: 'education', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'edu_phd_dean', name: 'Dean (Education Program)', major: 'Education', degreeLevel: 'phd', pay: 150000, field: 'education', minYearsExperience: 9, seniority: 'senior' }),
            registerConfiguredJob({ id: 'edu_phd_professor', name: 'Education Professor', major: 'Education', degreeLevel: 'phd', pay: 135000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'edu_phd_director_curriculum', name: 'Director of Curriculum and Instruction', major: 'Education', degreeLevel: 'phd', pay: 145000, field: 'education', minYearsExperience: 9, seniority: 'senior' })
        ]
    },
    'Psychology': {
        bachelors: [
            registerConfiguredJob({ id: 'psy_bachelor_case_manager', name: 'Case Manager', major: 'Psychology', degreeLevel: 'bachelors', pay: 48000, field: 'medical', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'psy_bachelor_behavior_tech', name: 'Behavioral Health Technician', major: 'Psychology', degreeLevel: 'bachelors', pay: 46000, field: 'medical', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'psy_bachelor_support_worker', name: 'Mental Health Support Worker', major: 'Psychology', degreeLevel: 'bachelors', pay: 45000, field: 'medical', minYearsExperience: 0, maxYearsExperience: 3, seniority: 'entry' }),
            registerConfiguredJob({ id: 'psy_bachelor_research_assistant', name: 'Research Assistant (Psychology)', major: 'Psychology', degreeLevel: 'bachelors', pay: 48000, field: 'education', minYearsExperience: 0, maxYearsExperience: 2, seniority: 'entry' }),
            registerConfiguredJob({ id: 'psy_bachelor_hr_specialist', name: 'HR Specialist / Recruiter', major: 'Psychology', degreeLevel: 'bachelors', pay: 52000, field: 'business', minYearsExperience: 1, maxYearsExperience: 3, seniority: 'entry' })
        ],
        masters: [
            registerConfiguredJob({ id: 'psy_masters_therapist', name: 'Licensed Therapist / Counselor', major: 'Psychology', degreeLevel: 'masters', pay: 85000, field: 'medical', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'psy_masters_school_psych', name: 'School Psychologist', major: 'Psychology', degreeLevel: 'masters', pay: 90000, field: 'education', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'psy_masters_org_consultant', name: 'Organizational Consultant', major: 'Psychology', degreeLevel: 'masters', pay: 95000, field: 'business', minYearsExperience: 4, seniority: 'mid' }),
            registerConfiguredJob({ id: 'psy_masters_clinical_supervisor', name: 'Clinical Supervisor', major: 'Psychology', degreeLevel: 'masters', pay: 98000, field: 'medical', minYearsExperience: 5, seniority: 'mid' }),
            registerConfiguredJob({ id: 'psy_masters_program_director', name: 'Mental Health Program Director', major: 'Psychology', degreeLevel: 'masters', pay: 100000, field: 'medical', minYearsExperience: 5, seniority: 'mid' })
        ],
        phd: [
            registerConfiguredJob({ id: 'psy_phd_clinical_psychologist', name: 'Clinical Psychologist', major: 'Psychology', degreeLevel: 'phd', pay: 150000, field: 'medical', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'psy_phd_director_services', name: 'Director of Psychology Services', major: 'Psychology', degreeLevel: 'phd', pay: 165000, field: 'medical', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'psy_phd_professor', name: 'Psychology Professor', major: 'Psychology', degreeLevel: 'phd', pay: 135000, field: 'education', minYearsExperience: 7, seniority: 'senior' }),
            registerConfiguredJob({ id: 'psy_phd_research_director', name: 'Research Director (Behavioral Science)', major: 'Psychology', degreeLevel: 'phd', pay: 160000, field: 'medical', minYearsExperience: 8, seniority: 'senior' }),
            registerConfiguredJob({ id: 'psy_phd_chief_behavior_officer', name: 'Chief Behavioral Officer', major: 'Psychology', degreeLevel: 'phd', pay: 185000, field: 'business', minYearsExperience: 9, seniority: 'executive' })
        ]
    }
};

function isLowEducationLevel(level) {
    return LOW_EDUCATION_LEVELS.has(level || 'none');
}

function getYearsExperienceForMajor(major) {
    if (!major) return 0;
    return gameState.experienceByField[major] || 0;
}

function getEffectiveFieldExperience(major) {
    if (!major) return 0;
    let fieldYears = getYearsExperienceForMajor(major);
    if (gameState.career && gameState.career.major === major) {
        const tenure = Math.max(0, gameState.age - (gameState.career.startAge || gameState.age));
        fieldYears = Math.max(fieldYears, tenure);
    }
    return fieldYears;
}

function getEligibleDegreeTiers(highestDegree, yearsExperienceInField = 0) {
    const tiers = ['none'];
    const rank = getEducationRank(highestDegree);
    // include all tiers up to and including current degree so lower-education jobs stay available
    if (rank >= getEducationRank('high_school')) tiers.push('high_school');
    if (rank >= getEducationRank('associates')) tiers.push('associates');
    if (rank >= getEducationRank('trade_school')) tiers.push('trade_school');
    if (rank >= getEducationRank('bachelors')) tiers.push('bachelors');
    if (rank >= getEducationRank('masters')) tiers.push('masters');
    if (rank >= getEducationRank('phd')) tiers.push('phd');

    const promoMap = DEGREE_PROMOTION_THRESHOLDS[highestDegree];
    if (promoMap) {
        Object.entries(promoMap).forEach(([promotionTier, threshold]) => {
            if (yearsExperienceInField >= threshold && !tiers.includes(promotionTier)) {
                tiers.push(promotionTier);
            }
        });
    }
    return tiers;
}

function getAvailableJobs({ major, highestDegree, yearsExperienceInField }) {
    if (!major || !JOB_CONFIG[major]) {
        log(`No configured jobs for major: ${major}`);
        return [];
    }
    const tiers = getEligibleDegreeTiers(highestDegree, yearsExperienceInField);
    if (tiers.length === 0) {
        return [];
    }
    const allowedDegrees = new Set(tiers);
    let jobs = [];
    tiers.forEach(tier => {
        if (JOB_CONFIG[major][tier]) {
            jobs = jobs.concat(JOB_CONFIG[major][tier]);
        }
    });
    
    const filtered = jobs.filter(job => {
        if (!allowedDegrees.has(job.degreeLevel)) {
            return false;
        }
        if (job.major && job.major !== major) {
            return false;
        }
        if (yearsExperienceInField < job.minYearsExperience) {
            return false;
        }
        if (job.maxYearsExperience !== null && yearsExperienceInField > job.maxYearsExperience) {
            return false;
        }
        return true;
    });
    
    log(`getAvailableJobs -> ${filtered.length} jobs for ${major} (${highestDegree}, ${yearsExperienceInField} yrs)`);
    return filtered;
}

function logJobExamplesForVerification() {
    log('Job Example - Finance Bachelor 1yr', getAvailableJobs({ major: 'Finance', highestDegree: 'bachelors', yearsExperienceInField: 1 }));
    log('Job Example - Computer Science Master 5yrs', getAvailableJobs({ major: 'Computer Science', highestDegree: 'masters', yearsExperienceInField: 5 }));
    log('Job Example - Nursing PhD 10yrs', getAvailableJobs({ major: 'Nursing', highestDegree: 'phd', yearsExperienceInField: 10 }));
}

logJobExamplesForVerification();

// Careers with proper requirements
const careers = {
    // Kid jobs
    lemonade_stand: {
        name: 'Lemonade Stand',
        type: 'hourly',
        pay: 5,
        hoursPerWeek: 2,
        minAge: 7,
        maxAge: 18,
        field: 'youth',
        requirements: { level: 'none' }
    },
    paper_route: {
        name: 'Paper Route',
        type: 'hourly',
        pay: 8,
        hoursPerWeek: 6,
        minAge: 7,
        maxAge: 18,
        field: 'youth',
        requirements: { level: 'none' }
    },
    tutor: {
        name: 'Tutor',
        type: 'hourly',
        pay: 15,
        hoursPerWeek: 8,
        minAge: 14,
        maxAge: 18,
        field: 'youth_academic',
        requirements: { level: 'none' }
    },
    babysitter: {
        name: 'Babysitter',
        type: 'hourly',
        pay: 12,
        hoursPerWeek: 6,
        minAge: 13,
        maxAge: 18,
        field: 'youth_academic',
        requirements: { level: 'none' }
    },
    
    // Entry level service/gig
    cashier: {
        name: 'Cashier',
        type: 'hourly',
        pay: 15,
        hoursPerWeek: 35,
        minAge: 16,
        maxAge: 100,
        field: 'service',
        requirements: { level: 'high_school' }
    },
    waiter: {
        name: 'Waiter',
        type: 'hourly',
        pay: 12,
        hoursPerWeek: 30,
        minAge: 16,
        maxAge: 100,
        field: 'service',
        requirements: { level: 'high_school' }
    },
    barista: {
        name: 'Barista',
        type: 'hourly',
        pay: 14,
        hoursPerWeek: 32,
        minAge: 16,
        maxAge: 60,
        field: 'service',
        requirements: { level: 'high_school' }
    },
    
    // Trade jobs
    electrician: {
        name: 'Electrician',
        type: 'salary',
        pay: 60000,
        minAge: 20,
        maxAge: 70,
        field: 'trade',
        requirements: { level: 'trade_school' }
    },
    plumber: {
        name: 'Plumber',
        type: 'salary',
        pay: 55000,
        minAge: 20,
        maxAge: 70,
        field: 'trade',
        requirements: { level: 'trade_school' }
    },
    hvac_specialist: {
        name: 'HVAC Specialist',
        type: 'salary',
        pay: 58000,
        minAge: 20,
        maxAge: 70,
        field: 'trade',
        requirements: { level: 'trade_school' }
    },
    
    // Degree required (medical, education, tech)
    nurse: {
        name: 'Nurse',
        type: 'salary',
        pay: 70000,
        minAge: 22,
        maxAge: 70,
        field: 'medical',
        requirements: { level: 'bachelors', major: 'Nursing' }
    },
    teacher: {
        name: 'Teacher',
        type: 'salary',
        pay: 50000,
        minAge: 22,
        maxAge: 70,
        field: 'education',
        requirements: { level: 'bachelors', major: 'Education' }
    },
    software_engineer: {
        name: 'Software Engineer',
        type: 'salary',
        pay: 110000,
        minAge: 22,
        maxAge: 70,
        field: 'tech',
        requirements: { level: 'bachelors', major: ['Computer Science', 'Software Engineering'] }
    },
    systems_analyst: {
        name: 'Systems Analyst',
        type: 'salary',
        pay: 90000,
        minAge: 22,
        maxAge: 70,
        field: 'tech',
        requirements: { level: 'bachelors', major: ['Computer Science', 'Engineering'] }
    },
    mechanical_engineer: {
        name: 'Mechanical Engineer',
        type: 'salary',
        pay: 95000,
        minAge: 22,
        maxAge: 70,
        field: 'engineering',
        requirements: { level: 'bachelors', major: 'Engineering' }
    },
    
    // Business heavy paths
    accountant: {
        name: 'Accountant',
        type: 'salary',
        pay: 75000,
        minAge: 22,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: 'Accounting' }
    },
    financial_analyst: {
        name: 'Financial Analyst',
        type: 'salary',
        pay: 85000,
        minAge: 22,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Finance', 'Economics'] }
    },
    investment_banker: {
        name: 'Investment Banker',
        type: 'salary',
        pay: 150000,
        minAge: 23,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Finance', 'Economics', 'Business Administration'] }
    },
    marketing_manager: {
        name: 'Marketing Manager',
        type: 'salary',
        pay: 90000,
        minAge: 22,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Marketing', 'Business Administration'] }
    },
    operations_manager: {
        name: 'Operations Manager',
        type: 'salary',
        pay: 95000,
        minAge: 24,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Business Administration', 'Economics'] }
    },
    strategy_consultant: {
        name: 'Strategy Consultant',
        type: 'salary',
        pay: 115000,
        minAge: 24,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Economics', 'Business Administration'] }
    },
    financial_planner: {
        name: 'Financial Planner',
        type: 'salary',
        pay: 80000,
        minAge: 22,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Finance', 'Economics', 'Accounting'] }
    },
    hr_manager: {
        name: 'HR Manager',
        type: 'salary',
        pay: 85000,
        minAge: 24,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'bachelors', major: ['Business Administration', 'Psychology'] }
    },
    economist: {
        name: 'Economic Researcher',
        type: 'salary',
        pay: 105000,
        minAge: 24,
        maxAge: 70,
        field: 'business',
        requirements: { level: 'masters', major: 'Economics' }
    },
    mental_health_counselor: {
        name: 'Mental Health Counselor',
        type: 'salary',
        pay: 65000,
        minAge: 24,
        maxAge: 70,
        field: 'medical',
        requirements: { level: 'masters', major: 'Psychology' }
    },
    
    doctor: {
        name: 'Doctor',
        type: 'salary',
        pay: 250000,
        minAge: 28,
        maxAge: 75,
        field: 'medical',
        requirements: { level: 'phd' }
    }
};

const stockUniverseData = [
    { ticker: 'AAPL', name: 'Apple', basePrice: 180, risk: 'medium' },
    { ticker: 'MSFT', name: 'Microsoft', basePrice: 330, risk: 'medium' },
    { ticker: 'TSLA', name: 'Tesla', basePrice: 240, risk: 'high' },
    { ticker: 'AMZN', name: 'Amazon', basePrice: 150, risk: 'medium' },
    { ticker: 'NFLX', name: 'Netflix', basePrice: 410, risk: 'high' },
    { ticker: 'SPY', name: 'S&P 500 ETF', basePrice: 450, risk: 'low' },
    { ticker: 'VTI', name: 'Total Market ETF', basePrice: 230, risk: 'low' },
    { ticker: 'HYPEX', name: 'HypeX Labs', basePrice: 35, risk: 'bullish' }
];

const lifeDecisionEvents = [
    {
        id: 'career_switch_offer',
        title: 'Hot Startup Offer',
        description: 'A recruiter wants you to join a fast-moving startup. Higher salary but more stress.',
        category: 'career',
        minAge: 20,
        maxAge: 45,
        probability: 0.25,
        choices: [
            {
                id: 'switch',
                text: 'Switch jobs for growth',
                effects: [
                    { type: 'money', amount: 4000 },
                    { type: 'happiness', amount: -5 },
                    { type: 'flag', setTrue: 'recent_job_switch' }
                ]
            },
            {
                id: 'stay',
                text: 'Stay for stability',
                effects: [
                    { type: 'happiness', amount: 4 },
                    { type: 'flag', setFalse: 'recent_job_switch' }
                ]
            }
        ]
    },
    {
        id: 'rental_property',
        title: 'Rental Property Pitch',
        description: 'A friend invites you to co-invest in a duplex in a growing neighborhood.',
        category: 'finance',
        minAge: 23,
        maxAge: 60,
        probability: 0.2,
        choices: [
            {
                id: 'invest_now',
                text: 'Invest $10,000',
                effects: [
                    { type: 'money', amount: -10000 },
                    { type: 'flag', setTrue: 'owns_rental_property' },
                    { type: 'happiness', amount: 3 }
                ]
            },
            {
                id: 'pass',
                text: 'Pass on the deal',
                effects: [
                    { type: 'happiness', amount: -1 }
                ]
            }
        ]
    },
    {
        id: 'bullish_stock',
        title: 'Bullish Stock Alert',
        description: 'Analysts call HYPEX a “strong buy.” It is volatile but hyped everywhere.',
        category: 'finance',
        minAge: 21,
        probability: 0.15,
        choices: [
            {
                id: 'buy_hypex',
                text: 'Invest $2,000 in HYPEX',
                effects: [
                    { type: 'investment', ticker: 'HYPEX', amount: 2000, risk: 'bullish' }
                ]
            },
            {
                id: 'skip_hypex',
                text: 'Skip this',
                effects: [
                    { type: 'happiness', amount: 1 }
                ]
            }
        ]
    },
    {
        id: 'move_in_partner',
        title: 'Move In Together?',
        description: 'Your partner asks if you’re ready to move in together.',
        category: 'relationships',
        minAge: 20,
        probability: 0.2,
        requiresRelationshipType: 'romantic',
        choices: [
            {
                id: 'move_in_yes',
                text: 'Move in',
                effects: [
                    { type: 'relationship', targetType: 'romantic', closeness: 12, happiness: 6 },
                    { type: 'money', amount: 2000 },
                    { type: 'flag', setTrue: 'living_with_partner' }
                ]
            },
            {
                id: 'move_in_not_yet',
                text: 'Not yet',
                effects: [
                    { type: 'relationship', targetType: 'romantic', closeness: -8, happiness: -4 }
                ]
            }
        ]
    },
    {
        id: 'friend_neglected',
        title: 'Friend Feels Neglected',
        description: 'Alex tells you they miss hanging out like you used to.',
        category: 'relationships',
        probability: 0.25,
        choices: [
            {
                id: 'plan_day',
                text: 'Plan a hangout ($150)',
                effects: [
                    { type: 'money', amount: -150 },
                    { type: 'relationship', targetType: 'friend', closeness: 8, happiness: 4 }
                ]
            },
            {
                id: 'stay_busy',
                text: 'Stay focused on work',
                effects: [
                    { type: 'relationship', targetType: 'friend', closeness: -10 }
                ]
            }
        ]
    },
    {
        id: 'expensive_trip',
        title: 'Expensive Trip Abroad',
        description: 'Friends invite you to celebrate overseas on a bucket-list trip.',
        category: 'lifestyle',
        probability: 0.3,
        choices: [
            {
                id: 'take_trip',
                text: 'Go on the trip ($3,000)',
                effects: [
                    { type: 'money', amount: -3000 },
                    { type: 'happiness', amount: 9 }
                ]
            },
            {
                id: 'skip_trip',
                text: 'Stay home and save',
                effects: [
                    { type: 'happiness', amount: -2 }
                ]
            }
        ]
    },
    {
        id: 'ai_skill_sprint',
        title: 'AI Skill Sprint Invite',
        description: 'Nova flags an immersive cohort focused on automation and AI strategy. It could sharpen your edge.',
        category: 'career',
        minAge: 19,
        probability: 0.35,
        requiresCareer: true,
        requiresCash: 1200,
        choices: [
            {
                id: 'join_skill_lab',
                text: 'Join ($1,200)',
                effects: [
                    { type: 'money', amount: -1200 },
                    { type: 'experience', years: 1, field: 'current' },
                    { type: 'happiness', amount: 2 }
                ]
            },
            {
                id: 'skip_skill_lab',
                text: 'Pass for now',
                effects: [
                    { type: 'happiness', amount: -2 }
                ]
            }
        ]
    },
    {
        id: 'ai_retirement_sync',
        title: 'Nova: Future-Proof Move',
        description: 'Your AI wants to route cash into a tax-advantaged account before lifestyle creep hits.',
        category: 'finance',
        minAge: 25,
        probability: 0.4,
        requiresCash: 2000,
        choices: [
            {
                id: 'fund_retirement_now',
                text: 'Shift $2,000 into IRA',
                effects: [
                    { type: 'retirement', amount: 2000 }
                ]
            },
            {
                id: 'stay_liquid',
                text: 'Stay liquid',
                effects: [
                    { type: 'happiness', amount: 1 }
                ]
            }
        ]
    },
    {
        id: 'ai_wellness_reset',
        title: 'AI Recovery Sprint',
        description: 'Nova notices your happiness dipping. A recharge could keep burnout at bay.',
        category: 'wellness',
        minAge: 18,
        probability: 0.4,
        requiresHappinessBelow: 55,
        choices: [
            {
                id: 'book_retreat',
                text: 'Book a solo recharge ($600)',
                effects: [
                    { type: 'money', amount: -600 },
                    { type: 'happiness', amount: 10 }
                ]
            },
            {
                id: 'grind_through',
                text: 'Power through the grind',
                effects: [
                    { type: 'experience', years: 1, field: 'current' },
                    { type: 'happiness', amount: -4 }
                ]
            }
        ]
    }
];

const romanticNamePool = ['Avery','Jordan','Parker','Taylor','Riley','Casey','Morgan','Skyler','Dakota','Emerson','Quinn','Hayden'];
const romanticTraits = ['ambitious','creative','calm','adventurous','supportive','chaotic in a fun way'];

const aiPulseMoments = [
    {
        id: 'cash_drag_alert',
        minAge: 18,
        requiresCash: 1500,
        probability: 0.6,
        title: () => 'Nova Signal: Deploy Idle Cash',
        description: () => `You have ${formatMoney(gameState.cash)} sitting in cash. Nova wants to auto-deploy some into a broad market ETF.`,
        choices: [
            {
                text: 'Auto-invest $1,500 into VTI',
                action: () => quickInvest('VTI', 1500)
            },
            {
                text: 'Hold cash for now',
                action: () => {
                    addEvent('You kept a defensive cash stack. Nova will keep watching.');
                    gameState.aiMentor.trust = Math.max(30, (gameState.aiMentor.trust || 60) - 1);
                }
            }
        ]
    },
    {
        id: 'creator_studio_pitch',
        minAge: 21,
        requiresCash: 5000,
        probability: 0.35,
        blockedByFlag: 'creator_studio_launched',
        title: 'Launch a Neon Creator Studio?',
        description: () => 'Nova thinks your skill stack could become a tiny product. A small upfront build could unlock a new income drip.',
        choices: [
            {
                text: 'Fund the build ($4,000)',
                action: () => {
                    if (gameState.cash < 4000) {
                        alert('Not enough cash for this build.');
                        return;
                    }
                    gameState.cash -= 4000;
                    gameState.flags.creator_studio_launched = true;
                    gameState.cash += 1500;
                    gameState.happiness = Math.min(100, gameState.happiness + 6);
                    addEvent('Launched a neon creator studio! First cohort generated $1,500.');
                }
            },
            {
                text: 'Maybe later',
                action: () => addEvent('You saved the concept for later.')
            }
        ]
    },
    {
        id: 'stability_check',
        minAge: 22,
        probability: 0.45,
        predicate: () => gameState.income > 0 && gameState.expenses > gameState.income,
        title: 'Nova Check-In: Lifestyle Surge',
        description: () => 'Expenses outpaced income last cycle. Nova suggests either auditing subscriptions or doubling down on income.',
        choices: [
            {
                text: 'Run an expense audit',
                action: () => {
                    gameState.cash += 800;
                    addEvent('You slashed unused subscriptions and freed up $800 this year.');
                }
            },
            {
                text: 'Go on an income sprint',
                action: () => {
                    gameState.workExperience += 1;
                    gameState.happiness = Math.max(0, gameState.happiness - 3);
                    addEvent('You pushed for a raise and logged more hours. Nova will monitor burnout.');
                }
            }
        ]
    }
];

function initializeStockMarket() {
    gameState.stockUniverse = stockUniverseData.map(stock => ({
        ...stock,
        price: +(stock.basePrice * (0.9 + Math.random() * 0.2)).toFixed(2)
    }));
}

function refreshStockMarket() {
    gameState.stockUniverse = gameState.stockUniverse.map(stock => ({
        ...stock,
        price: +(stock.basePrice * (0.9 + Math.random() * 0.2)).toFixed(2)
    }));
}

function simulateReturn(risk) {
    let mean = 0.06;
    let variance = 0.03;
    if (risk === 'low') {
        mean = 0.045;
        variance = 0.02;
    } else if (risk === 'high') {
        mean = 0.075;
        variance = 0.035;
    } else if (risk === 'bullish') {
        mean = 0.09;
        variance = 0.04;
    }
    const random = (Math.random() - 0.5) * variance * 2;
    const value = Math.max(-0.05, Math.min(0.12, mean + random));
    return value;
}

function quickInvest(ticker, amount = 1000) {
    buyStock(ticker, amount);
}

function buyStock(ticker, amount) {
    const stock = gameState.stockUniverse.find(s => s.ticker === ticker);
    if (!stock) {
        alert('Stock not found');
        return;
    }
    if (amount > gameState.cash) {
        alert('Not enough cash to invest');
        return;
    }
    const shares = Math.floor(amount / stock.price);
    if (shares <= 0) {
        alert('Investment too small for even 1 share');
        return;
    }
    gameState.cash -= shares * stock.price;
    const existing = gameState.stockPortfolio.find(position => position.ticker === ticker);
    if (existing) {
        const totalShares = existing.shares + shares;
        const newCostBasis = ((existing.averageCost * existing.shares) + (stock.price * shares)) / totalShares;
        existing.shares = totalShares;
        existing.averageCost = newCostBasis;
        existing.currentValue = totalShares * stock.price;
    } else {
        gameState.stockPortfolio.push({
            ticker: ticker,
            name: stock.name,
            risk: stock.risk,
            shares: shares,
            averageCost: stock.price,
            currentValue: shares * stock.price
        });
    }
    addEvent(`Invested in ${ticker}`);
    recordPortfolioSnapshot();
    updateUI();
}

function sellPosition(ticker, percentage = 0.5) {
    const position = gameState.stockPortfolio.find(p => p.ticker === ticker);
    if (!position) {
        alert('No shares owned');
        return;
    }
    const sharesToSell = Math.max(1, Math.floor(position.shares * percentage));
    const stock = gameState.stockUniverse.find(s => s.ticker === ticker) || {price: position.averageCost};
    const proceeds = sharesToSell * stock.price;
    position.shares -= sharesToSell;
    gameState.cash += proceeds;
    position.currentValue = position.shares * stock.price;
    if (position.shares <= 0) {
        gameState.stockPortfolio = gameState.stockPortfolio.filter(p => p.ticker !== ticker);
    }
    addEvent(`Sold ${sharesToSell} shares of ${ticker}`);
    recordPortfolioSnapshot();
    updateUI();
}

function updateStockPortfolioReturns() {
    gameState.stockPortfolio = gameState.stockPortfolio.map(position => {
        const rate = simulateReturn(position.risk);
        const newValue = Math.max(0, position.currentValue * (1 + rate));
        return {
            ...position,
            currentValue: newValue
        };
    });
    recordPortfolioSnapshot();
}

function logRelationshipMoment(text) {
    gameState.relationshipLog.unshift({
        title: text,
        age: gameState.age
    });
    if (gameState.relationshipLog.length > 8) {
        gameState.relationshipLog.pop();
    }
}

function recordPortfolioSnapshot() {
    const total = gameState.stockPortfolio.reduce((sum, position) => sum + (position.currentValue || 0), 0);
    gameState.portfolioHistory.push({
        value: total,
        label: `Age ${gameState.age}`
    });
    if (gameState.portfolioHistory.length > 24) {
        gameState.portfolioHistory.shift();
    }
}

function shouldTriggerLifeDecision(event) {
    if (event.minAge && gameState.age < event.minAge) return false;
    if (event.maxAge && gameState.age > event.maxAge) return false;
    if (event.requiresCash && gameState.cash < event.requiresCash) return false;
    if (event.requiresNetWorth && gameState.netWorth < event.requiresNetWorth) return false;
    if (event.requiresHappinessBelow && gameState.happiness >= event.requiresHappinessBelow) return false;
    if (event.requiresCareer && !gameState.career) return false;
    if (event.requiresCareerField && (!gameState.career || gameState.career.field !== event.requiresCareerField)) return false;
    if (event.requiresFlag && !gameState.flags[event.requiresFlag]) return false;
    if (event.blockedByFlag && gameState.flags[event.blockedByFlag]) return false;
    if (event.requiresRelationshipType) {
        const hasType = gameState.relationships.some(rel => rel.type === event.requiresRelationshipType && rel.closeness > 30);
        if (!hasType) return false;
    }
    if (event.probability && Math.random() > event.probability) return false;
    return true;
}

function maybeTriggerLifeDecisions() {
    if (gameState.age < 18) return;
    const triggered = lifeDecisionEvents.filter(shouldTriggerLifeDecision);
    if (triggered.length > 0) {
        const event = triggered[Math.floor(Math.random() * triggered.length)];
        enqueueLifeDecision(event);
    }
}

function shouldTriggerAiMoment(moment) {
    if (moment.minAge && gameState.age < moment.minAge) return false;
    if (moment.maxAge && gameState.age > moment.maxAge) return false;
    if (moment.requiresCash && gameState.cash < moment.requiresCash) return false;
    if (moment.requiresNetWorth && gameState.netWorth < moment.requiresNetWorth) return false;
    if (moment.requiresHappinessBelow && gameState.happiness >= moment.requiresHappinessBelow) return false;
    if (moment.requiresFlag && !gameState.flags[moment.requiresFlag]) return false;
    if (moment.blockedByFlag && gameState.flags[moment.blockedByFlag]) return false;
    if (moment.predicate && !moment.predicate()) return false;
    if (moment.probability && Math.random() > moment.probability) return false;
    return true;
}

function maybeTriggerAiMoments() {
    if (gameState.activeLifeEvent) return;
    const triggered = aiPulseMoments.filter(shouldTriggerAiMoment);
    if (triggered.length === 0) return;
    const moment = triggered[Math.floor(Math.random() * triggered.length)];
    triggerAiPulse(moment);
}

function triggerAiPulse(moment) {
    const title = typeof moment.title === 'function' ? moment.title() : moment.title;
    const desc = typeof moment.description === 'function' ? moment.description() : moment.description;
    const choices = moment.choices.map(choice => ({
        text: choice.text,
        disabled: typeof choice.disabled === 'function' ? choice.disabled() : choice.disabled,
        action: () => {
            if (typeof choice.action === 'function') {
                choice.action();
            }
            if (choice.log !== false) {
                addEvent(`${title} - ${choice.text}`);
            }
        }
    }));
    showChoiceModal(title, desc, choices);
}

function enqueueLifeDecision(event) {
    gameState.lifeDecisionQueue.push(event);
    processLifeDecisionQueue();
}

function processLifeDecisionQueue() {
    if (gameState.activeLifeEvent) return;
    const next = gameState.lifeDecisionQueue.shift();
    if (!next) return;
    gameState.activeLifeEvent = next;
    const choices = next.choices.map(choice => ({
        text: choice.text,
        action: () => resolveLifeDecisionChoice(next, choice)
    }));
    showChoiceModal(next.title, next.description, choices);
}

function resolveLifeDecisionChoice(event, choice) {
    choice.effects.forEach(effect => applyLifeDecisionEffect(effect));
    addEvent(`${event.title} - ${choice.text}`);
    gameState.activeLifeEvent = null;
    setTimeout(() => {
        processLifeDecisionQueue();
        updateUI();
    }, 150);
}

function applyLifeDecisionEffect(effect) {
    switch (effect.type) {
        case 'money':
            gameState.cash = Math.max(0, gameState.cash + (effect.amount || 0));
            break;
        case 'happiness':
            gameState.happiness = Math.max(0, Math.min(100, gameState.happiness + (effect.amount || 0)));
            break;
        case 'health':
            gameState.health = Math.max(0, Math.min(100, gameState.health + (effect.amount || 0)));
            break;
        case 'flag':
            if (effect.setTrue) {
                gameState.flags[effect.setTrue] = true;
            }
            if (effect.setFalse) {
                delete gameState.flags[effect.setFalse];
            }
            break;
        case 'relationship':
            if (effect.targetId || effect.targetType) {
                gameState.relationships = gameState.relationships.map(rel => {
                    const matches = effect.targetId ? rel.id === effect.targetId : rel.type === effect.targetType;
                    if (matches) {
                        const closenessDelta = effect.closeness || 0;
                        return {
                            ...rel,
                            closeness: Math.max(0, Math.min(100, rel.closeness + closenessDelta))
                        };
                    }
                    return rel;
                });
                if (effect.happiness) {
                    gameState.happiness = Math.max(0, Math.min(100, gameState.happiness + effect.happiness));
                }
            }
            break;
        case 'investment':
            if (effect.ticker && effect.amount) {
                buyStock(effect.ticker, effect.amount);
            }
            break;
        case 'experience':
            if (effect.years) {
                gameState.workExperience = Math.max(0, gameState.workExperience + effect.years);
                const targetField = effect.field === 'current'
                    ? (gameState.career?.major || gameState.education.major)
                    : effect.field;
                if (targetField) {
                    gameState.experienceByField[targetField] = (gameState.experienceByField[targetField] || 0) + effect.years;
                }
            }
            break;
        case 'retirement':
            depositToRetirement(effect.amount || 0, effect.plan || 'IRA', { silent: effect.silent });
            break;
        default:
            break;
    }
}

const relationshipActionEffects = {
    spend_time: { closeness: 6, happiness: 4, cost: 0, label: 'Spend Time' },
    buy_gift: { closeness: 8, happiness: 5, cost: 200, label: 'Buy Gift' },
    have_talk: { closeness: 4, happiness: 2, cost: 0, label: 'Have Talk' },
    breakup: { closeness: -50, happiness: -12, cost: 0, label: 'Break Up' },
    propose: { closeness: 15, happiness: 10, cost: 500, label: 'Proposed!' }
};

function relationshipAction(id, action) {
    if (action === 'find_new') {
        startNewRomance();
        return;
    }
    const relationship = gameState.relationships.find(rel => rel.id === id);
    if (!relationship) return;
    const effect = relationshipActionEffects[action];
    if (!effect) return;
    if (effect.cost && gameState.cash < effect.cost) {
        alert('Not enough cash for this action');
        return;
    }
    if (effect.cost) {
        gameState.cash -= effect.cost;
    }
    relationship.closeness = Math.max(0, Math.min(100, relationship.closeness + effect.closeness));
    gameState.happiness = Math.max(0, Math.min(100, gameState.happiness + effect.happiness));
    logRelationshipMoment(`${relationship.name}: ${effect.label}`);
    if (action === 'breakup' && relationship.type === 'romantic') {
        relationship.type = 'ex';
        relationship.notes = 'Ended relationship';
    }
    if (action === 'propose' && relationship.type === 'romantic') {
        relationship.type = 'spouse';
        relationship.notes = 'Married';
        relationship.isMarried = true;
    }
    updateUI();
}

function startNewRomance() {
    const name = romanticNamePool[Math.floor(Math.random() * romanticNamePool.length)];
    const trait = romanticTraits[Math.floor(Math.random() * romanticTraits.length)];
    const newRelationship = {
        id: `romantic_${Date.now()}`,
        name,
        type: 'romantic',
        closeness: 55,
        yearsKnown: 0,
        notes: `Met recently (${trait})`
    };
    gameState.relationships.push(newRelationship);
    logRelationshipMoment(`Met ${name}, a new romantic interest`);
    updateUI();
}

const interviewQuestionBank = {
    general: [
        {
            prompt: 'What does it mean to "pay yourself first"?',
            answers: [
                { text: 'Automate savings/investing before spending on anything else', correct: true },
                { text: 'Buy something nice after payday', correct: false },
                { text: 'Pay all debts before saving', correct: false }
            ]
        },
        {
            prompt: 'Why do employers care about an emergency fund?',
            answers: [
                { text: 'It shows you can handle surprise expenses and stay productive', correct: true },
                { text: 'It lets you skip work without notice', correct: false },
                { text: 'It means you never need insurance', correct: false }
            ]
        }
    ],
    business: [
        {
            prompt: 'Which financial statement highlights a company’s profitability for a period?',
            answers: [
                { text: 'Income statement', correct: true },
                { text: 'Balance sheet', correct: false },
                { text: 'Statement of retained earnings', correct: false }
            ]
        },
        {
            prompt: 'Why is discounted cash flow analysis important?',
            answers: [
                { text: 'It values future cash flows in today’s dollars', correct: true },
                { text: 'It records payroll taxes', correct: false },
                { text: 'It only tracks marketing spend', correct: false }
            ]
        }
    ],
    tech: [
        {
            prompt: 'What is the time complexity of binary search on a sorted array?',
            answers: [
                { text: 'O(log n)', correct: true },
                { text: 'O(n)', correct: false },
                { text: 'O(n^2)', correct: false }
            ]
        },
        {
            prompt: 'Why do engineering teams use version control?',
            answers: [
                { text: 'To track changes and collaborate safely on the same codebase', correct: true },
                { text: 'To speed up the CPU', correct: false },
                { text: 'To encrypt compiled binaries', correct: false }
            ]
        }
    ],
    engineering: [
        {
            prompt: 'What does CAD stand for?',
            answers: [
                { text: 'Computer-Aided Design', correct: true },
                { text: 'Critical Analysis Document', correct: false },
                { text: 'Computed Angular Drawings', correct: false }
            ]
        },
        {
            prompt: 'Why do engineers run stress simulations on prototypes?',
            answers: [
                { text: 'To predict how designs behave under load before manufacturing', correct: true },
                { text: 'To satisfy marketing requirements', correct: false },
                { text: 'To avoid writing documentation', correct: false }
            ]
        }
    ],
    medical: [
        {
            prompt: 'What is the first step when you notice a patient’s vitals deteriorating?',
            answers: [
                { text: 'Ensure patient safety and call for assistance', correct: true },
                { text: 'Finish charting before responding', correct: false },
                { text: 'Ignore it unless a doctor arrives', correct: false }
            ]
        },
        {
            prompt: 'Why is hand hygiene emphasized in healthcare interviews?',
            answers: [
                { text: 'It drastically reduces hospital-acquired infections', correct: true },
                { text: 'It replaces using gloves entirely', correct: false },
                { text: 'It keeps paperwork clean', correct: false }
            ]
        }
    ],
    education: [
        {
            prompt: 'What is the goal of formative assessment?',
            answers: [
                { text: 'To adjust instruction in real time based on student understanding', correct: true },
                { text: 'To produce report cards only', correct: false },
                { text: 'To punish late homework', correct: false }
            ]
        },
        {
            prompt: 'How does differentiated instruction help a classroom?',
            answers: [
                { text: 'It tailors learning paths to different readiness levels', correct: true },
                { text: 'It removes the need for lesson plans', correct: false },
                { text: 'It means advanced students teach the class alone', correct: false }
            ]
        }
    ],
    trade: [
        {
            prompt: 'Why do technicians lock out/tag out equipment before repairs?',
            answers: [
                { text: 'To ensure machinery stays de-energized and safe to work on', correct: true },
                { text: 'To speed up production', correct: false },
                { text: 'To keep tools organized', correct: false }
            ]
        },
        {
            prompt: 'What does a GFCI outlet protect against?',
            answers: [
                { text: 'Electrical shock from ground faults', correct: true },
                { text: 'Frozen pipes', correct: false },
                { text: 'Low water pressure', correct: false }
            ]
        }
    ],
    service: [
        {
            prompt: 'What is the first step when handling an upset customer?',
            answers: [
                { text: 'Listen fully and acknowledge their concern', correct: true },
                { text: 'Blame another coworker immediately', correct: false },
                { text: 'Offer a random discount without context', correct: false }
            ]
        },
        {
            prompt: 'Why is upselling after solving a problem risky?',
            answers: [
                { text: 'It can feel insensitive before trust is rebuilt', correct: true },
                { text: 'It is illegal in all states', correct: false },
                { text: 'It always cuts into tips', correct: false }
            ]
        }
    ],
    youth: [
        {
            prompt: 'Where should you set up a lemonade stand to get more sales?',
            answers: [
                { text: 'Where there is steady safe foot traffic', correct: true },
                { text: 'In the middle of the street', correct: false },
                { text: 'Inside a dark garage', correct: false }
            ]
        },
        {
            prompt: 'What is the best way to keep lemonade costs low?',
            answers: [
                { text: 'Make a budget and track supply expenses', correct: true },
                { text: 'Give away every cup for free', correct: false },
                { text: 'Only sell on rainy days', correct: false }
            ]
        }
    ],
    youth_academic: [
        {
            prompt: 'How do you explain fractions to a younger student?',
            answers: [
                { text: 'Use visuals (like slicing pizza) and relate to real-life examples', correct: true },
                { text: 'Tell them to memorize random numbers', correct: false },
                { text: 'Skip fractions until college', correct: false }
            ]
        },
        {
            prompt: 'What should you do if a student is stuck on homework?',
            answers: [
                { text: 'Ask guiding questions to uncover what they already know', correct: true },
                { text: 'Do the assignment for them', correct: false },
                { text: 'Tell them to guess and submit', correct: false }
            ]
        }
    ]
};

// Age-appropriate events
function getAgeAppropriateEvents(age) {
    log(`Getting age-appropriate events for age ${age}`);
    const events = [];
    
    if (
        age >= 5 &&
        age <= 12 &&
        !gameState.career &&
        !gameState.flags.lemonade_active &&
        !gameState.flags.lemonade_disabled &&
        !gameState.flags.paper_route_active &&
        !gameState.flags.paper_route_declined
    ) {
        events.push({
            title: "Lemonade Stand Opportunity",
            desc: "Your neighbor offers to help you set up a lemonade stand. You could make some pocket money!",
            choices: [
                { text: "Start lemonade stand", action: () => { log('Starting lemonade stand'); startYouthGig('lemonade_stand'); } },
                { text: "Maybe later", action: () => { log('Skipped lemonade stand'); } }
            ]
        });
    }
    
    if (
        age >= 10 &&
        age <= 16 &&
        !gameState.career &&
        !gameState.flags.paper_route_active &&
        !gameState.flags.paper_route_declined
    ) {
        events.push({
            title: "Paper Route Available",
            desc: "A paper route is available in your neighborhood. Early morning work, but good pay for a kid!",
            choices: [
                {
                    text: "Take the paper route",
                    action: () => {
                        log('Taking paper route');
                        startYouthGig('paper_route');
                    }
                },
                {
                    text: "Not interested",
                    action: () => {
                        log('Skipped paper route');
                        gameState.flags.paper_route_declined = true;
                    }
                }
            ]
        });
    }
    
    if (age === 14 && gameState.education.highestLevel === 'none') {
        events.push({
            title: "High School Enrollment",
            desc: "It's time to enroll in high school! This is required and free.",
            choices: [
                { text: "Enroll in high school", action: () => { log('Enrolling in high school'); startEducation('high_school'); } }
            ]
        });
    }
    
    if (age === 18 && gameState.education.highestLevel === 'high_school' && !gameState.education.inSchool) {
        events.push({
            title: "Graduation Decision",
            desc: "You've graduated high school! What's next?",
            choices: [
                { text: "Go to college (Bachelors)", action: () => { log('Choosing bachelors'); showMajorSelection(); } },
                { text: "Trade school", action: () => { log('Choosing trade school'); startEducation('trade_school'); } },
                { text: "Associates degree", action: () => { log('Choosing associates'); startEducation('associates'); } },
                { text: "Start working", action: () => { log('Starting work immediately'); } }
            ]
        });
    }
    
    log(`Found ${events.length} events for age ${age}`);
    return events;
}

// Game Functions
function formatMoney(amount) {
    const sign = amount < 0 ? '-$' : '$';
    return sign + Math.abs(amount).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0});
}

function formatPercent(value, decimals = 2) {
    if (!isFinite(value)) return '0%';
    return `${value.toFixed(decimals)}%`;
}

function formatSignedMoney(amount) {
    return amount >= 0 ? `+${formatMoney(amount)}` : formatMoney(amount);
}

function formatSignedPercent(value, decimals = 2) {
    if (!isFinite(value)) return '0%';
    const base = `${Math.abs(value).toFixed(decimals)}%`;
    return value >= 0 ? `+${base}` : `-${base}`;
}

function attemptDevModeUnlock() {
    const input = document.getElementById('devModePassword');
    const value = (input?.value || '').trim().toLowerCase();
    if (value === 'devmode') {
        gameState.groupsSystem.unlocked = true;
        if (!gameState.groupsSystem.selectedGroupId && gameState.groupsSystem.groups.length > 0) {
            gameState.groupsSystem.selectedGroupId = gameState.groupsSystem.groups[0].id;
        }
        addEvent('Developer access granted for Groups.');
        renderGroupsTab();
        updateUI();
    } else {
        alert('Incorrect password. Try again or contact an organizer.');
    }
}

function createGroupFromPrompt() {
    if (!gameState.groupsSystem.unlocked) {
        alert('Unlock DevMode first.');
        return;
    }
    const name = prompt('Group name');
    if (!name) return;
    const typeInput = (prompt('Organization type (school/workplace/community)', 'school') || 'school').toLowerCase();
    const allowed = ['school', 'workplace', 'community'];
    const organizationType = allowed.includes(typeInput) ? typeInput : 'school';
    const description = prompt('Description (optional)') || '';
    const newGroup = {
        id: `group-${Date.now()}`,
        name: name.trim(),
        organizationType,
        createdAt: Date.now(),
        organizer: gameState.groupsSystem.currentUserId,
        members: [],
        metrics: {
            totalUsers: 0,
            avgCompletion: 0,
            avgNetWorth: 0,
            avgFinancialScore: 0,
            distribution: { beginner: 0, intermediate: 0, advanced: 0 }
        },
        description
    };
    gameState.groupsSystem.groups = [newGroup, ...gameState.groupsSystem.groups];
    gameState.groupsSystem.selectedGroupId = newGroup.id;
    gameState.groupsSystem.selectedUserId = null;
    addEvent(`Created group ${newGroup.name}`);
    renderGroupsTab();
}

function joinGroupFromPrompt() {
    alert('Access codes and invites are coming soon. For now, create a group to explore the dashboard.');
}

function selectGroup(groupId) {
    gameState.groupsSystem.selectedGroupId = groupId;
    gameState.groupsSystem.selectedUserId = null;
    renderGroupsTab();
}

function selectGroupUser(userId) {
    gameState.groupsSystem.selectedUserId = userId;
    renderGroupsTab();
}

function resetGroupUserProgress(userId) {
    const user = gameState.groupsSystem.users[userId];
    if (!user) return;
    if (!confirm(`Reset progress for ${user.name}?`)) return;
    user.completionRate = 0;
    user.netWorth = 0;
    user.financialLiteracyScore = 0;
    user.skillBreakdown = { budgeting: 0, saving: 0, investing: 0, debtManagement: 0 };
    user.netWorthHistory = [0];
    user.recentActivity = ['Progress reset by organizer'];
    gameState.groupsSystem.selectedUserId = userId;
    addEvent(`Progress reset for ${user.name}`);
    renderGroupsTab();
}

function sendFeedbackToUser(userId) {
    const user = gameState.groupsSystem.users[userId];
    if (!user) return;
    alert(`Feedback sent to ${user.name}. They will see it on their dashboard.`);
}

function showTab(tabName, tabElement) {
    log(`Switching to tab: ${tabName}`);
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    if (tabElement) {
        tabElement.classList.add('active');
    }
    const contentDiv = document.getElementById(tabName);
    if (contentDiv) {
        contentDiv.classList.add('active');
        updateTabContent(tabName);
    } else {
        log(`ERROR: Tab content div not found: ${tabName}`);
    }
}

function showChoiceModal(title, desc, choices) {
    const lowerTitle = (title || '').toLowerCase();
    if (lowerTitle.includes('lifestyle tweak') || lowerTitle.includes('put idle cash to work')) {
        log('Skipping blocked modal:', title);
        return;
    }
    log(`Showing modal: ${title} with ${choices.length} choices`);
    const modal = document.getElementById('choiceModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const choicesDiv = document.getElementById('modalChoices');
    const closeBtn = document.querySelector('.close-modal');
    
    if (!modal || !modalTitle || !modalDesc || !choicesDiv) {
        log('ERROR: Modal elements not found!', {modal, modalTitle, modalDesc, choicesDiv});
        return;
    }
    
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    choicesDiv.innerHTML = '';
    
    choices.forEach((choice, index) => {
        const btn = document.createElement('button');
        btn.className = 'choice-button';
        btn.textContent = choice.text;
        btn.onclick = () => {
            log(`Choice selected: ${choice.text}`);
            closeModal();
            try {
                choice.action();
            } catch (error) {
                log(`ERROR in choice action: ${error.message}`, error);
                alert('Error: ' + error.message);
            }
            updateUI();
        };
        if (choice.disabled) {
            btn.disabled = true;
            log(`Choice ${index} disabled: ${choice.text}`);
        }
        choicesDiv.appendChild(btn);
    });
    
    modal.classList.add('active');
    if (closeBtn) {
        closeBtn.style.display = gameState.activeLifeEvent ? 'none' : 'inline-block';
    }
    log('Modal displayed successfully');
}

function closeModal() {
    log('Closing modal');
    const modal = document.getElementById('choiceModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function completeCurrentEducationProgram() {
    const program = gameState.education.currentProgram;
    if (!program) {
        gameState.education.inSchool = false;
        gameState.education.yearsRemaining = 0;
        return;
    }
    const programName = educationOptions[program]?.name || program;
    log(`Completing education program: ${programName}`);
    gameState.education.highestLevel = program;
    if (MAJOR_PROGRAMS.has(program) && gameState.education.currentMajor) {
        gameState.education.major = gameState.education.currentMajor;
    }
    addEvent(`Graduated from ${programName}!`);
    gameState.education.currentProgram = null;
    gameState.education.currentMajor = null;
    gameState.education.inSchool = false;
    gameState.education.yearsRemaining = 0;
    updateUI();
}

function progressEducationYear() {
    if (!gameState.education.inSchool) return;
    if (gameState.education.yearsRemaining > 0) {
        gameState.education.yearsRemaining--;
        log(`Education progress: ${gameState.education.yearsRemaining} years remaining in ${gameState.education.currentProgram}`);
    }
    if (gameState.education.yearsRemaining <= 0) {
        completeCurrentEducationProgram();
    }
}

function progressCareerExperience() {
    if (!gameState.career) return;
    gameState.workExperience = (gameState.workExperience || 0) + 1;
    const field = gameState.career.major || gameState.education.major;
    if (field) {
        gameState.experienceByField[field] = (gameState.experienceByField[field] || 0) + 1;
        log(`Career experience updated: ${field} now ${gameState.experienceByField[field]} years`);
    } else {
        log('Career experience updated: general track');
    }
}

function processYouthGigIncome() {
    const youthIncome = [];
    const addGigIncome = (flagKey, jobId) => {
        if (!gameState.flags[flagKey]) return;
        const job = CONFIGURED_JOBS[jobId] || careers[jobId];
        if (!job) return;
        const hourly = job.type === 'hourly';
        const annual = hourly ? (job.pay || 0) * (job.hoursPerWeek || 0) * 52 : (job.pay || 0);
        gameState.cash += annual;
        youthIncome.push(`${job.name} (+${formatMoney(annual)})`);
    };
    if (!gameState.flags.paper_route_active && !gameState.flags.lemonade_disabled) {
        addGigIncome('lemonade_active', 'lemonade_stand');
    }
    addGigIncome('paper_route_active', 'paper_route');
    if (youthIncome.length) {
        addEvent(`Youth gigs paid out: ${youthIncome.join(', ')}`);
    }
    // Age-out cleanup
    if (gameState.age >= 18) {
        delete gameState.flags.lemonade_active;
        delete gameState.flags.paper_route_active;
    }
}

function startEducation(type, major = null, onComplete = null) {
    log(`Starting education: ${type} (major: ${major || 'n/a'})`);
    const edu = educationOptions[type];
    if (!edu) {
        log(`ERROR: Education type ${type} not found`);
        return;
    }
    
    log(`Education details:`, edu);
    log(`Current age: ${gameState.age}, minAge: ${edu.minAge}, maxAge: ${edu.maxAge}`);
    log(`Current highest education level: ${gameState.education.highestLevel}, required: ${edu.requirements.level}`);
    
    if (gameState.age < edu.minAge || gameState.age > edu.maxAge) {
        alert(`You must be between ${edu.minAge} and ${edu.maxAge} to start ${edu.name}`);
        return;
    }
    
    if (edu.requirements.level && !meetsEducationRequirement(gameState.education.highestLevel, edu.requirements.level)) {
        alert(`You need ${edu.requirements.level} education first!`);
        return;
    }
    
    const highestRank = getEducationRank(gameState.education.highestLevel);
    const programRank = getEducationRank(type);
    if (programRank <= highestRank) {
        alert('You already completed a higher or equivalent program.');
        return;
    }
    
    if (gameState.education.inSchool) {
        alert('You are already in school!');
        return;
    }
    
    gameState.education.currentProgram = type;
    if (major) {
        gameState.education.currentMajor = major;
    } else if (gameState.education.major) {
        gameState.education.currentMajor = gameState.education.major;
    }
    gameState.education.inSchool = true;
    gameState.education.yearsRemaining = edu.duration;
    log(`Education started: ${type}, ${edu.duration} years remaining`);
    
    const finishEnrollment = () => {
        if (typeof onComplete === 'function') {
            onComplete();
        }
    };
    if (edu.cost > 0) {
        showStudentLoanModal(edu.cost, type, finishEnrollment);
    } else {
        addEvent(`Started ${edu.name}!`);
        updateUI();
        finishEnrollment();
    }
}

function showMajorSelection(onComplete = null) {
    log('Showing major selection');
    const majors = educationOptions.bachelors.majors;
    const choices = majors.map(major => ({
        text: major,
        action: () => {
            log(`Major selected: ${major}`);
            startEducation('bachelors', major, () => {
                if (typeof onComplete === 'function') {
                    onComplete(major);
                }
            });
        }
    }));
    
    showChoiceModal('Choose Your Major', 'Select a college major. This will affect your career options!', choices);
}

function showStudentLoanModal(cost, eduType, onComplete = null) {
    log(`Showing student loan modal: ${cost} for ${eduType}`);
    const choices = [
        {
            text: `Take student loan (${formatMoney(cost)})`,
            action: () => {
                log(`Taking student loan: ${cost}`);
                gameState.cash += cost;
                gameState.debt.studentLoans.push({
                    principal: cost,
                    interest: cost * 0.05,
                    monthlyPayment: (cost * 1.05) / 120,
                    remaining: (cost * 1.05)
                });
                addEvent(`Started ${educationOptions[eduType].name}!`);
                updateUI();
                if (typeof onComplete === 'function') {
                    onComplete();
                }
            }
        },
        {
            text: `Pay cash (${formatMoney(cost)})`,
            action: () => {
                log(`Paying cash: ${cost}, current cash: ${gameState.cash}`);
                if (gameState.cash >= cost) {
                    gameState.cash -= cost;
                    addEvent(`Started ${educationOptions[eduType].name}!`);
                } else {
                    alert('Not enough cash! Taking loan instead.');
                    gameState.cash += cost;
                    gameState.debt.studentLoans.push({
                        principal: cost,
                        interest: cost * 0.05,
                        monthlyPayment: (cost * 1.05) / 120,
                        remaining: (cost * 1.05)
                    });
                }
                updateUI();
                if (typeof onComplete === 'function') {
                    onComplete();
                }
            },
            disabled: gameState.cash < cost
        }
    ];
    
    showChoiceModal('Pay for Education', `How would you like to pay for ${educationOptions[eduType].name}?`, choices);
}

function applyForJob(jobId) {
    log(`Applying for job: ${jobId}`);
    const configuredJob = CONFIGURED_JOBS[jobId];
    const legacyJob = careers[jobId];
    const job = configuredJob || legacyJob;
    if (!job) {
        log(`ERROR: Job ${jobId} not found`);
        return;
    }
    
    const jobField = job.field || 'general';
    const jobName = job.name;
    const jobDegreeRequirement = configuredJob ? job.degreeLevel : (job.requirements?.level || 'none');
    const jobMajorRequirement = configuredJob ? job.major : job.requirements?.major || null;
    const normalizedMajorRequirement = jobMajorRequirement ? normalizeMajorRequirement(jobMajorRequirement) : [];
    const jobMinAge = job.minAge || 0;
    const jobMaxAge = job.maxAge || 100;
    const applicantDegree = gameState.education.highestLevel;
    const applicantMajor = gameState.education.major;
    const primaryMajorForExperience = normalizedMajorRequirement[0] || jobMajorRequirement;
    const yearsInField = primaryMajorForExperience ? getEffectiveFieldExperience(primaryMajorForExperience) : 0;
    const minYearsForJob = job.minYearsExperience || 0;
    
    log(`Job details:`, job);
    log(`Current age: ${gameState.age}, job age range: ${jobMinAge}-${jobMaxAge}`);
    log(`Highest education: ${applicantDegree}, required: ${jobDegreeRequirement}`);
    log(`Current major: ${applicantMajor}, required: ${describeMajorRequirement(jobMajorRequirement)}`);

    const normalizedDegreeRequirement = (jobDegreeRequirement || '').toLowerCase();
    const requiresSpecificDegree = normalizedDegreeRequirement && normalizedDegreeRequirement !== 'none';

    if (gameState.age < jobMinAge || gameState.age > jobMaxAge) {
        alert(`You must be between ${jobMinAge} and ${jobMaxAge} for this job`);
        return;
    }

    // True no-degree jobs should only obey age limits; go straight to the interview flow
    if (normalizedDegreeRequirement === 'none') {
        askInterviewQuestion(jobId, { ...job, field: jobField });
        return;
    }
    
    const allowedDegrees = new Set(getEligibleDegreeTiers(applicantDegree, yearsInField));
    if (requiresSpecificDegree && !allowedDegrees.has(jobDegreeRequirement)) {
        if (!(configuredJob && job.lowEducationOnly)) {
            alert(`You need ${jobDegreeRequirement} education for this job!`);
            return;
        }
    }
    
    if (jobMajorRequirement) {
        if (!applicantMajor || !normalizedMajorRequirement.includes(applicantMajor)) {
            alert(`You need a ${describeMajorRequirement(jobMajorRequirement)} degree for this job!`);
            return;
        }
    }
    
    if (configuredJob && job.lowEducationOnly && !isLowEducationLevel(applicantDegree)) {
        alert('This role is only available before completing a bachelor degree.');
        return;
    }
    
    if (configuredJob && jobMajorRequirement && yearsInField < minYearsForJob) {
        alert(`You need at least ${minYearsForJob} years of ${jobMajorRequirement} experience for this role.`);
        return;
    }
    
    // Ask interview question specific to the job field before finalizing
    askInterviewQuestion(jobId, {
        ...job,
        field: jobField
    });
}

function calculateIncome() {
    log('Calculating income');
    if (!gameState.career) {
        gameState.income = 0;
        log('No career, income = 0');
        return;
    }
    
    const job = gameState.career;
    const hoursPerWeek = job.hoursPerWeek || 40;
    if (job.type === 'hourly') {
        gameState.income = job.pay * hoursPerWeek * 52;
    } else {
        gameState.income = job.pay;
    }
    
    // Experience image.pngbonus
    const experienceBonus = Math.min(gameState.workExperience * 0.02, 0.5); // Max 50% bonus
    gameState.income = Math.floor(gameState.income * (1 + experienceBonus));
    log(`Income calculated: ${gameState.income} (base: ${job.pay}, experience: ${gameState.workExperience} years, bonus: ${(experienceBonus*100).toFixed(1)}%)`);
}

function calculateExpenses() {
    let expenses = 0;
    const isMinor = gameState.age < 18;
    log(`Calculating expenses for age ${gameState.age} (minor=${isMinor})`);
    let breakdown = {
        housing: 0,
        transport: 0,
        debt: 0,
        living: 0,
        insurance: 0,
        kids: 0
    };
    
    // Housing
    if (!isMinor) {
        if (gameState.assets.house) {
            if (gameState.assets.house.mortgage) {
                expenses += gameState.assets.house.mortgage.monthlyPayment * 12;
                breakdown.housing += gameState.assets.house.mortgage.monthlyPayment * 12;
            } else {
                expenses += gameState.assets.house.propertyTax || 5000;
                breakdown.housing += gameState.assets.house.propertyTax || 5000;
            }
            expenses += 3000; // Maintenance, utilities
            breakdown.housing += 3000;
        } else {
            expenses += 12000; // Rent
            breakdown.housing += 12000;
        }
    } else {
        log('Minor - skipping housing expenses');
    }
    
    // Car expenses
    gameState.assets.cars.forEach(car => {
        if (car.loan) {
            expenses += car.loan.monthlyPayment * 12;
            breakdown.debt += car.loan.monthlyPayment * 12;
        }
        expenses += 2000; // Insurance, maintenance, gas
        breakdown.transport += 1200;
        breakdown.insurance += 800;
    });
    
    // Kids expenses
    const kidsCost = gameState.family.kids.length * 12000;
    expenses += kidsCost;
    breakdown.kids += kidsCost;
    
    // Debt payments
    gameState.debt.studentLoans.forEach(loan => {
        expenses += loan.monthlyPayment * 12;
        breakdown.debt += loan.monthlyPayment * 12;
    });
    
    gameState.debt.carLoans.forEach(loan => {
        expenses += loan.monthlyPayment * 12;
        breakdown.debt += loan.monthlyPayment * 12;
    });
    
    gameState.debt.creditCards.forEach(card => {
        expenses += card.minimumPayment * 12;
        breakdown.debt += card.minimumPayment * 12;
    });
    
    // Basic living
    if (!isMinor) {
        expenses += 6000; // Food, etc.
        breakdown.living += 6000;
    } else {
        log('Minor - skipping basic living expenses (covered by parents)');
    }

    // Insurance premiums based on selections
    const ins = gameState.insuranceSelections || {};
    if (ins.health) {
        const plan = insurancePlansLite.health.find(p => p.id === ins.health);
        if (plan) {
            const premium = plan.monthly * Math.pow(1 + plan.factor, Math.max(gameState.age - 18, 0));
            expenses += premium * 12;
            breakdown.insurance += premium * 12;
        }
    }
    if (ins.auto && gameState.assets.cars.length) {
        const plan = insurancePlansLite.auto.find(p => p.id === ins.auto);
        if (plan) {
            let premium = plan.adult;
            if (gameState.age < 25) premium = plan.young;
            else if (gameState.age > 60) premium = plan.senior;
            expenses += premium * 12;
            breakdown.insurance += premium * 12;
        }
    }
    if (ins.home && gameState.assets.house) {
        const plan = insurancePlansLite.home.find(p => p.id === ins.home);
        if (plan) {
            const premium = plan.monthly * Math.pow(1 + plan.factor, Math.max(gameState.age - 18, 0));
            expenses += premium * 12;
            breakdown.insurance += premium * 12;
        }
    }
    if (ins.life) {
        const plan = insurancePlansLite.life.find(p => p.id === ins.life);
        if (plan) {
            let premium = plan.adult;
            if (gameState.age < 30) premium = plan.young;
            else if (gameState.age > 55) premium = plan.senior;
            expenses += premium * 12;
            breakdown.insurance += premium * 12;
        }
    }
    
    gameState.expenses = expenses;
    gameState.expenseBreakdown = breakdown;
    log(`Expenses calculated: ${expenses}`);
}

function ageUp() {
    if (gameState.activeLifeEvent) {
        alert('Resolve the current life decision before aging up!');
        return;
    }
    if (gameState.age >= 18) {
        const plan = gameState.budgetPlan || {};
        const total = Object.values(plan).reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
        if (total !== 100) {
            alert('Adulting begins! Set your annual budget to 100% before continuing.');
            return;
        }
    }
    log(`=== AGING UP FROM ${gameState.age} TO ${gameState.age + 1} ===`);
    logStateSnapshot('pre-ageUp');
    const previousNetWorth = gameState.netWorth;
    gameState.age++;

    progressEducationYear();
    progressCareerExperience();
    processYouthGigIncome();

    calculateIncome();
    calculateExpenses();

    const playerSnapshot = buildPlayerStateFromGame();
    const updatedPlayer = applyYearTickLite(playerSnapshot);
    syncGameFromPlayer(updatedPlayer);

    depreciateAssets();
    calculateNetWorth();
    const netChange = gameState.netWorth - previousNetWorth;
    updateAiMentorState(netChange);
    gameState.lastNetWorthSnapshot = gameState.netWorth;
    updateStockPortfolioReturns();
    refreshStockMarket();

    const newEvents = getAgeAppropriateEvents(gameState.age);
    if (newEvents.length > 0) {
        const event = newEvents[Math.floor(Math.random() * newEvents.length)];
        log(`Showing event: ${event.title}`);
        showChoiceModal(event.title, event.desc, event.choices);
    }

    const yearChoices = generateYearChoicesLite(updatedPlayer);
    if (yearChoices.length) {
        playYearChoices(yearChoices);
    }

    maybeTriggerLifeDecisions();
    processLifeDecisionQueue();
    maybeTriggerAiMoments();

    updateUI();
    logStateSnapshot('post-ageUp');
    log(`=== AGE UP COMPLETE ===`);
}

function processDebt() {
    gameState.debt.studentLoans.forEach((loan, index) => {
        loan.remaining -= loan.monthlyPayment * 12;
        if (loan.remaining <= 0) {
            gameState.debt.studentLoans.splice(index, 1);
            log('Student loan paid off!');
        }
    });
}

function depreciateAssets() {
    gameState.assets.cars.forEach(car => {
        const oldValue = car.value;
        car.value = Math.max(car.value * 0.85, 500); // 15% depreciation, min $500
        log(`Car ${car.name} depreciated: ${oldValue} -> ${car.value}`);
    });
}

function calculateNetWorth() {
    let assets = gameState.cash;
    
    if (gameState.assets.house) {
        assets += gameState.assets.house.value;
    }
    
    gameState.assets.cars.forEach(car => {
        assets += car.value;
    });
    
    gameState.investments.stocks.forEach(stock => {
        assets += stock.value;
    });
    
    // Subtract debt
    let debt = 0;
    gameState.debt.studentLoans.forEach(loan => debt += loan.remaining);
    gameState.debt.carLoans.forEach(loan => debt += loan.remaining);
    if (gameState.assets.house && gameState.assets.house.mortgage) {
        debt += gameState.assets.house.mortgage.remaining;
    }
    
    gameState.netWorth = assets - debt;
    log(`Net worth: ${assets} (assets) - ${debt} (debt) = ${gameState.netWorth}`);
}

function addEvent(text) {
    gameState.events.unshift({
        title: text,
        age: gameState.age,
        desc: `Age ${gameState.age}`
    });
    if (gameState.events.length > 50) {
        gameState.events.pop();
    }
    log(`Event added: ${text}`);
}

function startDating() {
    gameState.family.relationship = 'dating';
    gameState.family.partner = { name: 'Partner', happiness: 75 };
    addEvent('Started dating!');
}

function getMarried() {
    gameState.family.relationship = 'married';
    addEvent('Got married!');
}

function haveChild() {
    gameState.family.kids.push({ name: `Child ${gameState.family.kids.length + 1}`, age: 0 });
    addEvent('Had a child!');
    gameState.happiness += 10;
}

function updateUI() {
    log('Updating UI');
    const ageEl = document.getElementById('age');
    const cashEl = document.getElementById('cash');
    const netWorthEl = document.getElementById('netWorth');
    const ageButton = document.querySelector('.age-button');

    if (ageEl) ageEl.textContent = gameState.age;
    if (cashEl) cashEl.textContent = formatMoney(gameState.cash);
    if (netWorthEl) netWorthEl.textContent = formatMoney(gameState.netWorth);
    if (ageButton) ageButton.disabled = !!gameState.activeLifeEvent;
    // Keep expenses fresh so the Expenses tab always has data
    calculateExpenses();
    applyDynamicTheme();
    renderAiMentorPanel();
    renderDecisionQueue();
    renderAiQuickActions();
    
    // Update all tabs - force update of currently visible tab
    const activeTab = document.querySelector('.tab-content.active');
    if (activeTab) {
        const tabId = activeTab.id;
        log(`Updating active tab: ${tabId}`);
        updateTabContent(tabId);
    } else {
        // No active tab, update life tab
        log('No active tab, updating life tab');
        updateTabContent('life');
    }
}

function updateTabContent(tab) {
    log(`Updating tab content: ${tab}`);
    switch(tab) {
        case 'life':
            renderEvents();
            break;
        case 'education':
            renderEducation();
            break;
        case 'career':
            renderCareer();
            break;
        case 'assets':
            renderAssets();
            break;
        case 'investing':
            renderInvesting();
            break;
        case 'expenses':
            renderExpenses();
            break;
        case 'family':
            renderFamily();
            break;
        case 'relationships':
            renderRelationships();
            break;
        case 'retirement':
            renderRetirement();
            break;
        case 'groups':
            renderGroupsTab();
            break;
    }
}

function renderEvents() {
    log('Rendering events');
    const div = document.getElementById('events');
    if (!div) {
        log('ERROR: events div not found');
        return;
    }
    
    if (gameState.events.length === 0) {
        div.innerHTML = '<div class="empty-state"><h3>Your life story begins here!</h3><p>Click "AGE UP" to start your journey</p></div>';
        return;
    }
    
    div.innerHTML = gameState.events.map(e => `
        <div class="event-card">
            <div class="event-title">${e.title}</div>
            <div class="event-desc">${e.desc || ''}</div>
            <div class="event-age">Age ${e.age}</div>
        </div>
    `).join('');
    log(`Rendered ${gameState.events.length} events`);
}

function renderEducation() {
    log('Rendering education tab');
    const infoDiv = document.getElementById('educationInfo');
    const optionsDiv = document.getElementById('educationOptions');
    
    if (!infoDiv || !optionsDiv) {
        log('ERROR: Education divs not found', {infoDiv, optionsDiv});
        return;
    }
    logStateSnapshot('renderEducation');
    
    const highestLabel = gameState.education.highestLevel === 'none'
        ? 'None'
        : gameState.education.highestLevel.replace('_', ' ').toUpperCase();
    let info = '<div class="info-row"><span>Highest Level:</span><span>' + 
               highestLabel + 
               '</span></div>';
    
    if (gameState.education.major) {
        info += '<div class="info-row"><span>Major:</span><span>' + gameState.education.major + '</span></div>';
    }
    
    if (gameState.education.inSchool && gameState.education.currentProgram) {
        const studyingName = educationOptions[gameState.education.currentProgram]?.name || gameState.education.currentProgram;
        info += '<div class="info-row"><span>Currently Studying:</span><span>' + studyingName + (gameState.education.currentMajor ? ' (' + gameState.education.currentMajor + ')' : '') + '</span></div>';
        info += '<div class="info-row"><span>Years Remaining:</span><span>' + gameState.education.yearsRemaining + '</span></div>';
    }
    
    infoDiv.innerHTML = info;
    log(`Education info rendered: level=${gameState.education.highestLevel}, inSchool=${gameState.education.inSchool}, yearsRemaining=${gameState.education.yearsRemaining}, currentProgram=${gameState.education.currentProgram}`);
    
    // Available options
    let options = '';
    let optionCount = 0;
    
    Object.keys(educationOptions).forEach(key => {
        const edu = educationOptions[key];
        const hasRequiredLevel = !edu.requirements.level || meetsEducationRequirement(gameState.education.highestLevel, edu.requirements.level);
        const ageOK = gameState.age >= edu.minAge && gameState.age <= edu.maxAge;
        const notInSchool = !gameState.education.inSchool;
        const isProgressive = getEducationRank(key) > getEducationRank(gameState.education.highestLevel);
        
        log(`Checking ${key}: hasRequiredLevel=${hasRequiredLevel}, ageOK=${ageOK}, notInSchool=${notInSchool}, progressive=${isProgressive}`);
        
        const canEnroll = hasRequiredLevel && ageOK && notInSchool && isProgressive;
        
        if (canEnroll) {
            const buttonAction = key === 'bachelors' ? 'showMajorSelection()' : `startEducation('${key}')`;
            options += `<button class="choice-button" onclick="${buttonAction}">${edu.name} - ${formatMoney(edu.cost)}</button>`;
            optionCount++;
            log(`Added option: ${edu.name}`);
        }
    });
    
    if (options === '') {
        options = '<p>No education options available right now.';
        if (gameState.education.inSchool) {
            options += ` You are currently in school (${gameState.education.yearsRemaining} years remaining).</p>`;
        } else {
            options += '</p>';
        }
    }
    
    optionsDiv.innerHTML = options;
    log(`Education options rendered: ${optionCount} options available`);
}

function renderCareer() {
    log('Rendering career tab');
    const currentDiv = document.getElementById('currentJob');
    const availableDiv = document.getElementById('availableJobs');
    
    if (!currentDiv || !availableDiv) {
        log('ERROR: Career divs not found');
        return;
    }
    logStateSnapshot('renderCareer');
    const highestDegree = gameState.education.highestLevel;
    const playerMajor = gameState.education.major;
    const yearsInField = getEffectiveFieldExperience(playerMajor);
    
    if (gameState.career) {
        currentDiv.innerHTML = `
            <div class="info-row"><span>Job:</span><span>${gameState.career.name}</span></div>
            <div class="info-row"><span>Income:</span><span class="positive">${formatMoney(gameState.income)}/year</span></div>
            <div class="info-row"><span>Experience:</span><span>${gameState.workExperience} years</span></div>
            <div class="info-row"><span>Field Focus:</span><span>${gameState.career.major || 'General'}</span></div>
        `;
        log(`Current job: ${gameState.career.name}`);
    } else {
        currentDiv.innerHTML = `
            <p>No current job</p>
            <div class="info-row"><span>Major:</span><span>${playerMajor || 'Undeclared'}</span></div>
            <div class="info-row"><span>Field Experience:</span><span>${yearsInField} years</span></div>
        `;
        log('No current job');
    }
    
    let jobButtonsHTML = '';
    let availableJobs = [];
    const lowDegreeEligible = isLowEducationLevel(highestDegree);
    
    if (lowDegreeEligible) {
        availableJobs = LOW_EDUCATION_JOB_POOL;
        log(`Using low education job pool (${availableJobs.length} jobs)`);
    } else if (playerMajor && JOB_CONFIG[playerMajor]) {
        availableJobs = getAvailableJobs({
            major: playerMajor,
            highestDegree,
            yearsExperienceInField: yearsInField
        });
    } else if (!playerMajor) {
        jobButtonsHTML = '<p>Finish a degree program to unlock major-specific career tracks.</p>';
    }
    
    if (availableJobs.length === 0 && jobButtonsHTML === '') {
        jobButtonsHTML = '<p>No jobs available right now. Gain more experience or education to unlock new roles.</p>';
    } else if (availableJobs.length > 0) {
        availableJobs.sort((a, b) => a.minYearsExperience - b.minYearsExperience);
        availableJobs.forEach(job => {
            const annualPay = job.type === 'hourly'
                ? job.pay * (job.hoursPerWeek || 40) * 52
                : job.pay;
            const tooltip = `Requires ${job.degreeLevel} degree${job.minYearsExperience ? ` · ${job.minYearsExperience}+ yrs exp` : ''}${job.seniority ? ` · ${job.seniority}` : ''}`;
            jobButtonsHTML += `
                <button class="choice-button" title="${tooltip}" onclick="applyForJob('${job.id}')">
                    ${job.name} (${job.seniority}) - ${formatMoney(annualPay)}/year
                </button>
            `;
        });
    }
    
    availableDiv.innerHTML = jobButtonsHTML;
    log(`Career options rendered: ${availableJobs.length} jobs available`);
}

function renderAssets() {
    const assetsDiv = document.getElementById('assetsList');
    const shopDiv = document.getElementById('shopOptions');
    
    let assets = '';
    if (gameState.assets.house) {
        assets += `<div class="info-row"><span>House:</span><span>${gameState.assets.house.name} - ${formatMoney(gameState.assets.house.value)}</span></div>`;
    }
    if (gameState.assets.cars.length > 0) {
        gameState.assets.cars.forEach(car => {
            assets += `<div class="info-row"><span>Car:</span><span>${car.name} - ${formatMoney(car.value)}</span></div>`;
        });
    }
    if (!assets) {
        assets = '<p>No assets yet</p>';
    }
    assetsDiv.innerHTML = assets;
    
    // Shop options
    let shop = '';
    if (gameState.age >= 18) {
        shop += '<button class="choice-button" onclick="showCarShop()">Buy Car</button>';
    }
    if (gameState.age >= 25 && !gameState.assets.house) {
        shop += '<button class="choice-button" onclick="showHouseShop()">Buy House</button>';
    }
    shopDiv.innerHTML = shop || '<p>Shop options available when you\'re older</p>';
}

function showCarShop() {
    const cars = [
        { name: 'Old Beater', price: 2000, value: 2000 },
        { name: 'Used Sedan', price: 10000, value: 10000 },
        { name: 'New Car', price: 25000, value: 25000 },
        { name: 'Luxury Car', price: 50000, value: 50000 }
    ];
    
    const choices = cars.map(car => ({
        text: `${car.name} - ${formatMoney(car.price)}`,
        action: () => buyCar(car),
        disabled: gameState.cash < car.price
    }));
    
    showChoiceModal('Buy a Car', 'Choose a car to purchase:', choices);
}

function buyCar(car) {
    if (gameState.cash >= car.price) {
        gameState.cash -= car.price;
        gameState.assets.cars.push({
            name: car.name,
            value: car.value,
            age: 0
        });
        addEvent(`Bought ${car.name}!`);
        updateUI();
    }
}

function showHouseShop() {
    const houses = [
        { name: 'Small Apartment', price: 150000, value: 150000 },
        { name: 'Family Home', price: 300000, value: 300000 },
        { name: 'Luxury Home', price: 600000, value: 600000 }
    ];
    
    const choices = houses.map(house => ({
        text: `${house.name} - ${formatMoney(house.price)}`,
        action: () => buyHouse(house),
        disabled: gameState.cash < house.price * 0.2 // 20% down payment
    }));
    
    showChoiceModal('Buy a House', 'Choose a house (20% down payment required):', choices);
}

function buyHouse(house) {
    const downPayment = house.price * 0.2;
    if (gameState.cash >= downPayment) {
        gameState.cash -= downPayment;
        gameState.assets.house = {
            name: house.name,
            value: house.value,
            mortgage: {
                principal: house.price - downPayment,
                remaining: house.price - downPayment,
                monthlyPayment: (house.price - downPayment) * 0.005, // Simplified
                interestRate: 0.04
            },
            propertyTax: house.value * 0.01
        };
        addEvent(`Bought ${house.name}!`);
        updateUI();
    }
}

function calculatePortfolioStats() {
    const holdings = gameState.stockPortfolio || [];
    const totalValue = holdings.reduce((sum, position) => {
        const currentValue = position.currentValue ?? (position.shares * position.averageCost);
        return sum + (currentValue || 0);
    }, 0);
    const costBasis = holdings.reduce((sum, position) => {
        return sum + (position.shares * position.averageCost);
    }, 0);
    const totalGain = totalValue - costBasis;
    const history = gameState.portfolioHistory || [];
    const lastEntry = history.length > 0 ? history[history.length - 1].value : totalValue;
    const previousEntry = history.length > 1 ? history[history.length - 2].value : lastEntry;
    const dailyChange = lastEntry - previousEntry;
    const dayPercent = previousEntry > 0 ? (dailyChange / previousEntry) * 100 : 0;
    const lifetimePercent = costBasis > 0 ? (totalGain / costBasis) * 100 : 0;
    const startValue = history.length > 0 ? history[0].value : totalValue;
    const ytdChange = lastEntry - startValue;
    const ytdPercent = startValue > 0 ? (ytdChange / startValue) * 100 : 0;
    return {
        displayValue: totalValue || lastEntry,
        totalValue,
        costBasis,
        totalGain,
        totalGainPercent: lifetimePercent,
        dailyChange,
        dayPercent,
        ytdChange,
        ytdPercent,
        holdingsCount: holdings.length
    };
}

function renderInvesting() {
    const portfolioDiv = document.getElementById('portfolio');
    const investDiv = document.getElementById('investOptions');
    const opportunitiesDiv = document.getElementById('stockOpportunities');
    const holdingsDiv = document.getElementById('stockHoldings');
    const stats = calculatePortfolioStats();
    
    if (portfolioDiv) {
        const totalCash = formatMoney(gameState.cash);
        const indexBlock = gameState.investments.stocks.length > 0
            ? `<div class="core-index-card">
                    <div class="section-title" style="margin-bottom:8px;">Core Index Positions</div>
                    ${gameState.investments.stocks.map(stock => `
                        <div class="info-row">
                            <span>${stock.name}</span>
                            <span>${formatMoney(stock.value || 0)}</span>
                        </div>
                    `).join('')}
               </div>`
            : '<div class="core-index-card">No index funds yet. Deploy capital into VTI/SPY to build a base.</div>';
        portfolioDiv.innerHTML = `
            <div class="invest-headline">
                <div>
                    <div class="headline-label">Total Market Value</div>
                    <div class="headline-value">${formatMoney(stats.displayValue)}</div>
                    <div class="headline-delta ${stats.dailyChange >= 0 ? 'positive' : 'negative'}">
                        ${formatSignedMoney(stats.dailyChange)} (${formatSignedPercent(stats.dayPercent)})
                    </div>
                </div>
                <div class="headline-context">
                    <span>${stats.holdingsCount || 0} holdings live</span>
                    <span>Synced at age ${gameState.age}</span>
                </div>
            </div>
            <div class="invest-grid">
                <div class="metric-card">
                    <div class="label">Buying Power</div>
                    <div class="value">${totalCash}</div>
                    <div class="delta">Liquid cash available</div>
                </div>
                <div class="metric-card">
                    <div class="label">Invested Capital</div>
                    <div class="value">${formatMoney(stats.costBasis)}</div>
                    <div class="delta">Across all active positions</div>
                </div>
                <div class="metric-card">
                    <div class="label">Lifetime Gain</div>
                    <div class="value">${formatMoney(stats.totalGain)}</div>
                    <div class="delta ${stats.totalGain >= 0 ? 'positive' : 'negative'}">${formatPercent(stats.totalGainPercent)}</div>
                </div>
                <div class="metric-card">
                    <div class="label">YTD Move</div>
                    <div class="value">${formatSignedMoney(stats.ytdChange)}</div>
                    <div class="delta ${stats.ytdChange >= 0 ? 'positive' : 'negative'}">${formatSignedPercent(stats.ytdPercent)}</div>
                </div>
            </div>
            ${indexBlock}
        `;
    }
    
    if (investDiv) {
        const focusTickers = ['VTI', 'SPY', 'HYPEX'];
        const quickCards = focusTickers.map(ticker => {
            const stock = gameState.stockUniverse.find(s => s.ticker === ticker);
            if (!stock) return '';
            return `
                <div class="quick-buy-card">
                    <div class="symbol">${stock.ticker}</div>
                    <div class="price">$${(stock.price || 0).toFixed(2)}</div>
                    <button class="choice-button small" onclick="quickInvest('${stock.ticker}', 1000)">Buy $1k</button>
                </div>
            `;
        }).join('');
        investDiv.innerHTML = quickCards ? `<div class="quick-buys">${quickCards}</div>` : '<p>Markets syncing...</p>';
    }

    if (opportunitiesDiv) {
        opportunitiesDiv.innerHTML = gameState.stockUniverse.map(stock => `
            <div class="opportunity-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <div>
                        <div class="stock-symbol">${stock.ticker}</div>
                        <small>${stock.name}</small>
                    </div>
                    <div class="value">$${(stock.price || 0).toFixed(2)}</div>
                </div>
                <div class="opportunity-meta">
                    <span>Live price</span>
                    <span class="risk-pill ${stock.risk}">${stock.risk}</span>
                </div>
                <div class="opportunity-actions">
                    <button class="choice-button small" onclick="quickInvest('${stock.ticker}', 500)">Buy $500</button>
                    <button class="choice-button small" onclick="quickInvest('${stock.ticker}', 1000)">Buy $1k</button>
                </div>
            </div>
        `).join('');
    }

    if (holdingsDiv) {
        if (gameState.stockPortfolio.length === 0) {
            holdingsDiv.innerHTML = '<p>No stock holdings yet</p>';
        } else {
            const totalValue = stats.totalValue || gameState.stockPortfolio.reduce((sum, position) => sum + (position.currentValue || 0), 0);
            holdingsDiv.innerHTML = gameState.stockPortfolio.map(position => {
                const currentValue = position.currentValue ?? (position.shares * position.averageCost);
                const cost = position.shares * position.averageCost;
                const gain = currentValue - cost;
                const gainPct = cost > 0 ? (gain / cost) * 100 : 0;
                const shareOfPortfolio = totalValue > 0 ? (currentValue / totalValue) * 100 : 0;
                return `
                    <div class="stock-card">
                        <div class="stock-card-header">
                            <div>
                                <div class="stock-symbol">${position.ticker}</div>
                                <small>${position.name}</small>
                            </div>
                            <div class="value">${formatMoney(currentValue)}</div>
                        </div>
                        <div class="gain ${gain >= 0 ? 'positive' : 'negative'}">
                            ${formatSignedMoney(gain)} (${formatSignedPercent(gainPct)})
                        </div>
                        <div class="stock-meta">Avg ${formatMoney(position.averageCost)} • ${position.shares} shares</div>
                        <div class="allocation-track">
                            <div class="allocation-bar" style="width:${Math.min(100, Math.max(0, shareOfPortfolio))}%;"></div>
                        </div>
                        <div class="stock-actions">
                            <button class="choice-button small" onclick="sellPosition('${position.ticker}', 0.5)">Sell 50%</button>
                            <button class="choice-button small" onclick="sellPosition('${position.ticker}', 1)">Sell All</button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
    drawPortfolioChart();
}

function drawPortfolioChart() {
    const canvas = document.getElementById('portfolioChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const history = gameState.portfolioHistory;
    if (history.length < 2) {
        ctx.fillStyle = '#9E9E9E';
        ctx.font = '14px sans-serif';
        ctx.fillText('Grow your portfolio to see the chart', 20, canvas.height / 2);
        return;
    }
    const values = history.map(point => point.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const padding = 20;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;
    const segment = width / (values.length - 1);
    ctx.lineWidth = 2;
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#E91E63');
    gradient.addColorStop(1, '#00BCD4');
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    values.forEach((value, index) => {
        const x = padding + index * segment;
        const normalized = max === min ? 0.5 : (value - min) / (max - min);
        const y = padding + height - normalized * height;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = 'rgba(233,30,99,0.08)';
    ctx.beginPath();
    values.forEach((value, index) => {
        const x = padding + index * segment;
        const normalized = max === min ? 0.5 : (value - min) / (max - min);
        const y = padding + height - normalized * height;
        if (index === 0) ctx.moveTo(x, canvas.height - padding);
        ctx.lineTo(x, y);
    });
    ctx.lineTo(padding + (values.length - 1) * segment, canvas.height - padding);
    ctx.closePath();
    ctx.fill();
}

function renderExpenses() {
    log('Rendering expenses tab');
    const summaryDiv = document.getElementById('expenseSummary');
    const breakdownDiv = document.getElementById('expenseBreakdown');
    const budgetPanel = document.getElementById('budgetPanel');
    const insurancePanel = document.getElementById('insurancePanel');
    if (!summaryDiv || !breakdownDiv) {
        log('Expense elements missing');
        return;
    }
    const monthly = (gameState.expenses || 0) / 12;
    const annual = gameState.expenses || 0;
    summaryDiv.innerHTML = `
        <div class="info-row"><span>Total Annual</span><strong>${formatMoney(annual)}</strong></div>
        <div class="info-row"><span>Total Monthly</span><strong>${formatMoney(monthly)}</strong></div>
    `;
    const breakdown = gameState.expenseBreakdown || {};
    const entries = Object.entries(breakdown);
    breakdownDiv.innerHTML = entries.length
        ? entries.map(([key, value]) => `<div class="info-row"><span>${key.toUpperCase()}</span><strong>${formatMoney(value)}</strong></div>`).join('')
        : '<div class="empty-state"><h3>No breakdown yet</h3><p>Age up to see updated expenses.</p></div>';

    if (budgetPanel) {
        const b = gameState.budgetPlan || {};
        budgetPanel.innerHTML = `
            <div class="info-row"><span>Housing %</span><input type="number" min="0" max="100" id="budgetHousing" value="${b.housing || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Food %</span><input type="number" min="0" max="100" id="budgetFood" value="${b.food || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Transport %</span><input type="number" min="0" max="100" id="budgetTransport" value="${b.transport || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Insurance %</span><input type="number" min="0" max="100" id="budgetInsurance" value="${b.insurance || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Entertainment %</span><input type="number" min="0" max="100" id="budgetEnt" value="${b.entertainment || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Savings %</span><input type="number" min="0" max="100" id="budgetSavings" value="${b.savings || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Investing %</span><input type="number" min="0" max="100" id="budgetInvest" value="${b.investments || 0}" style="width:80px;"></div>
            <div class="info-row"><span>Debt %</span><input type="number" min="0" max="100" id="budgetDebt" value="${b.debt || 0}" style="width:80px;"></div>
            <button class="choice-button" id="saveBudgetBtn">Save Budget</button>
            <div id="budgetWarning" class="warning" style="margin-top:6px;"></div>
        `;
        const saveBtn = document.getElementById('saveBudgetBtn');
        const warn = document.getElementById('budgetWarning');
        if (saveBtn) {
            saveBtn.onclick = () => {
                const plan = {
                    housing: Number(document.getElementById('budgetHousing').value || 0),
                    food: Number(document.getElementById('budgetFood').value || 0),
                    transport: Number(document.getElementById('budgetTransport').value || 0),
                    insurance: Number(document.getElementById('budgetInsurance').value || 0),
                    entertainment: Number(document.getElementById('budgetEnt').value || 0),
                    savings: Number(document.getElementById('budgetSavings').value || 0),
                    investments: Number(document.getElementById('budgetInvest').value || 0),
                    debt: Number(document.getElementById('budgetDebt').value || 0)
                };
                const total = Object.values(plan).reduce((a, b) => a + b, 0);
                if (total !== 100) {
                    warn.textContent = `Total must equal 100%. Current total: ${total}%`;
                    return;
                }
                warn.textContent = '';
                gameState.budgetPlan = plan;
                alert('Budget saved');
            };
        }
    }

    if (insurancePanel) {
        const ins = gameState.insuranceSelections || {};
        const healthOptions = insurancePlansLite.health.map(p => `<option value="${p.id}" ${ins.health === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
        const autoOptions = insurancePlansLite.auto.map(p => `<option value="${p.id}" ${ins.auto === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
        const homeOptions = insurancePlansLite.home.map(p => `<option value="${p.id}" ${ins.home === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
        const lifeOptions = insurancePlansLite.life.map(p => `<option value="${p.id}" ${ins.life === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
        insurancePanel.innerHTML = `
            <div class="info-row"><span>Health</span><select id="healthPlan"><option value="">Skip</option>${healthOptions}</select></div>
            <div class="info-row"><span>Auto</span><select id="autoPlan"><option value="">Skip</option>${autoOptions}</select></div>
            <div class="info-row"><span>Home/Renter</span><select id="homePlan"><option value="">Skip</option>${homeOptions}</select></div>
            <div class="info-row"><span>Life</span><select id="lifePlan"><option value="">Skip</option>${lifeOptions}</select></div>
            <button class="choice-button" id="saveInsuranceBtn">Save Insurance</button>
        `;
        const saveIns = document.getElementById('saveInsuranceBtn');
        if (saveIns) {
            saveIns.onclick = () => {
                gameState.insuranceSelections = {
                    health: document.getElementById('healthPlan').value || null,
                    auto: document.getElementById('autoPlan').value || null,
                    home: document.getElementById('homePlan').value || null,
                    life: document.getElementById('lifePlan').value || null,
                };
                calculateExpenses();
                renderExpenses();
                alert('Insurance saved');
            };
        }
    }
}

function renderFamily() {
    const div = document.getElementById('familyInfo');
    let info = `<div class="info-row"><span>Relationship:</span><span>${gameState.family.relationship || 'Single'}</span></div>`;
    if (gameState.family.kids.length > 0) {
        info += `<div class="info-row"><span>Children:</span><span>${gameState.family.kids.length}</span></div>`;
    }
    div.innerHTML = info;
}

function renderRelationships() {
    const listDiv = document.getElementById('relationshipsList');
    const logDiv = document.getElementById('relationshipLog');
    if (!listDiv) return;
    if (gameState.relationships.length === 0) {
        listDiv.innerHTML = '<p>No active relationships</p>';
    } else {
        const introButton = `<button class="choice-button" style="margin-bottom:10px;" onclick="startNewRomance()">Meet Someone New</button>`;
        listDiv.innerHTML = introButton + gameState.relationships.map(rel => {
            const canPropose = rel.type === 'romantic' && rel.closeness >= 70;
            return `
            <div class="event-card" style="border-left-color:#9C27B0;">
                <div class="event-title">${rel.name} <span style="font-size:12px; color:#757575;">(${rel.type})</span></div>
                <div class="event-desc">Closeness: ${rel.closeness}% • Known ${rel.yearsKnown}+ yrs</div>
                <div class="event-desc">${rel.notes || ''}</div>
                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
                    <button class="choice-button small" onclick="relationshipAction('${rel.id}','spend_time')">Spend Time</button>
                    <button class="choice-button small" onclick="relationshipAction('${rel.id}','buy_gift')">Buy Gift</button>
                    <button class="choice-button small" onclick="relationshipAction('${rel.id}','have_talk')">Talk</button>
                    ${canPropose ? `<button class="choice-button small" onclick="relationshipAction('${rel.id}','propose')">Propose</button>` : ''}
                    ${rel.type === 'romantic' ? `<button class="choice-button small" style="border-color:#f44336; color:#f44336;" onclick="relationshipAction('${rel.id}','breakup')">Break Up</button>` : ''}
                </div>
            </div>`;
        }).join('');
    }

    if (logDiv) {
        if (gameState.relationshipLog.length === 0) {
            logDiv.innerHTML = '<p>No recent moments</p>';
        } else {
            logDiv.innerHTML = gameState.relationshipLog.map(entry => `
                <div class="event-card" style="border-left-color:#F48FB1;">
                    <div class="event-title">${entry.title}</div>
                    <div class="event-age">Age ${entry.age}</div>
                </div>
            `).join('');
        }
    }
}

function renderRetirement() {
    const div = document.getElementById('retirementAccounts');
    let info = '';
    if (gameState.age >= 18) {
        info += `<div class="info-row"><span>401k:</span><span>${formatMoney(gameState.investments.retirement['401k'])}</span></div>`;
        info += `<div class="info-row"><span>IRA:</span><span>${formatMoney(gameState.investments.retirement.IRA)}</span></div>`;
        info += '<button class="choice-button" onclick="contributeToRetirement()">Contribute to Retirement</button>';
    } else {
        info = '<p>Retirement planning available at age 18</p>';
    }
    div.innerHTML = info;
}

function depositToRetirement(amount, plan = 'IRA', options = {}) {
    if (!amount || amount <= 0) return false;
    if (gameState.cash < amount) {
        if (!options.silent) {
            alert('Not enough cash to contribute');
        }
        return false;
    }
    gameState.cash -= amount;
    const key = plan;
    if (!gameState.investments.retirement[key]) {
        gameState.investments.retirement[key] = 0;
    }
    gameState.investments.retirement[key] += amount;
    if (!options.silent) {
        addEvent(`Contributed ${formatMoney(amount)} to ${plan}!`);
    }
    return true;
}

function contributeToRetirement() {
    const amount = Math.min(gameState.cash, 6000); // Max $6000/year for IRA
    if (depositToRetirement(amount, 'IRA')) {
        updateUI();
    }
}

function renderGroupsTab() {
    const container = document.getElementById('groupsContent');
    if (!container) return;
    const system = gameState.groupsSystem;
    if (!system.unlocked) {
        container.innerHTML = `
            <div class="groups-card">
                <div class="groups-header">
                    <h2>DevMode Access</h2>
                    <p>Enter password to unlock organization tools.</p>
                </div>
                <input id="devModePassword" type="password" placeholder="Password" style="margin:12px 0; padding:12px; border-radius:10px; border:1px solid #e0e0e0; width:100%;" />
                <button class="choice-button" style="text-align:center;" onclick="attemptDevModeUnlock()">Enter</button>
                <small style="display:block; margin-top:10px; color:#6b7280;">Authorized personnel only</small>
            </div>
        `;
        return;
    }
    if (system.groups.length === 0) {
        container.innerHTML = `
            <div class="groups-card">
                <div class="groups-header">
                    <h2>Groups</h2>
                    <p>Create your first organization to begin tracking cohorts.</p>
                </div>
                <div class="groups-actions" style="margin-top:14px;">
                    <button class="choice-button" onclick="createGroupFromPrompt()">Create New Group</button>
                    <button class="choice-button" onclick="joinGroupFromPrompt()">Join via Access Code</button>
                </div>
            </div>
        `;
        return;
    }
    if (!system.selectedGroupId && system.groups.length > 0) {
        system.selectedGroupId = system.groups[0].id;
    }
    const selectedGroup = system.groups.find(group => group.id === system.selectedGroupId) || system.groups[0];
    const members = selectedGroup.members.map(id => system.users[id]).filter(Boolean);
    const selectedUser = system.selectedUserId ? system.users[system.selectedUserId] : null;
    const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);
    const distributionEntries = Object.entries(selectedGroup.metrics.distribution);
    const distributionHTML = distributionEntries.map(([level, count]) => {
        const percent = selectedGroup.metrics.totalUsers ? Math.round((count / selectedGroup.metrics.totalUsers) * 100) : 0;
        return `
            <div class="progress-pill">
                <strong>${capitalize(level)}</strong>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.min(percent, 100)}%;"></div>
                </div>
                <small>${count} members • ${percent}%</small>
            </div>
        `;
    }).join('');
    const groupsListHTML = system.groups.map(group => {
        const created = new Date(group.createdAt).toLocaleDateString();
        const isActive = group.id === selectedGroup.id;
        return `
            <div class="group-card" style="border:${isActive ? '1px solid rgba(255,255,255,0.4)' : '1px solid transparent'};">
                <div class="badge" style="background:rgba(255,255,255,0.2);color:#fff;">${group.organizationType.toUpperCase()}</div>
                <h3>${group.name}</h3>
                <small>Created ${created}</small>
                <small>Members: ${group.metrics.totalUsers}</small>
                <button class="choice-button" style="background:#fff;color:#111827;margin-top:8px;" onclick="selectGroup('${group.id}')">View Overview</button>
            </div>
        `;
    }).join('');
    const memberCards = members.length === 0
        ? '<p>No members yet. Invite learners to populate analytics.</p>'
        : members.map(user => `
            <div class="user-card">
                <h4>${user.name}</h4>
                <p>Completion: <strong>${user.completionRate}%</strong></p>
                <p>Net Worth: <strong>${formatMoney(user.netWorth)}</strong></p>
                <p>Financial Score: <strong>${user.financialLiteracyScore}/100</strong></p>
                <div class="progress-track" style="margin:10px 0;">
                    <div class="progress-fill" style="width:${Math.min(user.completionRate, 100)}%;"></div>
                </div>
                <button class="choice-button" onclick="selectGroupUser('${user.userId}')">View Detail</button>
            </div>
        `).join('');
    let userDetailHTML = '';
    if (selectedUser) {
        const skills = Object.entries(selectedUser.skillBreakdown).map(([skill, value]) => `
            <div class="progress-pill">
                <strong>${capitalize(skill)}</strong>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.min(value, 100)}%;"></div>
                </div>
                <small>${value}/100</small>
            </div>
        `).join('');
        const history = (selectedUser.netWorthHistory || []).map(value => `<span class="badge">${formatMoney(value)}</span>`).join(' ');
        const activity = (selectedUser.recentActivity || ['No activity yet']).map(item => `<li>${item}</li>`).join('');
        userDetailHTML = `
            <div class="user-detail-panel">
                <div class="groups-header">
                    <div>
                        <div class="badge">User Detail</div>
                        <h3>${selectedUser.name}</h3>
                        <small>ID: ${selectedUser.userId}</small>
                    </div>
                    <div>
                        <div class="badge">Completion</div>
                        <strong>${selectedUser.completionRate}%</strong>
                    </div>
                </div>
                <div class="group-metrics" style="margin-top:12px;">
                    <div class="metric-pill"><span>Net Worth</span><strong>${formatMoney(selectedUser.netWorth)}</strong></div>
                    <div class="metric-pill"><span>Fin-Lit Score</span><strong>${selectedUser.financialLiteracyScore}/100</strong></div>
                    <div class="metric-pill"><span>Age</span><strong>${selectedUser.age}</strong></div>
                </div>
                <div style="margin-top:16px;">
                    <h4 style="margin-bottom:8px;">Skill Breakdown</h4>
                    ${skills}
                </div>
                <div style="margin-top:16px;">
                    <h4 style="margin-bottom:8px;">Net Worth History</h4>
                    <div>${history || 'Not enough data'}</div>
                </div>
                <div style="margin-top:16px;">
                    <h4 style="margin-bottom:8px;">Recent Activity</h4>
                    <ul style="padding-left:18px; color:#4b5563;">${activity}</ul>
                </div>
                <div class="groups-actions" style="margin-top:16px;">
                    <button class="choice-button" onclick="sendFeedbackToUser('${selectedUser.userId}')">Send Feedback</button>
                    <button class="choice-button" onclick="resetGroupUserProgress('${selectedUser.userId}')">Reset Progress</button>
                </div>
            </div>
        `;
    }
    container.innerHTML = `
        <div class="groups-card">
            <div class="groups-header">
                <h2>Groups</h2>
                <p>Organization management tools</p>
            </div>
            <div class="groups-actions" style="margin-top:12px;">
                <button class="choice-button" onclick="createGroupFromPrompt()">Create New Group</button>
                <button class="choice-button" onclick="joinGroupFromPrompt()">Join via Access Code</button>
            </div>
        </div>
        <div class="groups-card">
            <div class="section-title">Your Groups</div>
            <div class="groups-grid">
                ${groupsListHTML}
            </div>
        </div>
        <div class="groups-card group-detail">
            <div class="groups-header">
                <div>
                    <div class="badge">${selectedGroup.organizationType.toUpperCase()}</div>
                    <h3>${selectedGroup.name}</h3>
                    <p>${selectedGroup.description || 'No description added yet.'}</p>
                </div>
                <small>Organizer: ${selectedGroup.organizer === system.currentUserId ? 'You' : selectedGroup.organizer}</small>
            </div>
            <div class="group-metrics" style="margin-top:12px;">
                <div class="metric-pill"><span>Total Members</span><strong>${selectedGroup.metrics.totalUsers}</strong></div>
                <div class="metric-pill"><span>Avg Completion</span><strong>${selectedGroup.metrics.avgCompletion}%</strong></div>
                <div class="metric-pill"><span>Avg Net Worth</span><strong>${formatMoney(selectedGroup.metrics.avgNetWorth)}</strong></div>
                <div class="metric-pill"><span>Fin-Lit Score</span><strong>${selectedGroup.metrics.avgFinancialScore}/100</strong></div>
            </div>
            <div style="margin-top:18px;">
                <h4 style="margin-bottom:8px;">Financial Literacy Levels</h4>
                ${distributionHTML}
            </div>
            <div class="user-table">
                <h4 style="margin-bottom:8px;">User-by-User Progress</h4>
                ${memberCards}
            </div>
            ${userDetailHTML}
        </div>
    `;
}

function updateAiMentorState(delta) {
    if (!gameState.aiMentor) {
        gameState.aiMentor = { name: 'Nova', streak: 0, trust: 60, lastDelta: 0, mode: 'calm' };
    }
    const mentor = gameState.aiMentor;
    mentor.lastDelta = delta;
    if (delta >= 0) {
        mentor.streak = (mentor.streak || 0) + 1;
        mentor.mode = delta > 4000 ? 'surging' : 'steady';
    } else {
        mentor.streak = 0;
        mentor.mode = delta < -3000 ? 'defensive' : 'cautious';
    }
    mentor.trust = Math.max(20, Math.min(100, (mentor.trust || 60) + (delta >= 0 ? 2 : -3)));
}

function evaluateAiMentorState() {
    const mentor = gameState.aiMentor || { name: 'Nova', streak: 0, trust: 60, lastDelta: 0, mode: 'calm' };
    const delta = mentor.lastDelta || 0;
    let mood = 'Neutral';
    if (delta > 5000) mood = 'Euphoric';
    else if (delta > 0) mood = 'Bullish';
    else if (delta < -3000) mood = 'Defensive';
    else if (delta < 0) mood = 'Cautious';
    const cash = gameState.cash;
    const queueDepth = gameState.lifeDecisionQueue.length + (gameState.activeLifeEvent ? 1 : 0);
    let signal = 'Keep Compounding';
    if (!gameState.career && gameState.age >= 18) {
        signal = 'Secure Core Income';
    } else if (cash > Math.max(2000, gameState.netWorth * 0.4)) {
        signal = 'Deploy Idle Cash';
    } else if (queueDepth > 0) {
        signal = 'Respond to Decisions';
    }
    let message = 'Momentum looks steady. Keep stacking smart moves.';
    if (!gameState.career && gameState.age >= 18) {
        message = 'Locking a core income stream unlocks Nova’s more advanced plays.';
    } else if (cash > Math.max(2000, gameState.netWorth * 0.4)) {
        message = `There is ${formatMoney(cash)} sitting still. Deploy a slice to keep compounding.`;
    } else if (gameState.netWorth < 0) {
        message = 'Nova flags a rebuild mode. Dial down spending spikes and hunt fresh income.';
    } else if (delta > 5000) {
        message = `Net worth popped by ${formatMoney(delta)} last turn. Keep pressing when the wave is with you.`;
    }
    const savingsRate = gameState.income > 0
        ? Math.max(0, Math.min(1, (gameState.income - gameState.expenses) / gameState.income))
        : 0;
    const chips = [
        `Mood: ${mood}`,
        `Signal: ${signal}`,
        `Streak: ${mentor.streak || 0}`,
        `Queue: ${queueDepth}`
    ];
    const insights = [];
    if (savingsRate > 0) {
        insights.push(`Savings ${Math.round(savingsRate * 100)}%`);
    }
    if (gameState.education.major) {
        insights.push(`Major: ${gameState.education.major}`);
    }
    if (gameState.career) {
        insights.push(gameState.career.name);
    }
    if (insights.length === 0) {
        insights.push('Next decision: make it bold.');
    }
    return {
        icon: delta >= 0 ? '⚡️' : '🛰️',
        name: mentor.name || 'Nova',
        tagline: 'Adaptive Wealth Copilot',
        message,
        chips,
        insights: insights.slice(0, 3)
    };
}

function renderAiMentorPanel() {
    const panel = document.getElementById('aiMentorPanel');
    if (!panel) return;
    const state = evaluateAiMentorState();
    panel.innerHTML = `
        <div class="ai-avatar">${state.icon}</div>
        <div class="ai-voice">
            <h2>${state.name} • ${state.tagline}</h2>
            <p>${state.message}</p>
            <div class="ai-pills">
                ${state.chips.map(chip => `<span class="ai-chip">${chip}</span>`).join('')}
            </div>
            <div class="ai-pills" style="margin-top:10px;">
                ${state.insights.map(insight => `<span class="ai-chip">${insight}</span>`).join('')}
            </div>
        </div>
    `;
}

function renderDecisionQueue() {
    const queueDiv = document.getElementById('decisionQueue');
    if (!queueDiv) return;
    const cards = [];
    if (gameState.activeLifeEvent) {
        cards.push(`
            <div class="decision-card active">
                <div class="event-title">${gameState.activeLifeEvent.title}</div>
                <small>Live decision • ${gameState.activeLifeEvent.category || 'life'}</small>
                <button class="choice-button small" onclick="resumeDecisionQueue()">Jump in</button>
            </div>
        `);
    }
    if (gameState.lifeDecisionQueue.length === 0 && cards.length === 0) {
        queueDiv.innerHTML = '<div class="decision-card">No queued choices yet.</div>';
        return;
    }
    gameState.lifeDecisionQueue.slice(0, 3).forEach((event, index) => {
        cards.push(`
            <div class="decision-card">
                <div class="event-title">${event.title}</div>
                <small>${event.category || 'life'} • Position #${index + 1}</small>
            </div>
        `);
    });
    queueDiv.innerHTML = cards.join('');
}

function resumeDecisionQueue() {
    if (gameState.activeLifeEvent) {
        const event = gameState.activeLifeEvent;
        const choices = event.choices.map(choice => ({
            text: choice.text,
            action: () => resolveLifeDecisionChoice(event, choice)
        }));
        showChoiceModal(event.title, event.description, choices);
        return;
    }
    processLifeDecisionQueue();
}

const aiQuickActionHandlers = {
    jump_decision: () => resumeDecisionQueue(),
    deploy_vti: () => quickInvest('VTI', 1000),
    retire_topup: () => {
        if (depositToRetirement(500, 'IRA')) {
            updateUI();
        }
    },
    summon_decision: () => {
        if (gameState.activeLifeEvent) {
            resumeDecisionQueue();
            return;
        }
        maybeTriggerLifeDecisions();
        processLifeDecisionQueue();
        if (!gameState.activeLifeEvent) {
            maybeTriggerAiMoments();
        }
        updateUI();
    }
};

function getAiQuickActions() {
    const actions = [];
    if (gameState.activeLifeEvent) {
        actions.push({
            id: 'jump_decision',
            label: 'Resume live decision',
            desc: 'Nova is holding a prompt for you right now.'
        });
    }
    if (gameState.cash >= 1000) {
        actions.push({
            id: 'deploy_vti',
            label: 'Auto-invest $1k',
            desc: 'Deploy idle cash into a total market ETF.'
        });
    }
    if (gameState.cash >= 500 && gameState.age >= 22) {
        actions.push({
            id: 'retire_topup',
            label: 'IRA top-up ($500)',
            desc: 'Route cash into long-term shelter.'
        });
    }
    if (!gameState.activeLifeEvent && gameState.lifeDecisionQueue.length === 0) {
        actions.push({
            id: 'summon_decision',
            label: 'Request fresh decision',
            desc: 'Nova will surface a new scenario instantly.'
        });
    }
    return actions.slice(0, 3);
}

function renderAiQuickActions() {
    const container = document.getElementById('aiQuickActions');
    if (!container) return;
    const actions = getAiQuickActions();
    if (actions.length === 0) {
        container.innerHTML = '<div class="decision-card">Nova will surface new quick plays when conditions change.</div>';
        return;
    }
    container.innerHTML = actions.map(action => `
        <button class="choice-button" onclick="triggerAiQuickAction('${action.id}')">
            <strong>${action.label}</strong>
            <br />
            <small>${action.desc}</small>
        </button>
    `).join('');
}

function triggerAiQuickAction(id) {
    const handler = aiQuickActionHandlers[id];
    if (handler) {
        handler();
    }
}

function startYouthGig(jobId) {
    const job = CONFIGURED_JOBS[jobId] || careers[jobId] || { name: 'Gig', pay: 5, hoursPerWeek: 2, field: 'youth' };
    const bank = interviewQuestionBank.youth || [];
    const question = bank[Math.floor(Math.random() * bank.length)] || {
        prompt: 'How do you attract more customers?',
        answers: [
            { text: 'Smile and be friendly', correct: true },
            { text: 'Hide the stand', correct: false },
            { text: 'Yell at passersby', correct: false }
        ]
    };

    const payout = job.type === 'hourly'
        ? (job.pay || 5) * (job.hoursPerWeek || 2)
        : (job.pay || 10);

    showChoiceModal(`${job.name} Interview`, `${question.prompt}\nChoose the best answer to continue.`, question.answers.map(ans => ({
        text: ans.text,
        action: () => {
            const correct = !!ans.correct;
            if (correct) {
                gameState.cash += payout;
                addEvent(`You ran a ${job.name} and earned ${formatMoney(payout)}!`);
                if (jobId === 'lemonade_stand') {
                    gameState.flags.lemonade_active = true;
                    gameState.flags.lemonade_disabled = false;
                }
                if (jobId === 'paper_route') {
                    gameState.flags.paper_route_active = true;
                    gameState.flags.paper_route_declined = false;
                    // Paper route supersedes lemonade stand
                    delete gameState.flags.lemonade_active;
                    gameState.flags.lemonade_disabled = true;
                }
            } else {
                addEvent(`You struggled with the ${job.name} setup. Try again soon.`);
            }
            updateUI();
        }
    })));
}

window.relationshipAction = relationshipAction;
window.quickInvest = quickInvest;
window.sellPosition = sellPosition;
window.startNewRomance = startNewRomance;
window.triggerAiQuickAction = triggerAiQuickAction;
window.resumeDecisionQueue = resumeDecisionQueue;
window.attemptDevModeUnlock = attemptDevModeUnlock;
window.createGroupFromPrompt = createGroupFromPrompt;
window.joinGroupFromPrompt = joinGroupFromPrompt;
window.selectGroup = selectGroup;
window.selectGroupUser = selectGroupUser;
window.sendFeedbackToUser = sendFeedbackToUser;
window.resetGroupUserProgress = resetGroupUserProgress;
window.applyForJob = applyForJob;
window.startYouthGig = startYouthGig;

// Hard override applyForJob to keep lemonade stand/paper route simple and unblock youth quizzes
window.addEventListener('DOMContentLoaded', () => {
    const originalApplyForJob = window.applyForJob;
    window.applyForJob = function(jobId) {
        if (jobId === 'lemonade_stand' || jobId === 'paper_route') {
            const job = CONFIGURED_JOBS[jobId] || careers[jobId] || { field: 'youth' };
            log(`Forced youth flow for ${jobId}`);
            askInterviewQuestion(jobId, { ...job, field: job.field || 'youth' });
            return;
        }
        return originalApplyForJob(jobId);
    };
});

// Belt-and-suspenders kill switch for the Lifestyle tweak modal
// Even if something reintroduces it elsewhere, this override blocks it and autocloses if it sneaks through.
window.addEventListener('DOMContentLoaded', () => {
    const originalShowChoiceModal = window.showChoiceModal;
    window.showChoiceModal = (title, desc, choices) => {
        if (title && title.toLowerCase().includes('lifestyle tweak')) {
            log('Force-blocking Lifestyle tweak modal (post-load override)');
            return;
        }
        return originalShowChoiceModal(title, desc, choices);
    };

    const modalTitleEl = document.getElementById('modalTitle');
    const modalEl = document.getElementById('choiceModal');
    if (modalTitleEl && modalEl) {
        const observer = new MutationObserver(() => {
            const text = (modalTitleEl.textContent || '').toLowerCase();
            if (text.includes('lifestyle tweak')) {
                log('Closing Lifestyle tweak modal via observer');
                modalEl.classList.remove('active');
                closeModal();
            }
        });
        observer.observe(modalTitleEl, { childList: true, characterData: true, subtree: true });
    }
});

// Initialize
initializeStockMarket();
recordPortfolioSnapshot();
log('Game initializing...');
gameState.lastNetWorthSnapshot = gameState.netWorth;
updateAiMentorState(0);
updateUI();
log('Game initialized');
function askInterviewQuestion(jobId, job) {
    const fieldKey = job.field || 'general';
    const bank = interviewQuestionBank[fieldKey] || interviewQuestionBank.general;
    const question = bank[Math.floor(Math.random() * bank.length)];
    log(`Interview question for ${job.name} [${fieldKey}]`, question);
    
    const choices = question.answers.map(answer => ({
        text: answer.text,
        action: () => {
            const isCorrect = !!answer.correct;
            log(`Interview answer for ${job.name}: ${answer.text} (${isCorrect ? 'correct' : 'incorrect'})`);
            if (!isCorrect) {
                addEvent(`Struggled in the ${job.name} interview.`);
                showChoiceModal('Interview Result', `That answer wasn\u2019t what the interviewer expected. Review more ${fieldKey} concepts and try again.`, [
                    { text: 'OK', action: () => { log('Interview failure acknowledged'); } }
                ]);
                return;
            }
            finalizeJobOffer(jobId, job);
        }
    }));
    
    showChoiceModal(`${job.name} Interview`, `${question.prompt}\nChoose the best answer to continue.`, choices);
}

function finalizeJobOffer(jobId, job) {
    log(`Finalizing job offer for ${job.name}`);
    const interviewSuccess = Math.random() > 0.3; // 70% success rate after correct answer
    log(`Post-question interview success chance result: ${interviewSuccess}`);
    
    if (!interviewSuccess) {
        showChoiceModal('Job Application Rejected', `Even with a strong interview, ${job.name} went with another candidate this time. Keep building your experience and apply again soon.`, [
            { text: 'OK', action: () => { log('Job rejection acknowledged'); } }
        ]);
        return;
    }
    
    const jobMajor = job.major || job.requirements?.major || null;
    gameState.career = {
        id: jobId,
        name: job.name,
        type: job.type,
        pay: job.pay,
        field: job.field || 'general',
        hoursPerWeek: job.hoursPerWeek || 40,
        startAge: gameState.age,
        major: jobMajor
    };
    
    log(`Job accepted: ${job.name}`);
    calculateIncome();
    addEvent(`Got job: ${job.name}!`);
    updateUI();
}
