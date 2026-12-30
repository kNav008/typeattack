// ============================================================
// TYPE ATTACK - A Typing Game
// ============================================================

// ============================================================
// Audio System (Web Audio API - no external files needed)
// ============================================================
class AudioManager {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.initialized = true;
    }

    play(type) {
        if (this.muted || !this.initialized) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();

        switch (type) {
            case 'destroy': this.playDestroy(); break;
            case 'miss': this.playMiss(); break;
            case 'levelup': this.playLevelUp(); break;
            case 'gameover': this.playGameOver(); break;
            case 'shoot': this.playShoot(); break;
            case 'combo': this.playCombo(); break;
        }
    }

    playShoot() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(2000, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }

    playDestroy() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.3);

        // Add noise burst
        const bufferSize = this.ctx.sampleRate * 0.1;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = this.ctx.createBufferSource();
        const noiseGain = this.ctx.createGain();
        noise.buffer = buffer;
        noise.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noiseGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
        noise.start();
    }

    playMiss() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'square';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }

    playLevelUp() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.1);
            gain.gain.setValueAtTime(0.2, this.ctx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.1 + 0.3);
            osc.start(this.ctx.currentTime + i * 0.1);
            osc.stop(this.ctx.currentTime + i * 0.1 + 0.3);
        });
    }

    playGameOver() {
        const notes = [400, 350, 300, 200];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.2);
            gain.gain.setValueAtTime(0.15, this.ctx.currentTime + i * 0.2);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.2 + 0.4);
            osc.start(this.ctx.currentTime + i * 0.2);
            osc.stop(this.ctx.currentTime + i * 0.2 + 0.4);
        });
    }

    playCombo() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1000, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1500, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }
}

const audio = new AudioManager();

// ============================================================
// Word Pools
// ============================================================
const WORDS = {
    easy: [
        'cat', 'dog', 'run', 'jump', 'fire', 'star', 'moon', 'sun', 'tree', 'fish',
        'bird', 'cake', 'book', 'rain', 'snow', 'lamp', 'door', 'wind', 'rock', 'ship',
        'flag', 'bell', 'frog', 'duck', 'hat', 'cup', 'ball', 'ring', 'leaf', 'hand',
        'blue', 'gold', 'pink', 'fast', 'slow', 'cold', 'warm', 'dark', 'soft', 'loud',
        'king', 'coin', 'drum', 'milk', 'wave', 'nest', 'rope', 'seed', 'horn', 'tail'
    ],
    medium: [
        'planet', 'dragon', 'castle', 'forest', 'rocket', 'bridge', 'silver', 'frozen',
        'beacon', 'shadow', 'energy', 'hammer', 'shield', 'wizard', 'pirate', 'temple',
        'valley', 'stream', 'hunter', 'legend', 'knight', 'throne', 'voyage', 'mystic',
        'blaze', 'storm', 'quest', 'forge', 'crystal', 'spirit', 'flight', 'blade',
        'nebula', 'cipher', 'riddle', 'anchor', 'vortex', 'prism', 'spark', 'ember',
        'motion', 'target', 'comet', 'signal', 'dagger', 'mirror', 'falcon', 'summit'
    ],
    hard: [
        'asteroid', 'dynamite', 'treasure', 'guardian', 'midnight', 'champion', 'velocity',
        'symphony', 'labyrinth', 'obsidian', 'spectacle', 'machinery', 'hurricane',
        'enigmatic', 'rebellion', 'starlight', 'nightmare', 'whirlwind', 'avalanche',
        'thunderbolt', 'revelation', 'phenomenon', 'crystallize', 'magnificent',
        'kaleidoscope', 'electricity', 'constellation', 'extraordinary', 'catastrophe',
        'surveillance', 'metamorphosis', 'unbreakable', 'interstellar', 'pyrotechnic',
        'supernatural', 'quarterback', 'misconception', 'overwhelming', 'acknowledge'
    ]
};

// ============================================================
// Game Configuration
// ============================================================
const CONFIG = {
    initialFallSpeed: 0.6,
    fallSpeedIncrement: 0.08,
    initialSpawnInterval: 2500,
    spawnIntervalDecrease: 150,
    minSpawnInterval: 800,
    maxActiveWords: 8,
    livesTotal: 3,
    pointsPerWord: 10,
    comboBonus: 5,
    wordsPerLevel: 10,
    maxLevel: 10
};

