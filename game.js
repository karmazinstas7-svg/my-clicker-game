// --- ГЛОБАЛЬНІ ЗМІННІ (Стан гри) ---
let value = 0.0;
let manualClickPower = 1.0;
let autoSpeed = 1.0; // Кліків на секунду
let autoClickPower = 1.0;
let globalMultiplier = 1.0;
let autoUnlocked = false;
let autoActive = false;

// --- СТАДІЇ ПОКРАЩЕНЬ ---
let clickUpgradeStage = 0;
let autoUpgradeStage = 0;
let autoPowerUpgradeStage = 0;
let multiplierUpgradeStage = 0;

// Максимальні рівні (як у вашому Python-коді)
const MAX_CLICK_STAGE = 10;
const MAX_AUTO_STAGE = 10;
const MAX_AUTO_POWER_STAGE = 10;
const MAX_MULTIPLIER_STAGE = 5;

// Прискорений опис покращень (для прикладу)
const UPGRADES = {
    click: {
        stages: {
            1: { price: 300, power: 1.5 }, 2: { price: 480, power: 2.5 },
            3: { price: 768, power: 3.5 }, // ...
        },
        max: MAX_CLICK_STAGE
    },
    auto_speed: {
        stages: {
            1: { price: 75, speed: 1.5 }, 2: { price: 120, speed: 2.0 },
            3: { price: 192, speed: 2.5 }, // ...
        },
        max: MAX_AUTO_STAGE
    },
    auto_power: {
        stages: {
            1: { price: 450, power: 3.0 }, 2: { price: 720, power: 4.5 },
            3: { price: 1152, power: 6.0 }, // ...
        },
        max: MAX_AUTO_POWER_STAGE
    },
    multiplier: {
        stages: {
            1: { price: 10000, multiplier: 2.0 }, 2: { price: 50000, multiplier: 3.0 },
            3: { price: 200000, multiplier: 4.0 }, // ...
        },
        max: MAX_MULTIPLIER_STAGE
    }
};

// --- ЕЛЕМЕНТИ UI ---
const scoreDisplay = document.getElementById('score-display');
const clickButton = document.getElementById('click-button');
const autoToggleButton = document.getElementById('auto-toggle-button');
const autoStatusDisplay = document.getElementById('auto-status-display');
const shopArea = document.getElementById('shop-area');
const upgradesList = document.getElementById('upgrades-list');
const messageArea = document.getElementById('message-area');


// --- 1. Оновлення UI ---
function updateUI() {
    scoreDisplay.textContent = `${value.toFixed(1)} Кліків`;
    autoStatusDisplay.textContent = 
        `ШВИДКІСТЬ: ${autoSpeed.toFixed(1)}X | СИЛА: ${autoClickPower.toFixed(1)}X | МНОЖНИК: ${globalMultiplier.toFixed(1)}X`;

    if (!autoUnlocked) {
        autoToggleButton.textContent = `КУПИТИ АВТО (50)`;
        autoToggleButton.style.backgroundColor = '#C0392B';
    } else {
        autoToggleButton.textContent = autoActive ? 'АВТОКЛІК ON' : 'АВТОКЛІК OFF';
        autoToggleButton.style.backgroundColor = autoActive ? '#1ABC9C' : '#2ECC71';
    }
}

// --- 2. Функція Кліку ---
function handleClick() {
    value += manualClickPower * globalMultiplier;
    updateUI();
    // Додайте ефект анімації або звуку тут
}

// Прив'язка функції до кнопки
clickButton.addEventListener('click', handleClick);


// --- 3. Автоклікер (Цикл) ---
let autoInterval = null;

function autoClickerLoop() {
    if (autoActive) {
        // Використовуємо інтервал, обернений швидкості
        const delay = 1000 / autoSpeed; 
        
        value += autoClickPower * globalMultiplier * (delay / 1000); // Кліки за інтервал
        updateUI();
        
        // Перезапуск циклу з новим інтервалом (якщо швидкість змінилася)
        autoInterval = setTimeout(autoClickerLoop, delay);
    }
}

function toggleAutoClick() {
    if (!autoUnlocked) {
        if (value >= 50) {
            value -= 50;
            autoUnlocked = true;
            messageArea.textContent = 'Автоклікер розблоковано!';
            setTimeout(() => messageArea.textContent = '', 1500);
            toggleAutoClick(); // Вмикаємо його одразу після покупки
        } else {
            const need = 50 - value;
            messageArea.textContent = `Не вистачає ${need.toFixed(1)} кліків для автоклікера!`;
            setTimeout(() => messageArea.textContent = '', 1500);
        }
        return;
    }

    autoActive = !autoActive;

    if (autoActive) {
        messageArea.textContent = 'Автоклікер активний';
        autoClickerLoop(); // Запуск циклу
    } else {
        messageArea.textContent = 'Автоклікер вимкнений';
        clearTimeout(autoInterval); // Зупинка циклу
    }
    setTimeout(() => messageArea.textContent = '', 1500);
    updateUI();
}


