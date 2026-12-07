const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const zukanScreen = document.getElementById('zukan-screen');
const gachaScreen = document.getElementById('gacha-screen');
const helpScreen = document.getElementById('help-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const gameWrapper = document.getElementById('game-wrapper');
const zukanDetail = document.getElementById('zukan-detail');
const zukanDetailContent = document.getElementById('zukan-detail-content');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const homeBtn = document.getElementById('home-btn');
const zukanDetailBackBtn = document.getElementById('zukan-detail-back-btn');

function enterGameFullscreen() {
    gameWrapper.classList.add('game-fullscreen');

    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(error => {
            console.warn('全画面表示に切り替えられませんでした。', error);
        });
    }
}

function exitGameFullscreen() {
    gameWrapper.classList.remove('game-fullscreen');

    if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(error => {
            console.warn('全画面表示を終了できませんでした。', error);
        });
    }
}

document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
        gameWrapper.classList.remove('game-fullscreen');
    }
});

homeBtn.addEventListener('click', () => {
    gameState = 'START';
    stopBackgroundMusic();
    updateSkillButtonVisibility();
    exitGameFullscreen();

    clearInterval(timerInterval);

    gameoverScreen.style.display = 'none';
    zukanScreen.style.display = 'none';
    gachaScreen.style.display = 'none';

    startScreen.style.display = 'flex';

    updateCharSelect();
});
const openGachaBtn = document.getElementById('open-gacha-btn');
const openHelpBtn = document.getElementById('open-help-btn');
const closeHelpBtn = document.getElementById('close-help-btn');
const closeGachaBtn = document.getElementById('close-gacha-btn');
const spinGachaBtn = document.getElementById('spin-gacha-btn');
const gameOverGachaBtn = document.getElementById('gameover-gacha-btn');
const openZukanBtn = document.getElementById('open-zukan-btn');
const closeZukanBtn = document.getElementById('close-zukan-btn');
const gameOverZukanBtn = document.getElementById('gameover-zukan-btn');
const tabAlly = document.getElementById('tab-ally');
const tabEnemy = document.getElementById('tab-enemy');
const mobileSkillBtn = document.getElementById('mobile-skill-btn');
const musicToggleBtn = document.getElementById('music-toggle-btn');

const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const coinDisplay = document.getElementById('coin-display');
const skillCdDisplay = document.getElementById('skill-cd');
const resultText = document.getElementById('result-text');
const gachaResult = document.getElementById('gacha-result');
const charSelectGrid = document.getElementById('char-select-grid');
const zukanContentList = document.getElementById('zukan-content-list');
const charSelectHint = document.getElementById('char-select-hint');
const totalPlayDisplay = document.getElementById('total-play-display');
const bestScoreDisplay = document.getElementById('best-score-display');
const bestSurvivalDisplay = document.getElementById('best-survival-display');
const difficultySelect = document.getElementById('difficulty-select');

let musicAudioContext = null;
let musicTimer = null;
let musicNoteIndex = 0;
let musicEnabled = true;
let musicMood = 'calm';

const musicTracks = {
    calm: {
        melody: [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23],
        bass: [130.81, 146.83, 164.81, 146.83],
        beatMs: 250,
        noteDuration: 0.22
    },
    tense: {
        melody: [220, 233.08, 261.63, 311.13, 293.66, 261.63, 233.08, 261.63],
        bass: [110, 116.54, 103.83, 116.54],
        beatMs: 170,
        noteDuration: 0.15
    }
};