// ============================================================
// Game State
// ============================================================
let state = {
    score: 0,
    level: 1,
    lives: CONFIG.livesTotal,
    combo: 0,
    maxCombo: 0,
    wordsDestroyed: 0,
    wordsForNextLevel: CONFIG.wordsPerLevel,
    activeWords: [],
    usedWords: new Set(),
    isRunning: false,
    isPaused: false,
    animationId: null,
    spawnTimerId: null,
    lastFrameTime: 0,
    highScore: parseInt(localStorage.getItem('typeAttackHighScore') || '0')
};

// ============================================================
// DOM Elements
// ============================================================
const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    pause: document.getElementById('pause-screen'),
    gameover: document.getElementById('gameover-screen')
};

const elements = {
    startBtn: document.getElementById('start-btn'),
    resumeBtn: document.getElementById('resume-btn'),
    restartBtn: document.getElementById('restart-btn'),
    pauseBtn: document.getElementById('pause-btn'),
    playBtn: document.getElementById('play-btn'),
    stopBtn: document.getElementById('stop-btn'),
    muteBtn: document.getElementById('mute-btn'),
    input: document.getElementById('type-input'),
    gameArea: document.getElementById('game-area'),
    canvas: document.getElementById('particle-canvas'),
    scoreDisplay: document.getElementById('score-display'),
    levelDisplay: document.getElementById('level-display'),
    comboDisplay: document.getElementById('combo-display'),
    livesDisplay: document.getElementById('lives-display'),
    highScoreValue: document.getElementById('high-score-value'),
    finalScore: document.getElementById('final-score'),
    finalLevel: document.getElementById('final-level'),
    finalWords: document.getElementById('final-words'),
    finalCombo: document.getElementById('final-combo'),
    newHighScore: document.getElementById('new-high-score')
};

// ============================================================
// Particle System
// ============================================================
let particles = [];
let ctx;

function initCanvas() {
    const canvas = elements.canvas;
    canvas.width = elements.gameArea.clientWidth;
    canvas.height = elements.gameArea.clientHeight;
    ctx = canvas.getContext('2d');
}

function createParticles(x, y, color) {
    const count = 20;
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i + (Math.random() * 0.5);
        const speed = 2 + Math.random() * 4;
        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.02 + Math.random() * 0.02,
            size: 2 + Math.random() * 3,
            color
        });
    }
}

function updateParticles() {
    ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.life -= p.decay;
        if (p.life <= 0) return false;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace('1)', `${p.life})`);
        ctx.fill();
        return true;
    });
}

// ============================================================
// Projectile / Laser Visual System
// ============================================================
function fireProjectile(targetWordObj) {
    const gameAreaRect = elements.gameArea.getBoundingClientRect();
    const inputRect = elements.input.getBoundingClientRect();
    const targetRect = targetWordObj.element.getBoundingClientRect();

    // Start position: center of input field (relative to game area)
    const startX = inputRect.left - gameAreaRect.left + inputRect.width / 2;
    const startY = inputRect.top - gameAreaRect.top;

    // End position: center of target word (relative to game area)
    const endX = targetRect.left - gameAreaRect.left + targetRect.width / 2;
    const endY = targetRect.top - gameAreaRect.top + targetRect.height / 2;

    // Draw laser beam
    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    const laser = document.createElement('div');
    laser.className = 'laser-beam';
    laser.style.left = `${startX}px`;
    laser.style.top = `${startY}px`;
    laser.style.width = `${distance}px`;
    laser.style.transform = `rotate(${angle}deg)`;
    elements.gameArea.appendChild(laser);
    setTimeout(() => laser.remove(), 300);

    // Animate projectile from input to target
    const projectile = document.createElement('div');
    projectile.className = 'projectile';
    projectile.style.left = `${startX}px`;
    projectile.style.top = `${startY}px`;
    elements.gameArea.appendChild(projectile);

    const duration = 200; // ms for projectile to reach target
    const startTime = performance.now();

    function animateProjectile(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Eased progress for smooth acceleration
        const eased = 1 - Math.pow(1 - progress, 3);

        const currentX = startX + dx * eased;
        const currentY = startY + dy * eased;

        projectile.style.left = `${currentX}px`;
        projectile.style.top = `${currentY}px`;

        // Leave trail
        if (Math.random() > 0.5) {
            const trail = document.createElement('div');
            trail.className = 'projectile-trail';
            trail.style.left = `${currentX}px`;
            trail.style.top = `${currentY}px`;
            elements.gameArea.appendChild(trail);
            setTimeout(() => trail.remove(), 300);
        }

        if (progress < 1) {
            requestAnimationFrame(animateProjectile);
        } else {
            projectile.remove();
            // Impact flash at target
            const flash = document.createElement('div');
            flash.className = 'impact-flash';
            flash.style.left = `${endX}px`;
            flash.style.top = `${endY}px`;
            elements.gameArea.appendChild(flash);
            setTimeout(() => flash.remove(), 400);
        }
    }

    requestAnimationFrame(animateProjectile);
    audio.play('shoot');
}