// --- 4. Логіка Покупки ---
function buyUpgrade(type, stage) {
    const upgradeData = UPGRADES[type];
    const nextStage = stage + 1;

    if (nextStage > upgradeData.max) {
        messageArea.textContent = 'УСІ ПОКРАЩЕННЯ КУПЛЕНО!';
        setTimeout(() => messageArea.textContent = '', 1500);
        return;
    }

    const data = upgradeData.stages[nextStage];
    const price = data.price;

    if (value >= price) {
        value -= price;

        if (type === 'click') {
            manualClickPower = data.power;
            clickUpgradeStage = nextStage;
        } else if (type === 'auto_speed') {
            autoSpeed = data.speed;
            autoUpgradeStage = nextStage;
            // Перезапускаємо автоклікер, щоб оновити швидкість
            if (autoActive) {
                clearTimeout(autoInterval);
                autoClickerLoop();
            }
        } else if (type === 'auto_power') {
            autoClickPower = data.power;
            autoPowerUpgradeStage = nextStage;
        } else if (type === 'multiplier') {
            globalMultiplier = data.multiplier;
            multiplierUpgradeStage = nextStage;
        }

        messageArea.textContent = `ПОКРАЩЕННЯ ${nextStage} КУПЛЕНО!`;
        setTimeout(() => messageArea.textContent = '', 1500);
        
        updateUI();
        renderShop(); // Оновлюємо магазин
    } else {
        const need = price - value;
        messageArea.textContent = `Не вистачає ${need.toFixed(1)} КЛІКІВ!`;
        setTimeout(() => messageArea.textContent = '', 1500);
    }
}


// --- 5. Магазин ---
function createCard(type) {
    let stage = 0;
    let currentPower = 0;
    
    if (type === 'click') {
        stage = clickUpgradeStage;
        currentPower = manualClickPower;
    } else if (type === 'auto_speed') {
        stage = autoUpgradeStage;
        currentPower = autoSpeed;
    } else if (type === 'auto_power') {
        stage = autoPowerUpgradeStage;
        currentPower = autoClickPower;
    } else if (type === 'multiplier') {
        stage = multiplierUpgradeStage;
        currentPower = globalMultiplier;
    }

    const upgrade = UPGRADES[type];
    const nextStage = stage + 1;
    let cardHTML = '';

    if (nextStage > upgrade.max) {
        cardHTML = `
            <h3>${type.toUpperCase()} (МАКСИМУМ)</h3>
            <p>Поточна сила: ${currentPower.toFixed(1)}X</p>
            <button disabled>МАКСИМУМ</button>
        `;
    } else {
        const data = upgrade.stages[nextStage];
        const price = data.price;
        const nextValue = data.power || data.speed || data.multiplier;
        const name = type.replace('_', ' ').toUpperCase();
        
        cardHTML = `
            <h3>${name} (РІВ. ${nextStage}/${upgrade.max})</h3>
            <p>Поточний: ${currentPower.toFixed(1)}X</p>
            <p>Наступний: ${nextValue.toFixed(1)}X</p>
            <p>Вартість: ${price}</p>
            <button onclick="buyUpgrade('${type}', ${stage})">КУПИТИ | ${price} КЛІКІВ >></button>
        `;
    }
    
    const card = document.createElement('div');
    card.className = 'upgrade-card';
    card.innerHTML = cardHTML;
    return card;
}

function renderShop() {
    upgradesList.innerHTML = '';
    
    // Ручний клік
    upgradesList.appendChild(createCard('click'));
    
    // Автокліки та множники доступні лише після розблокування
    if (autoUnlocked) {
        upgradesList.appendChild(createCard('auto_speed'));
        upgradesList.appendChild(createCard('auto_power'));
        upgradesList.appendChild(createCard('multiplier'));
    } else {
        upgradesList.innerHTML += '<p style="color: #E74C3C;">Розблокуйте Автоклікер, щоб відкрити ці покращення.</p>';
    }
}

function toggleShop() {
    shopArea.classList.toggle('hidden');
    if (!shopArea.classList.contains('hidden')) {
        renderShop();
    }
}


// --- 6. ЗБЕРЕЖЕННЯ (Використовуємо LocalStorage браузера) ---
function saveGame() {
    const gameState = {
        value, manualClickPower, autoSpeed, autoClickPower, globalMultiplier, 
        autoUnlocked, autoActive, clickUpgradeStage, autoUpgradeStage, 
        autoPowerUpgradeStage, multiplierUpgradeStage
    };
    localStorage.setItem('clickerGameSave', JSON.stringify(gameState));
    console.log('Гра збережена.');
}

function loadGame() {
    const savedState = localStorage.getItem('clickerGameSave');
    if (savedState) {
        const state = JSON.parse(savedState);
        value = state.value || 0.0;
        manualClickPower = state.manualClickPower || 1.0;
        autoSpeed = state.autoSpeed || 1.0;
        autoClickPower = state.autoClickPower || 1.0;
        globalMultiplier = state.globalMultiplier || 1.0;
        autoUnlocked = state.autoUnlocked || false;
        clickUpgradeStage = state.clickUpgradeStage || 0;
        autoUpgradeStage = state.autoUpgradeStage || 0;
        autoPowerUpgradeStage = state.autoPowerUpgradeStage || 0;
        multiplierUpgradeStage = state.multiplierUpgradeStage || 0;
        
        // Вмикаємо автоклік, якщо він був активний при збереженні
        if (state.autoActive) {
            autoActive = true;
            autoClickerLoop();
        }
        console.log('Гра завантажена.');
    }
    updateUI();
}

// Автоматичне збереження кожні 30 секунд
setInterval(saveGame, 30000); 

// Запуск гри
window.onload = loadGame;