function playMusicNote(frequency, startTime, duration, volume) {
    const oscillator = musicAudioContext.createOscillator();
    const gain = musicAudioContext.createGain();

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(musicAudioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

function playMusicBeat() {
    const startTime = musicAudioContext.currentTime;
    const track = musicTracks[musicMood];
    playMusicNote(
        track.melody[musicNoteIndex % track.melody.length],
        startTime,
        track.noteDuration,
        musicMood === 'tense' ? 0.04 : 0.035
    );

    if (musicNoteIndex % 4 === 0) {
        const bassNote = track.bass[Math.floor(musicNoteIndex / 4) % track.bass.length];
        playMusicNote(bassNote, startTime, musicMood === 'tense' ? 0.48 : 0.7, 0.018);
    }

    musicNoteIndex++;
}

function updateBackgroundMusicMood() {
    const nextMood = oni.level >= 2 ? 'tense' : 'calm';
    if (musicMood === nextMood) return;

    musicMood = nextMood;
    musicNoteIndex = 0;

    if (!musicTimer) return;

    clearInterval(musicTimer);
    musicTimer = null;
    playMusicBeat();
    musicTimer = setInterval(playMusicBeat, musicTracks[musicMood].beatMs);
}

function startBackgroundMusic() {
    if (!musicEnabled || musicTimer) return;

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
        musicToggleBtn.disabled = true;
        musicToggleBtn.textContent = 'BGM 非対応';
        console.warn('このブラウザーはWeb Audio APIに対応していません。');
        return;
    }

    if (!musicAudioContext) {
        musicAudioContext = new AudioContextConstructor();
    }

    musicAudioContext.resume().then(() => {
        if (!musicEnabled || gameState !== 'PLAYING' || musicTimer) return;

        playMusicBeat();
        musicTimer = setInterval(playMusicBeat, musicTracks[musicMood].beatMs);
    }).catch(error => {
        console.warn('BGMを再生できませんでした。', error);
    });
}

function stopBackgroundMusic() {
    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
}

function updateMusicToggle() {
    musicToggleBtn.textContent = musicEnabled ? '♫ BGM ON' : '♫ BGM OFF';
    musicToggleBtn.setAttribute('aria-pressed', String(musicEnabled));
}

musicToggleBtn.addEventListener('click', () => {
    musicEnabled = !musicEnabled;
    updateMusicToggle();

    if (musicEnabled && gameState === 'PLAYING') {
        startBackgroundMusic();
    } else {
        stopBackgroundMusic();
    }
});

// セーブデータ
let saveData;

try {
    saveData = JSON.parse(localStorage.getItem('fruit_tag_save'));
} catch (e) {
    saveData = null;
}

if (!saveData || typeof saveData !== 'object') {
    saveData = {
        coins: 50,
        unlocked: ['strawberry'],
        totalPlaySeconds: 0
    };
}

if (typeof saveData.coins !== 'number') saveData.coins = 50;
if (!Array.isArray(saveData.unlocked)) saveData.unlocked = ['strawberry'];
if (!saveData.unlocked.includes('strawberry')) saveData.unlocked.unshift('strawberry');
if (typeof saveData.totalPlaySeconds !== 'number') saveData.totalPlaySeconds = 0;
if (typeof saveData.bestScore !== 'number') saveData.bestScore = 0;
if (typeof saveData.bestSurvivalSeconds !== 'number') {
    saveData.bestSurvivalSeconds = 0;
}
if (
    !saveData.difficultyPlaySeconds ||
    typeof saveData.difficultyPlaySeconds !== 'object' ||
    Array.isArray(saveData.difficultyPlaySeconds)
) {
    saveData.difficultyPlaySeconds = {};
}
if (
    !Number.isFinite(saveData.difficultyPlaySeconds.normal) ||
    saveData.difficultyPlaySeconds.normal < 0
) {
    saveData.difficultyPlaySeconds.normal = 0;
}

function formatPlayTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${hours}時間${minutes}分`;
}

function saveGame() {
    localStorage.setItem('fruit_tag_save', JSON.stringify(saveData));
}

// 味方キャラクター
const allyCharacters = {
    strawberry: {
        icon: '🍓',
        name: '🍓 イチゴ',
        desc: '攻撃: 種飛ばし / 防御: ヘタ盾',
        detail: '甘酸っぱい正義の味方。ピンチの時はヘタの盾で鬼を弾き返す！'
    },
    grape: {
        icon: '🍇',
        name: '🍇 ブドウ',
        desc: 'スキル: 分身バラバラ＆合体',
        detail: '粒がバラバラに分身して鬼を盛大に惑わせるトリッキーなファイター。'
    },
    watermelon: {
        icon: '🍉',
        name: '🍉 スイカ',
        desc: '攻撃: 種地雷 / 防御: 頑丈な皮',
        detail: '硬い皮と重い体躯が自慢のタンク役。地雷で鬼の足止めをする。'
    },
    banana: {
        icon: '🍌',
        name: '🍌 バナナ',
        desc: '攻撃: 皮トラップ / 防御: ダッシュ',
        detail: '驚異的な俊足とバナナの皮トラップで鬼を派手に転ばせる。'
    },
    melon: {
        icon: '🍈',
        name: '🍈 メロン',
        desc: 'スキル: 爆弾網メロンネット',
        detail: '高級感あふれる網目模様のパワー系フルーツ。周囲に種をばらまく。'
    },
    peach: {
        icon: '🍑',
        name: '🍑 モモ',
        desc: 'スキル: 桃源郷バリア＆回復',
        detail: '優しく包み込むようなオーラで高得点ボーナスをもたらす幸運のモモ。'
    },
    pear: {
        icon: '🍐',
        name: '🍐 ナシ',
        desc: 'スキル: みずみずしいバリア',
        detail: 'みずみずしい力で長時間身を守る、さわやかなナシ。'
    },
    mango: {
        icon: '🥭',
        name: '🥭 マンゴー',
        desc: 'スキル: トロピカルダッシュ',
        detail: '南国の勢いで一気に加速する、元気いっぱいのマンゴー。'
    },
    blueberry: {
        icon: '🫐',
        name: '🫐 ブルーベリー',
        desc: 'スキル: ベリーショット',
        detail: 'ブルーベリーの粒を四方に飛ばして鬼を足止めする。'
    },
    dragon: {
        icon: '🐉',
        name: '🐉 ドラゴンフルーツ',
        desc: '課金限定キャラクター',
        detail: '特別な課金限定キャラクター。購入機能は準備中。'
    },
    pineapple: {
        icon: '🍍',
        name: '🍍 パイナップル',
        desc: '課金限定キャラクター',
        detail: '特別な課金限定キャラクター。購入機能は準備中。'
    }
};

if (
    !saveData.characterProgress ||
    typeof saveData.characterProgress !== 'object' ||
    Array.isArray(saveData.characterProgress)
) {
    saveData.characterProgress = {};
}

function getCharacterProgress(key) {
    let progress = saveData.characterProgress[key];

    if (!progress || typeof progress !== 'object' || Array.isArray(progress)) {
        progress = { experience: 0 };
        saveData.characterProgress[key] = progress;
    }

    if (!Number.isFinite(progress.experience) || progress.experience < 0) {
        progress.experience = 0;
    }

    return progress;
}

function getCharacterLevel(key) {
    return Math.floor(getCharacterProgress(key).experience / 100) + 1;
}

function getCharacterExperienceInLevel(key) {
    return getCharacterProgress(key).experience % 100;
}

// キャラクターの解放条件
const unlockConditions = {
    strawberry: { type: 'free' },
    grape: { type: 'coin', coins: 300 },
    watermelon: { type: 'time', seconds: 300 },
    banana: { type: 'both', coins: 500, seconds: 600 },
    melon: { type: 'both', coins: 1000, seconds: 1200 },
    peach: { type: 'both', coins: 1500, seconds: 1800 },
    pear: { type: 'coin', coins: 700 },
    mango: { type: 'both', coins: 1200, seconds: 900 },
    blueberry: { type: 'both', coins: 1800, seconds: 1800 },
    dragon: { type: 'paid' },
    pineapple: { type: 'paid' }
};

function canUnlockCharacter(key) {
    const c = unlockConditions[key];

    if (!c || c.type === 'paid' || c.type === 'free') return false;

    if (c.type === 'coin') return saveData.coins >= c.coins;
    if (c.type === 'time') return saveData.totalPlaySeconds >= c.seconds;
    if (c.type === 'both') {
        return saveData.coins >= c.coins &&
            saveData.totalPlaySeconds >= c.seconds;
    }

    return false;
}

function unlockCharacter(key) {
    if (saveData.unlocked.includes(key) || !canUnlockCharacter(key)) {
        return false;
    }

    const c = unlockConditions[key];

    if (c.coins) saveData.coins -= c.coins;

    saveData.unlocked.push(key);
    saveGame();

    return true;
}

function checkTimeUnlocks() {
    if (
        saveData.totalPlaySeconds >= 300 &&
        !saveData.unlocked.includes('watermelon')
    ) {
        saveData.unlocked.push('watermelon');
        saveGame();
    }
}

function getUnlockText(key) {
    const c = unlockConditions[key];

    if (c.type === 'free') return '最初から使用可能';
    if (c.type === 'coin') return `${c.coins}コイン`;
    if (c.type === 'time') return `累計${c.seconds / 60}分プレイ`;
    if (c.type === 'both') {
        return `${c.coins}コイン＋累計${c.seconds / 60}分プレイ`;
    }
    if (c.type === 'paid') return '課金限定（購入機能は準備中）';

    return '';
}

// 敵キャラクター
const enemyCharacters = [
    {
        icon: '🍴',
        name: '🍴 コックさん鬼',
        desc: 'スピード: 普通 / 脅威度: ★☆☆',
        detail: 'キッチンから脱走したフルーツたちを狙う最初のコック。フォークとナイフが武器。'
    },
    {
        icon: '🔥',
        name: '🔥 激辛シェフ鬼',
        desc: 'スピード: やや速い / 脅威度: ★★☆',
        detail: '怒ると足が速くなる熱血シェフ。執拗にフルーツを追い回す。'
    },
    {
        icon: '⭐',
        name: '⭐ 黄金グルメ鬼',
        desc: 'スピード: 高速 / 脅威度: ★★★',
        detail: '制限時間終盤に現れる最凶の鬼。捕まると一瞬で食べられてしまうので要注意。'
    }
];

let selectedChar = null;
let zukanTab = 'ally';
let selectedDifficulty = 'easy';
const difficultyUnlockSeconds = 5 * 60;

const difficultyModes = {
    easy: {
        name: 'かんたん',
        initialSpeed: 1.8,
        phase2At: 45,
        phase2Speed: 2.6,
        phase3At: 90,
        phase3Speed: 3.4
    },
    normal: {
        name: 'ふつう',
        initialSpeed: 2.5,
        phase2At: 30,
        phase2Speed: 3.5,
        phase3At: 60,
        phase3Speed: 4.5
    },
    hard: {
        name: 'むずかしい',
        initialSpeed: 3.2,
        phase2At: 20,
        phase2Speed: 4.2,
        phase3At: 40,
        phase3Speed: 5.5
    }
};

difficultySelect.addEventListener('click', (event) => {
    const card = event.target.closest('.difficulty-card:not(:disabled)');
    if (!card || !difficultyModes[card.dataset.difficulty]) return;

    selectedDifficulty = card.dataset.difficulty;

    updateDifficultyOptions();
});

function updateDifficultyOptions() {
    const isNormalUnlocked = saveData.totalPlaySeconds >= difficultyUnlockSeconds;
    const isHardUnlocked =
        saveData.difficultyPlaySeconds.normal >= difficultyUnlockSeconds;

    difficultySelect.querySelectorAll('.difficulty-card').forEach(card => {
        const difficulty = card.dataset.difficulty;
        const isUnlocked = difficulty === 'easy' ||
            (difficulty === 'normal' && isNormalUnlocked) ||
            (difficulty === 'hard' && isHardUnlocked);
        const description = card.querySelector('.difficulty-desc');

        card.disabled = !isUnlocked;
        card.classList.toggle('locked', !isUnlocked);
        card.classList.toggle('selected', difficulty === selectedDifficulty);

        if (difficulty === 'normal') {
            description.textContent = isNormalUnlocked
                ? '標準のボス'
                : `累計プレイあと${Math.ceil((difficultyUnlockSeconds - saveData.totalPlaySeconds) / 60)}分で解放`;
        } else if (difficulty === 'hard') {
            description.textContent = isHardUnlocked
                ? 'すばやく進化する'
                : `ふつうであと${Math.ceil((difficultyUnlockSeconds - saveData.difficultyPlaySeconds.normal) / 60)}分プレイ`;
        }
    });
}

updateDifficultyOptions();

// キャラクター選択画面
function updateCharSelect() {
    charSelectGrid.innerHTML = '';
    startBtn.disabled = !selectedChar;

    if (charSelectHint) {
        charSelectHint.textContent = selectedChar
            ? `選択中：${allyCharacters[selectedChar].name}（Lv.${getCharacterLevel(selectedChar)}）`
            : '使うフルーツを選んでね！';
    }

    Object.keys(allyCharacters).forEach(key => {
        let char = allyCharacters[key];
        let isUnlocked = saveData.unlocked.includes(key);
        let isSelected = selectedChar === key;
        let conditionText = getUnlockText(key);
        let canUnlock = canUnlockCharacter(key);

        let card = document.createElement('div');

        card.className = `char-card ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`;

        card.innerHTML = `
            <span class="char-card-icon">${char.icon}</span>
            <h3>${char.name} ${isUnlocked ? `Lv.${getCharacterLevel(key)}` : '🔒'}</h3>
            <p>${isUnlocked ? char.desc : conditionText}</p>
            ${!isUnlocked && canUnlock ? '<p style="color:#7bed9f">タップして解放</p>' : ''}
        `;

        card.addEventListener('click', () => {
            if (isUnlocked) {
                selectedChar = key;
                updateCharSelect();
            } else if (canUnlock && unlockCharacter(key)) {
                selectedChar = key;
                updateCharSelect();
            }
        });

        charSelectGrid.appendChild(card);
    });

    coinDisplay.textContent = saveData.coins;

    if (totalPlayDisplay) {
        totalPlayDisplay.textContent =
            formatPlayTime(saveData.totalPlaySeconds);
    }

    if (bestScoreDisplay) {
        bestScoreDisplay.textContent = saveData.bestScore;
    }

    if (bestSurvivalDisplay) {
        bestSurvivalDisplay.textContent =
            formatPlayTime(saveData.bestSurvivalSeconds);
    }
}

updateCharSelect();

// 図鑑
function renderZukan() {
    zukanContentList.innerHTML = '';
    zukanContentList.style.display = 'grid';
    zukanDetail.style.display = 'none';

    if (zukanTab === 'ally') {
        Object.keys(allyCharacters).forEach(key => {
            let char = allyCharacters[key];
            let isUnlocked = saveData.unlocked.includes(key);

            let card = document.createElement('button');
            card.type = 'button';
            card.className = `zukan-card ${isUnlocked ? '' : 'locked'}`;
            card.setAttribute('aria-label', `${char.name} ${isUnlocked ? `レベル${getCharacterLevel(key)}` : '未解放'}`);
            card.innerHTML = `
                <span class="zukan-card-icon">${char.icon}</span>
                <span class="zukan-card-name">${char.name.replace(char.icon, '').trim()}</span>
                <span class="zukan-card-level">${isUnlocked ? `Lv.${getCharacterLevel(key)}` : '未解放'}</span>
            `;

            card.addEventListener('click', () => showZukanDetail('ally', key));
            zukanContentList.appendChild(card);
        });
    } else {
        enemyCharacters.forEach((enemy, index) => {
            let card = document.createElement('button');
            card.type = 'button';
            card.className = 'zukan-card enemy';
            card.setAttribute('aria-label', enemy.name);
            card.innerHTML = `
                <span class="zukan-card-icon">${enemy.icon}</span>
                <span class="zukan-card-name">${enemy.name.replace(enemy.icon, '').trim()}</span>
                <span class="zukan-card-level">敵キャラ</span>
            `;

            card.addEventListener('click', () => showZukanDetail('enemy', index));
            zukanContentList.appendChild(card);
        });
    }
}

function showZukanDetail(type, key) {
    zukanContentList.style.display = 'none';
    zukanDetail.style.display = 'block';

    if (type === 'ally') {
        const char = allyCharacters[key];
        const isUnlocked = saveData.unlocked.includes(key);
        const level = getCharacterLevel(key);
        const experience = getCharacterExperienceInLevel(key);

        zukanDetailContent.innerHTML = `
            <div class="zukan-detail-icon">${char.icon}</div>
            <h3>${char.name}</h3>
            <p><b>レベル:</b> ${isUnlocked ? `Lv.${level}` : '未解放'}</p>
            ${isUnlocked ? `
                <p><b>経験値:</b> ${experience} / 100</p>
                <progress value="${experience}" max="100"></progress>
            ` : `<p><b>解放条件:</b> ${getUnlockText(key)}</p>`}
            <p><b>能力:</b> ${char.desc}</p>
            <p><b>解説:</b> ${isUnlocked ? char.detail : '解放すると使用できます。'}</p>
        `;
    } else {
        const enemy = enemyCharacters[key];
        zukanDetailContent.innerHTML = `
            <div class="zukan-detail-icon">${enemy.icon}</div>
            <h3>${enemy.name}</h3>
            <p><b>特徴:</b> ${enemy.desc}</p>
            <p><b>解説:</b> ${enemy.detail}</p>
        `;
    }
}

zukanDetailBackBtn.addEventListener('click', () => {
    zukanDetail.style.display = 'none';
    zukanContentList.style.display = 'grid';
});

tabAlly.addEventListener('click', () => {
    tabAlly.classList.add('active');
    tabEnemy.classList.remove('active');
    zukanTab = 'ally';
    renderZukan();
});

tabEnemy.addEventListener('click', () => {
    tabEnemy.classList.add('active');
    tabAlly.classList.remove('active');
    zukanTab = 'enemy';
    renderZukan();
});

openZukanBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    zukanScreen.style.display = 'flex';
    renderZukan();
});

closeZukanBtn.addEventListener('click', () => {
    zukanScreen.style.display = 'none';
    startScreen.style.display = 'flex';
    updateCharSelect();
});

openHelpBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    helpScreen.style.display = 'flex';
});

closeHelpBtn.addEventListener('click', () => {
    helpScreen.style.display = 'none';
    startScreen.style.display = 'flex';
    updateCharSelect();
});

gameOverZukanBtn.addEventListener('click', () => {
    gameoverScreen.style.display = 'none';
    zukanScreen.style.display = 'flex';
    renderZukan();
});

// ガチャ画面
openGachaBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    gachaScreen.style.display = 'flex';
    gachaResult.textContent = '何が出るかな…？';
});

closeGachaBtn.addEventListener('click', () => {
    gachaScreen.style.display = 'none';
    startScreen.style.display = 'flex';
    updateCharSelect();
});

gameOverGachaBtn.addEventListener('click', () => {
    gameoverScreen.style.display = 'none';
    gachaScreen.style.display = 'flex';
    gachaResult.textContent = '何が出るかな…？';
});

// ガチャ処理
spinGachaBtn.addEventListener('click', () => {
    if (saveData.coins < 100) {
        gachaResult.textContent =
            'コインが足りないよ！（あと ' + (100 - saveData.coins) + '枚）';
        return;
    }

    saveData.coins -= 100;
    saveGame();

    coinDisplay.textContent = saveData.coins;

    // 課金限定キャラはガチャから出ない
    let allKeys = Object.keys(allyCharacters).filter(
        k => unlockConditions[k].type !== 'paid'
    );

    let lockedKeys = allKeys.filter(
        k => !saveData.unlocked.includes(k)
    );

    let gotKey;

    if (lockedKeys.length > 0) {
        gotKey = lockedKeys[Math.floor(Math.random() * lockedKeys.length)];

        saveData.unlocked.push(gotKey);
        saveGame();

        gachaResult.innerHTML =
            `🎉 新キャラ【 ${allyCharacters[gotKey].name} 】GET! 🎉`;
    } else {
        saveData.coins += 150;
        saveGame();

        gachaResult.innerHTML =
            '⭐ 全部所持済み！ボーナスで150コイン返却！';
    }

    updateCharSelect();
});

// ゲームの状態
let gameState = 'START';
// ゲーム中だけスキルボタンを表示
function updateSkillButtonVisibility() {
    mobileSkillBtn.style.display =
        gameState === 'PLAYING' ? 'flex' : 'none';
}

// 最初は非表示
updateSkillButtonVisibility();
let gameTime = 0;
let score = 0;
let earnedCoins = 0;
let runExperience = 0;
let runStartLevel = 1;

let timerInterval = null;
let keys = {};

let player = {
    x: 400,
    y: 250,
    radius: 20,
    speed: 4.5,
    skillCdTimer: 0,
    isShielding: false,
    shieldTimer: 0,
    isSplit: false,
    splitTimer: 0,
    clones: []
};

let oni = {
    x: 100,
    y: 100,
    radius: 24,
    speed: 2.5,
    stunTimer: 0,
    level: 1
};

let seeds = [];
let traps = [];
let items = [];

let activeTouchId = null;
let targetX = 400;
let targetY = 250;

// 指での移動操作
canvas.addEventListener('pointerdown', (e) => {
    if (activeTouchId === null) {
        activeTouchId = e.pointerId;

        const rect = canvas.getBoundingClientRect();

        targetX = (e.clientX - rect.left) * (canvas.width / rect.width);
        targetY = (e.clientY - rect.top) * (canvas.height / rect.height);
    }
});

canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId === activeTouchId) {
        const rect = canvas.getBoundingClientRect();

        targetX = (e.clientX - rect.left) * (canvas.width / rect.width);
        targetY = (e.clientY - rect.top) * (canvas.height / rect.height);
    }
});

canvas.addEventListener('pointerup', (e) => {
    if (e.pointerId === activeTouchId) activeTouchId = null;
});

canvas.addEventListener('pointercancel', (e) => {
    if (e.pointerId === activeTouchId) activeTouchId = null;
});

// スキルボタン
mobileSkillBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();

    if (gameState === 'PLAYING') {
        useSkill();
    }
});

// キーボード操作
window.addEventListener('keydown', e => {
    if ([
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'Space', 'KeyW', 'KeyS', 'KeyA', 'KeyD'
    ].includes(e.code)) {
        e.preventDefault();
    }

    keys[e.code] = true;

    if (e.code === 'Space' && gameState === 'PLAYING') {
        useSkill();
    }
});

window.addEventListener('keyup', e => {
    keys[e.code] = false;
});

// スキル処理
function useSkill() {
    if (player.skillCdTimer > 0) return;

    if (selectedChar === 'strawberry') {
        player.isShielding = true;
        player.shieldTimer = 90;

        for (let i = -1; i <= 1; i++) {
            let angle = Math.atan2(oni.y - player.y, oni.x - player.x) + (i * 0.3);

            seeds.push({
                x: player.x,
                y: player.y,
                vx: Math.cos(angle) * 7,
                vy: Math.sin(angle) * 7,
                radius: 5
            });
        }

        player.skillCdTimer = 240;

    } else if (selectedChar === 'grape') {
        player.isSplit = true;
        player.splitTimer = 180;
        player.clones = [];

        for (let i = 0; i < 4; i++) {
            let angle = (Math.PI * 2 / 4) * i;

            player.clones.push({
                x: player.x + Math.cos(angle) * 40,
                y: player.y + Math.sin(angle) * 40,
                angleOffset: angle
            });
        }

        player.skillCdTimer = 300;

    } else if (selectedChar === 'watermelon') {
        player.isShielding = true;
        player.shieldTimer = 120;

        traps.push({
            x: player.x,
            y: player.y,
            radius: 15,
            type: 'watermelon_seed'
        });

        player.skillCdTimer = 270;

    } else if (selectedChar === 'banana') {
        traps.push({
            x: player.x,
            y: player.y,
            radius: 14,
            type: 'banana_peel'
        });

        player.speed = 7;

        setTimeout(() => {
            player.speed = 4.5;
        }, 1500);

        player.skillCdTimer = 200;

    } else if (selectedChar === 'melon') {
        player.isShielding = true;
        player.shieldTimer = 150;

        for (let i = 0; i < 6; i++) {
            let angle = (Math.PI * 2 / 6) * i;

            seeds.push({
                x: player.x,
                y: player.y,
                vx: Math.cos(angle) * 6,
                vy: Math.sin(angle) * 6,
                radius: 6
            });
        }

        player.skillCdTimer = 320;

    } else if (selectedChar === 'peach') {
        player.isShielding = true;
        player.shieldTimer = 180;
        score += 200;
        player.skillCdTimer = 300;

    } else if (selectedChar === 'pear') {
        player.isShielding = true;
        player.shieldTimer = 240;
        player.skillCdTimer = 300;

    } else if (selectedChar === 'mango') {
        player.speed = 8;

        setTimeout(() => {
            player.speed = 4.5;
        }, 1200);

        player.skillCdTimer = 240;

    } else if (selectedChar === 'blueberry') {
        for (let i = 0; i < 8; i++) {
            let angle = (Math.PI * 2 / 8) * i;

            seeds.push({
                x: player.x,
                y: player.y,
                vx: Math.cos(angle) * 6,
                vy: Math.sin(angle) * 6,
                radius: 5
            });
        }

        player.skillCdTimer = 240;
    }
}

// ゲーム開始・再スタート
startBtn.addEventListener('click', () => {
    if (!selectedChar) return;

    startScreen.style.display = 'none';
    canvas.focus();
    enterGameFullscreen();
    initGame();
    startBackgroundMusic();
});

restartBtn.addEventListener('click', () => {
    gameoverScreen.style.display = 'none';
    canvas.focus();
    initGame();
    startBackgroundMusic();
});

function initGame() {
    gameState = 'PLAYING';
    updateSkillButtonVisibility();
    musicMood = 'calm';
    musicNoteIndex = 0;
    gameTime = 0;
    score = 0;
    earnedCoins = 0;
    runExperience = 0;
    runStartLevel = getCharacterLevel(selectedChar);
    const difficulty = difficultyModes[selectedDifficulty];

    player.x = 400;
    player.y = 250;
    player.speed = 4.5;
    player.skillCdTimer = 0;
    player.isShielding = false;
    player.shieldTimer = 0;
    player.isSplit = false;
    player.splitTimer = 0;
    player.clones = [];

    targetX = player.x;
    targetY = player.y;
    activeTouchId = null;

    oni.x = 100;
    oni.y = 100;
    oni.stunTimer = 0;
    oni.speed = difficulty.initialSpeed;
    oni.level = 1;

    seeds = [];
    traps = [];
    items = [];

    spawnItem();
    spawnItem();

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (gameState === 'PLAYING') {
            gameTime++;
            score += 10;
            getCharacterProgress(selectedChar).experience++;
            runExperience++;

            saveData.totalPlaySeconds++;
            if (selectedDifficulty === 'normal') {
                saveData.difficultyPlaySeconds.normal++;
            }
            checkTimeUnlocks();
            updateDifficultyOptions();

            if (gameTime % 5 === 0) earnedCoins += 1;

            timeDisplay.textContent = gameTime;
            scoreDisplay.textContent = score;
            coinDisplay.textContent = saveData.coins + earnedCoins;

            if (totalPlayDisplay) {
                totalPlayDisplay.textContent =
                    Math.floor(saveData.totalPlaySeconds / 60);
            }

            saveGame();

            // 難易度ごとのボス進化タイミング
            if (gameTime >= difficulty.phase2At && oni.level === 1) {
                oni.level = 2;
                oni.speed = difficulty.phase2Speed;
            }

            if (gameTime >= difficulty.phase3At && oni.level === 2) {
                oni.level = 3;
                oni.speed = difficulty.phase3Speed;
            }

            updateBackgroundMusicMood();

            if (Math.random() < 0.4) {
                spawnItem();
            }
        }
    }, 1000);
}

// アイテム出現
function spawnItem() {
    items.push({
        x: Math.random() * (canvas.width - 60) + 30,
        y: Math.random() * (canvas.height - 60) + 30,
        radius: 12,
        type: Math.random() < 0.25 ? 'coin' : 'star'
    });
}

// ゲーム中の更新処理
function update() {
    if (gameState !== 'PLAYING') return;

    let moveX = 0;
    let moveY = 0;

    if (keys['ArrowUp'] || keys['KeyW']) moveY -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) moveY += 1;
    if (keys['ArrowLeft'] || keys['KeyA']) moveX -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) moveX += 1;

    if (moveX !== 0 || moveY !== 0) {
        if (moveX !== 0 && moveY !== 0) {
            moveX *= 0.7071;
            moveY *= 0.7071;
        }

        player.x += moveX * player.speed;
        player.y += moveY * player.speed;

        targetX = player.x;
        targetY = player.y;

    } else if (activeTouchId !== null) {
        let dx = targetX - player.x;
        let dy = targetY - player.y;
        let dist = Math.hypot(dx, dy);

        if (dist > 2) {
            player.x += (dx / dist) * Math.min(player.speed, dist);
            player.y += (dy / dist) * Math.min(player.speed, dist);
        }
    }

    player.x = Math.max(
        player.radius,
        Math.min(canvas.width - player.radius, player.x)
    );

    player.y = Math.max(
        player.radius,
        Math.min(canvas.height - player.radius, player.y)
    );

    if (player.skillCdTimer > 0) player.skillCdTimer--;

    if (player.isShielding) {
        player.shieldTimer--;

        if (player.shieldTimer <= 0) {
            player.isShielding = false;
        }
    }

    if (player.isSplit) {
        player.splitTimer--;

        player.clones.forEach(clone => {
            clone.angleOffset += 0.08;
            clone.x = player.x + Math.cos(clone.angleOffset) * 50;
            clone.y = player.y + Math.sin(clone.angleOffset) * 50;
        });

        if (player.splitTimer <= 0) {
            player.isSplit = false;
        }
    }

    if (player.skillCdTimer <= 0) {
        skillCdDisplay.textContent = 'OK! [ボタン]';
        skillCdDisplay.style.color = '#7bed9f';
    } else {
        skillCdDisplay.textContent =
            (player.skillCdTimer / 60).toFixed(1) + '秒';
        skillCdDisplay.style.color = '#ffa502';
    }

    let otX = player.x;
    let otY = player.y;

    if (player.isSplit && player.clones.length > 0 && Math.random() < 0.3) {
        let rc = player.clones[
            Math.floor(Math.random() * player.clones.length)
        ];

        otX = rc.x;
        otY = rc.y;
    }

    let angleToPlayer = Math.atan2(otY - oni.y, otX - oni.x);
    let currentOniSpeed = oni.speed;

    if (oni.stunTimer > 0) {
        oni.stunTimer--;
        currentOniSpeed *= 0.3;
    }

    oni.x += Math.cos(angleToPlayer) * currentOniSpeed;
    oni.y += Math.sin(angleToPlayer) * currentOniSpeed;

    // トラップと鬼の当たり判定
    for (let i = traps.length - 1; i >= 0; i--) {
        let t = traps[i];

        if (Math.hypot(t.x - oni.x, t.y - oni.y) < oni.radius + t.radius) {
            oni.stunTimer = t.type === 'banana_peel' ? 120 : 90;
            traps.splice(i, 1);
            score += 40;
        }
    }

    // 種と鬼の当たり判定
    for (let i = seeds.length - 1; i >= 0; i--) {
        let s = seeds[i];

        s.x += s.vx;
        s.y += s.vy;

        if (Math.hypot(s.x - oni.x, s.y - oni.y) < oni.radius + s.radius) {
            oni.stunTimer = 60;
            seeds.splice(i, 1);
            score += 50;
            continue;
        }

        if (
            s.x < 0 || s.x > canvas.width ||
            s.y < 0 || s.y > canvas.height
        ) {
            seeds.splice(i, 1);
        }
    }

    // アイテム取得
    for (let i = items.length - 1; i >= 0; i--) {
        let itm = items[i];

        if (Math.hypot(player.x - itm.x, player.y - itm.y) < player.radius + itm.radius) {
            if (itm.type === 'coin') {
                earnedCoins += 3;
            } else {
                score += itm.type === 'star' ? 300 : 100;
            }

            coinDisplay.textContent = saveData.coins + earnedCoins;
            items.splice(i, 1);
        }
    }

    // プレイヤーと鬼の当たり判定
    if (Math.hypot(player.x - oni.x, player.y - oni.y) < player.radius + oni.radius) {
        if (player.isShielding) {
            oni.x -= Math.cos(angleToPlayer) * 60;
            oni.y -= Math.sin(angleToPlayer) * 60;
        } else if (!player.isSplit) {
            gameOver();
        }
    }
}

// ゲームオーバー
function gameOver() {
    gameState = 'GAMEOVER';
    stopBackgroundMusic();
    updateSkillButtonVisibility();
    clearInterval(timerInterval);

    saveData.coins += earnedCoins;
    const characterLevel = getCharacterLevel(selectedChar);
    const levelUpText = characterLevel > runStartLevel
        ? `<br>レベルアップ！ Lv.${runStartLevel} → Lv.${characterLevel}`
        : '';

    // 最高スコアを更新
    if (score > saveData.bestScore) {
        saveData.bestScore = score;
    }

    // 最高生存時間を更新
    if (gameTime > saveData.bestSurvivalSeconds) {
        saveData.bestSurvivalSeconds = gameTime;
    }

    saveGame();

    updateCharSelect();

    resultText.innerHTML = `
        ${allyCharacters[selectedChar].name} 経験値: <b>+${runExperience} XP</b>${levelUpText}<br>
        難易度: <b>${difficultyModes[selectedDifficulty].name}</b><br>
        生存時間: <b>${gameTime}</b> 秒<br>
        獲得コイン: <b style="color:#f1c40f">+${earnedCoins}枚</b><br>
        最終スコア: <b>${score}</b> 点
    `;

    gameoverScreen.style.display = 'flex';
}

// 描画処理
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;

    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // トラップの描画
    traps.forEach(t => {
        ctx.save();
        ctx.translate(t.x, t.y);

        if (t.type === 'banana_peel') {
            ctx.font = '20px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🍌', 0, 8);
        } else {
            ctx.fillStyle = '#2c3e50';
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    });

    // アイテムの描画
    items.forEach(itm => {
        ctx.beginPath();
        ctx.arc(itm.x, itm.y, itm.radius, 0, Math.PI * 2);

        if (itm.type === 'coin') {
            ctx.fillStyle = '#f1c40f';
            ctx.fill();
            ctx.strokeStyle = '#d35400';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = '#fff';
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('©', 0, 4);
        } else {
            ctx.fillStyle = itm.type === 'star' ? '#f1c40f' : '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#d35400';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    });

    // 種の描画
    seeds.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#e74c3c';
        ctx.fill();
    });

    // 鬼の描画
    ctx.save();
    ctx.translate(oni.x, oni.y);

    ctx.beginPath();
    ctx.arc(0, 0, oni.radius, 0, Math.PI * 2);
    if (oni.stunTimer > 0) {
        ctx.fillStyle = '#3498db';
    } else if (oni.level === 1) {
        ctx.fillStyle = '#e67e22';
    } else if (oni.level === 2) {
        ctx.fillStyle = '#e74c3c';
    } else {
        ctx.fillStyle = '#f1c40f';
    }
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d35400';
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.fillRect(-12, -oni.radius - 16, 24, 16);

    ctx.beginPath();
    ctx.arc(0, -oni.radius - 16, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    if (oni.level === 1) {
        ctx.fillText('🍴', 0, 6);
    } else if (oni.level === 2) {
        ctx.fillText('🔥', 0, 6);
    } else {
        ctx.fillText('⭐', 0, 6);
    }
    ctx.restore();

    // プレイヤーの描画
    if (selectedChar === 'strawberry') {
        drawStrawberry(player.x, player.y, player.radius, player.isShielding);
    } else if (selectedChar === 'grape') {
        if (player.isSplit) {
            player.clones.forEach(c => {
                drawGrape(c.x, c.y, player.radius * 0.8, true);
            });
        }

        drawGrape(player.x, player.y, player.radius, player.isSplit);
    } else if (selectedChar === 'watermelon') {
        drawWatermelon(player.x, player.y, player.radius + 4, player.isShielding);
    } else if (selectedChar === 'banana') {
        drawBanana(player.x, player.y, player.radius);
    } else if (selectedChar === 'melon') {
        drawMelon(player.x, player.y, player.radius + 4, player.isShielding);
    } else if (selectedChar === 'peach') {
        drawPeach(player.x, player.y, player.radius + 2, player.isShielding);
    } else if (selectedChar === 'pear') {
        drawEmojiCharacter('🍐', player.x, player.y, player.isShielding);
    } else if (selectedChar === 'mango') {
        drawEmojiCharacter('🥭', player.x, player.y);
    } else if (selectedChar === 'blueberry') {
        drawBlueberry(player.x, player.y, player.radius, player.isShielding);
    } else if (selectedChar === 'dragon') {
        drawEmojiCharacter('🐉', player.x, player.y);
    } else if (selectedChar === 'pineapple') {
        drawEmojiCharacter('🍍', player.x, player.y);
    }

    requestAnimationFrame(gameLoop);
}

// イチゴの描画
function drawStrawberry(x, y, radius, isShielding) {
    ctx.save();
    ctx.translate(x, y);

    if (isShielding) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(46, 204, 113, 0.4)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#2ecc71';
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(0, radius);
    ctx.bezierCurveTo(-radius, radius * 0.5, -radius, -radius * 0.5, 0, -radius);
    ctx.bezierCurveTo(radius, -radius * 0.5, radius, radius * 0.5, 0, radius);
    ctx.fillStyle = '#ff4757';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c0392b';
    ctx.stroke();

    ctx.fillStyle = '#f1c40f';

    for (let i = -1; i <= 1; i++) {
        ctx.fillRect(i * 6, -5, 3, 3);
        ctx.fillRect(i * 8, 5, 3, 3);
    }

    ctx.fillStyle = '#2ed573';
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(-10, -radius - 8);
    ctx.lineTo(-3, -radius - 3);
    ctx.lineTo(0, -radius - 10);
    ctx.lineTo(3, -radius - 3);
    ctx.lineTo(10, -radius - 8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// ブドウの描画
function drawGrape(x, y, radius, isGhost) {
    ctx.save();
    ctx.translate(x, y);

    if (isGhost) ctx.globalAlpha = 0.6;

    const offsets = [
        { ox: 0, oy: -8 },
        { ox: -8, oy: 0 },
        { ox: 8, oy: 0 },
        { ox: -14, oy: 8 },
        { ox: 0, oy: 8 },
        { ox: 14, oy: 8 },
        { ox: -6, oy: 16 },
        { ox: 6, oy: 16 }
    ];

    offsets.forEach(o => {
        ctx.beginPath();
        ctx.arc(o.ox, o.oy, radius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = '#9b59b6';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#8e44ad';
        ctx.stroke();
    });

    ctx.strokeStyle = '#27ae60';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, -20);
    ctx.stroke();

    ctx.restore();
}

// スイカの描画
function drawWatermelon(x, y, radius, isShielding) {
    ctx.save();
    ctx.translate(x, y);

    if (isShielding) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(52, 152, 219, 0.4)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#3498db';
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#2ecc71';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#27ae60';
    ctx.stroke();

    ctx.strokeStyle = '#1e8449';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI * 0.3, Math.PI * 0.3);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius, Math.PI * 0.7, Math.PI * 1.3);
    ctx.stroke();

    ctx.restore();
}

// バナナの描画
function drawBanana(x, y, radius) {
    ctx.save();
    ctx.translate(x, y);
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍌', 0, 0);
    ctx.restore();
}

// メロンの描画
function drawMelon(x, y, radius, isShielding) {
    ctx.save();
    ctx.translate(x, y);

    if (isShielding) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(241, 196, 15, 0.4)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#f1c40f';
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#a9dfbf';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#27ae60';
    ctx.stroke();

    ctx.restore();
}

// モモの描画
function drawPeach(x, y, radius, isShielding) {
    ctx.save();
    ctx.translate(x, y);

    if (isShielding) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 154, 162, 0.5)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ff6b81';
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffb7b2';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ff9aa2';
    ctx.stroke();

    ctx.restore();
}

function drawBlueberry(x, y, radius, isShielding) {
    ctx.save();
    ctx.translate(x, y);

    if (isShielding) {
        ctx.beginPath();
        ctx.arc(0, 0, radius + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(52, 152, 219, 0.4)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#3498db';
        ctx.stroke();
    }

    const berries = [
        { x: -7, y: -7 },
        { x: 7, y: -7 },
        { x: -11, y: 7 },
        { x: 3, y: 7 },
        { x: 15, y: 7 },
        { x: -4, y: 19 },
        { x: 10, y: 19 }
    ];

    berries.forEach(berry => {
        ctx.beginPath();
        ctx.arc(berry.x, berry.y, radius * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#4b4bb7';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#303f9f';
        ctx.stroke();
    });

    ctx.fillStyle = '#7bed9f';
    ctx.beginPath();
    ctx.moveTo(-2, -15);
    ctx.lineTo(-11, -23);
    ctx.lineTo(0, -20);
    ctx.lineTo(7, -27);
    ctx.lineTo(6, -16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

// 絵文字キャラクターの描画
function drawEmojiCharacter(emoji, x, y, isShielding = false) {
    ctx.save();
    if (isShielding) {
        ctx.beginPath();
        ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(46, 204, 113, 0.4)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#2ecc71';
        ctx.stroke();
    }
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, x, y);
    ctx.restore();
}

// ゲームループ
function gameLoop() {
    update();
    draw();
}

draw();