// ============================================================
// Game Logic
// ============================================================
function showScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    screens[screenName].classList.remove('hidden');
}

function resetState() {
    state.score = 0;
    state.level = 1;
    state.lives = CONFIG.livesTotal;
    state.combo = 0;
    state.maxCombo = 0;
    state.wordsDestroyed = 0;
    state.wordsForNextLevel = CONFIG.wordsPerLevel;
    state.activeWords = [];
    state.usedWords = new Set();
    state.isRunning = false;
    state.isPaused = false;
}

function getWordDifficulty() {
    if (state.level <= 3) {
        const r = Math.random();
        return r < 0.7 ? 'easy' : 'medium';
    } else if (state.level <= 6) {
        const r = Math.random();
        return r < 0.3 ? 'easy' : r < 0.8 ? 'medium' : 'hard';
    } else {
        const r = Math.random();
        return r < 0.1 ? 'easy' : r < 0.5 ? 'medium' : 'hard';
    }
}

function getRandomWord() {
    const difficulty = getWordDifficulty();
    const pool = WORDS[difficulty];
    let attempts = 0;
    let word;
    do {
        word = pool[Math.floor(Math.random() * pool.length)];
        attempts++;
    } while (state.usedWords.has(word) && attempts < 50);

    if (attempts >= 50) {
        WORDS[difficulty].forEach(w => state.usedWords.delete(w));
        word = pool[Math.floor(Math.random() * pool.length)];
    }
    state.usedWords.add(word);
    return { text: word, difficulty };
}

function spawnWord() {
    if (!state.isRunning || state.isPaused) return;
    if (state.activeWords.length >= CONFIG.maxActiveWords) return;

    const { text, difficulty } = getRandomWord();
    const gameAreaRect = elements.gameArea.getBoundingClientRect();
    const wordWidth = text.length * 16 + 32;
    const x = Math.random() * (gameAreaRect.width - wordWidth - 20) + 10;

    const wordEl = document.createElement('div');
    wordEl.className = 'word-enemy';
    if (state.level >= 4) wordEl.classList.add('level-2');
    if (state.level >= 7) wordEl.classList.add('level-3');
    wordEl.textContent = text;
    wordEl.style.left = `${x}px`;
    wordEl.style.top = '0px';
    elements.gameArea.appendChild(wordEl);

    const wordObj = {
        text,
        difficulty,
        element: wordEl,
        x,
        y: 0,
        speed: CONFIG.initialFallSpeed + (state.level - 1) * CONFIG.fallSpeedIncrement
    };
    state.activeWords.push(wordObj);
}

function getCurrentSpawnInterval() {
    const interval = CONFIG.initialSpawnInterval - (state.level - 1) * CONFIG.spawnIntervalDecrease;
    return Math.max(interval, CONFIG.minSpawnInterval);
}

function updateWords(deltaTime) {
    const gameAreaHeight = elements.gameArea.clientHeight;
    const factor = deltaTime / 16;

    state.activeWords = state.activeWords.filter(word => {
        word.y += word.speed * factor;
        word.element.style.top = `${word.y}px`;

        if (word.y >= gameAreaHeight - 50) {
            word.element.remove();
            loseLife();
            return false;
        }
        return true;
    });
}

function loseLife() {
    state.lives--;
    state.combo = 0;
    updateHUD();
    audio.play('miss');

    elements.gameArea.classList.add('shake');
    setTimeout(() => elements.gameArea.classList.remove('shake'), 300);

    if (state.lives <= 0) {
        gameOver();
    }
}

function destroyWord(wordObj) {
    // Fire projectile visual from input to enemy
    fireProjectile(wordObj);

    // Delay the actual destruction to let projectile arrive
    setTimeout(() => {
        const rect = wordObj.element.getBoundingClientRect();
        const gameAreaRect = elements.gameArea.getBoundingClientRect();
        const particleX = rect.left - gameAreaRect.left + rect.width / 2;
        const particleY = rect.top - gameAreaRect.top + rect.height / 2;

        let color = 'rgba(0, 255, 136, 1)';
        if (wordObj.difficulty === 'medium') color = 'rgba(255, 170, 0, 1)';
        if (wordObj.difficulty === 'hard') color = 'rgba(255, 0, 68, 1)';

        createParticles(particleX, particleY, color);
        audio.play('destroy');

        wordObj.element.classList.add('destroying');
        setTimeout(() => wordObj.element.remove(), 400);
    }, 200); // matches projectile travel time

    // Update score immediately
    state.combo++;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    const comboMultiplier = Math.floor(state.combo / 3) + 1;
    let points = CONFIG.pointsPerWord;
    if (wordObj.difficulty === 'medium') points *= 2;
    if (wordObj.difficulty === 'hard') points *= 3;
    points += state.combo * CONFIG.comboBonus;
    state.score += points * comboMultiplier;

    state.wordsDestroyed++;
    state.wordsForNextLevel--;

    if (state.combo > 1 && state.combo % 3 === 0) {
        showComboPopup(comboMultiplier);
        audio.play('combo');
    }

    if (state.wordsForNextLevel <= 0 && state.level < CONFIG.maxLevel) {
        levelUp();
    }

    state.activeWords = state.activeWords.filter(w => w !== wordObj);
    updateHUD();
}

function showComboPopup(multiplier) {
    const popup = document.createElement('div');
    popup.className = 'combo-popup';
    popup.textContent = `x${multiplier} COMBO!`;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1000);
}

function levelUp() {
    state.level++;
    state.wordsForNextLevel = CONFIG.wordsPerLevel + state.level * 2;
    audio.play('levelup');

    const notification = document.createElement('div');
    notification.className = 'level-up';
    notification.textContent = `LEVEL ${state.level}`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 1500);

    restartSpawnTimer();
    updateHUD();
}

function checkInput() {
    const input = elements.input.value.toLowerCase().trim();
    if (!input) {
        state.activeWords.forEach(w => {
            w.element.classList.remove('targeted');
            w.element.textContent = w.text;
        });
        return;
    }

    // Check for exact match
    const matchedWord = state.activeWords.find(w => w.text === input);
    if (matchedWord) {
        destroyWord(matchedWord);
        elements.input.value = '';
        return;
    }

    // Highlight partial matches
    state.activeWords.forEach(word => {
        if (word.text.startsWith(input)) {
            word.element.classList.add('targeted');
            const matched = word.text.substring(0, input.length);
            const unmatched = word.text.substring(input.length);
            word.element.innerHTML = `<span class="matched">${matched}</span><span class="unmatched">${unmatched}</span>`;
        } else {
            word.element.classList.remove('targeted');
            word.element.textContent = word.text;
        }
    });
}

function updateHUD() {
    elements.scoreDisplay.textContent = state.score;
    elements.levelDisplay.textContent = state.level;
    elements.comboDisplay.textContent = `x${Math.floor(state.combo / 3) + 1}`;
    elements.livesDisplay.textContent = '❤️'.repeat(state.lives);
}

// ============================================================
// Game Loop
// ============================================================
function gameLoop(timestamp) {
    if (!state.isRunning || state.isPaused) return;

    const deltaTime = timestamp - state.lastFrameTime;
    state.lastFrameTime = timestamp;

    updateWords(deltaTime);
    updateParticles();

    state.animationId = requestAnimationFrame(gameLoop);
}

function startSpawnTimer() {
    state.spawnTimerId = setInterval(() => {
        if (!state.isPaused) spawnWord();
    }, getCurrentSpawnInterval());
}

function restartSpawnTimer() {
    clearInterval(state.spawnTimerId);
    startSpawnTimer();
}

// ============================================================
// Game State Transitions
// ============================================================
function startGame() {
    audio.init();
    resetState();
    initCanvas();
    showScreen('game');
    updateHUD();
    updateControlButtons();

    elements.gameArea.querySelectorAll('.word-enemy').forEach(el => el.remove());
    elements.input.value = '';
    elements.input.focus();

    state.isRunning = true;
    state.lastFrameTime = performance.now();
    state.animationId = requestAnimationFrame(gameLoop);

    spawnWord();
    startSpawnTimer();
}

function pauseGame() {
    if (!state.isRunning || state.isPaused) return;
    state.isPaused = true;
    clearInterval(state.spawnTimerId);
    cancelAnimationFrame(state.animationId);
    showScreen('pause');
    updateControlButtons();
}

function resumeGame() {
    state.isPaused = false;
    showScreen('game');
    elements.input.focus();
    state.lastFrameTime = performance.now();
    state.animationId = requestAnimationFrame(gameLoop);
    startSpawnTimer();
    updateControlButtons();
}

function stopGame() {
    // Stop ends the game and returns to start screen
    state.isRunning = false;
    state.isPaused = false;
    clearInterval(state.spawnTimerId);
    cancelAnimationFrame(state.animationId);

    // Clear active words
    state.activeWords.forEach(w => w.element.remove());
    state.activeWords = [];
    particles = [];

    showScreen('start');
    elements.highScoreValue.textContent = state.highScore;
}

function gameOver() {
    state.isRunning = false;
    state.isPaused = false;
    clearInterval(state.spawnTimerId);
    cancelAnimationFrame(state.animationId);
    audio.play('gameover');

    const isNewHighScore = state.score > state.highScore;
    if (isNewHighScore) {
        state.highScore = state.score;
        localStorage.setItem('typeAttackHighScore', state.score.toString());
    }

    elements.finalScore.textContent = state.score;
    elements.finalLevel.textContent = state.level;
    elements.finalWords.textContent = state.wordsDestroyed;
    elements.finalCombo.textContent = state.maxCombo;

    if (isNewHighScore) {
        elements.newHighScore.classList.remove('hidden');
    } else {
        elements.newHighScore.classList.add('hidden');
    }

    showScreen('gameover');
}

// ============================================================
// Control Buttons
// ============================================================
function updateControlButtons() {
    if (state.isRunning && !state.isPaused) {
        elements.pauseBtn.classList.remove('hidden');
        elements.playBtn.classList.add('hidden');
    } else if (state.isPaused) {
        elements.pauseBtn.classList.add('hidden');
        elements.playBtn.classList.remove('hidden');
    }
}

// ============================================================
// Event Listeners
// ============================================================
elements.startBtn.addEventListener('click', startGame);
elements.resumeBtn.addEventListener('click', resumeGame);
elements.restartBtn.addEventListener('click', startGame);

elements.pauseBtn.addEventListener('click', () => {
    pauseGame();
});

elements.playBtn.addEventListener('click', () => {
    resumeGame();
});

elements.stopBtn.addEventListener('click', () => {
    stopGame();
});

elements.muteBtn.addEventListener('click', () => {
    audio.init();
    const isMuted = audio.toggleMute();
    elements.muteBtn.textContent = isMuted ? '🔇' : '🔊';
});

elements.input.addEventListener('input', checkInput);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (state.isRunning && !state.isPaused) {
            pauseGame();
        } else if (state.isPaused) {
            resumeGame();
        }
    }
});

window.addEventListener('resize', () => {
    if (state.isRunning) {
        initCanvas();
    }
});

// Initialize high score display
elements.highScoreValue.textContent = state.highScore;

// Prevent form submission on Enter
elements.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.preventDefault();
});
