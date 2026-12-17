const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const zukanScreen = document.getElementById('zukan-screen');
const rankingScreen = document.getElementById('ranking-screen');
const gachaScreen = document.getElementById('gacha-screen');
const helpScreen = document.getElementById('help-screen');
const accountScreen = document.getElementById('account-screen');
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
        document.documentElement.requestFullscreen().then(() => {
            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('landscape').catch(() => {
                    // Orientation lock is not supported by every mobile browser.
                });
            }
        }).catch(error => {
            console.warn('全画面表示に切り替えられませんでした。', error);
        });
    }
}

function makeRunId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();

    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, character => {
        const random = Math.random() * 16 | 0;
        return (character === 'x' ? random : (random & 0x3 | 0x8)).toString(16);
    });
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
    rankingScreen.style.display = 'none';
    gachaScreen.style.display = 'none';

    startScreen.style.display = 'flex';

    updateCharSelect();
});
const openGachaBtn = document.getElementById('open-gacha-btn');
const openHelpBtn = document.getElementById('open-help-btn');
const closeHelpBtn = document.getElementById('close-help-btn');
const openAccountBtn = document.getElementById('open-account-btn');
const closeAccountBtn = document.getElementById('close-account-btn');
const accountAuthForm = document.getElementById('account-auth-form');
const accountLoginBtn = document.getElementById('account-login-btn');
const accountLogoutBtn = document.getElementById('account-logout-btn');
const accountMessage = document.getElementById('account-message');
const accountLoggedIn = document.getElementById('account-logged-in');
const accountCurrentNickname = document.getElementById('account-current-nickname');
const leaderboardType = document.getElementById('leaderboard-type');
const leaderboardList = document.getElementById('leaderboard-list');
const leaderboardMessage = document.getElementById('leaderboard-message');
const closeGachaBtn = document.getElementById('close-gacha-btn');
const spinGachaBtn = document.getElementById('spin-gacha-btn');
const gameOverGachaBtn = document.getElementById('gameover-gacha-btn');
const openZukanBtn = document.getElementById('open-zukan-btn');
const closeZukanBtn = document.getElementById('close-zukan-btn');
const gameOverZukanBtn = document.getElementById('gameover-zukan-btn');
const openRankingBtn = document.getElementById('open-ranking-btn');
const closeRankingBtn = document.getElementById('close-ranking-btn');
const gameOverRankingBtn = document.getElementById('gameover-ranking-btn');
const tabAlly = document.getElementById('tab-ally');
const tabEnemy = document.getElementById('tab-enemy');
const tabRankingFruit = document.getElementById('tab-ranking-fruit');
const tabRankingTotal = document.getElementById('tab-ranking-total');
const rankingFruitFilter = document.getElementById('ranking-fruit-filter');
const rankingFruitSelect = document.getElementById('ranking-fruit-select');
const mobileSkillBtn = document.getElementById('mobile-skill-btn');
const musicToggleBtn = document.getElementById('music-toggle-btn');

const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const coinDisplay = document.getElementById('coin-display');
const skillCdDisplay = document.getElementById('skill-cd');
const resultText = document.getElementById('result-text');
const gachaResult = document.getElementById('gacha-result');
const gachaOdds = document.getElementById('gacha-odds');
const levelUpToast = document.getElementById('level-up-toast');
const charSelectGrid = document.getElementById('char-select-grid');
const zukanContentList = document.getElementById('zukan-content-list');
const rankingContentList = document.getElementById('ranking-content-list');
const rankingMessage = document.getElementById('ranking-message');
const charSelectHint = document.getElementById('char-select-hint');
const totalPlayDisplay = document.getElementById('total-play-display');
const bestScoreDisplay = document.getElementById('best-score-display');
const bestSurvivalDisplay = document.getElementById('best-survival-display');
const difficultyPlayDisplay = document.getElementById('difficulty-play-display');
const difficultySelect = document.getElementById('difficulty-select');
const difficultyStep = document.getElementById('difficulty-step');
const characterStep = document.getElementById('character-step');
const backToDifficultyBtn = document.getElementById('back-to-difficulty-btn');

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

if (!Number.isSafeInteger(saveData.coins) || saveData.coins < 0) {
    saveData.coins = 50;
}
if (!Array.isArray(saveData.unlocked)) saveData.unlocked = ['strawberry'];
if (!saveData.unlocked.includes('strawberry')) saveData.unlocked.unshift('strawberry');
if (!Number.isSafeInteger(saveData.totalPlaySeconds) || saveData.totalPlaySeconds < 0) {
    saveData.totalPlaySeconds = 0;
}
if (!Number.isSafeInteger(saveData.bestScore) || saveData.bestScore < 0) {
    saveData.bestScore = 0;
}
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
for (const difficulty of ['easy', 'normal', 'hard']) {
    if (
        !Number.isSafeInteger(saveData.difficultyPlaySeconds[difficulty]) ||
        saveData.difficultyPlaySeconds[difficulty] < 0
    ) {
        saveData.difficultyPlaySeconds[difficulty] = 0;
    }
}
saveData.totalPlaySeconds = Math.max(
    saveData.totalPlaySeconds,
    saveData.difficultyPlaySeconds.normal
);
if (!Number.isSafeInteger(saveData.totalCoinsEarned) || saveData.totalCoinsEarned < 0) {
    saveData.totalCoinsEarned = 0;
}
saveData.totalCoinsEarned = Math.max(saveData.totalCoinsEarned, saveData.coins);
if (
    !saveData.bestSurvivalByDifficulty ||
    typeof saveData.bestSurvivalByDifficulty !== 'object' ||
    Array.isArray(saveData.bestSurvivalByDifficulty)
) {
    saveData.bestSurvivalByDifficulty = {};
}
for (const difficulty of ['easy', 'normal', 'hard']) {
    if (
        !Number.isSafeInteger(saveData.bestSurvivalByDifficulty[difficulty]) ||
        saveData.bestSurvivalByDifficulty[difficulty] < 0
    ) {
        saveData.bestSurvivalByDifficulty[difficulty] = 0;
    }
}

function formatPlayTime(seconds) {
    const totalSeconds = Math.floor(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;

    return `${hours}時間${minutes}分${remainingSeconds}秒`;
}

function updatePlayTimeDisplays() {
    if (totalPlayDisplay) {
        totalPlayDisplay.textContent = formatPlayTime(saveData.totalPlaySeconds);
    }

    if (difficultyPlayDisplay) {
        difficultyPlayDisplay.textContent = ['easy', 'normal', 'hard']
            .map(difficulty =>
                `${difficultyModes[difficulty].name} ${saveData.difficultyPlaySeconds[difficulty]}秒`
            )
            .join(' ／ ');
    }
}

function saveGame() {
    localStorage.setItem('fruit_tag_save', JSON.stringify(saveData));
}

const supabaseConfig = window.ONIGO_SUPABASE_CONFIG;
const supabaseClient = window.supabase?.createClient &&
    supabaseConfig?.url &&
    supabaseConfig?.anonKey
    ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.anonKey)
    : null;
let authSession = null;
let runUserId = null;
let runId = null;
let flushingPendingRuns = false;
let importingStatsForUserId = null;
const pendingRunsStorageKey = 'fruit_tag_pending_runs';
const importedLocalStatsUserKey = 'fruit_tag_local_stats_owner';

function setAccountMessage(message, isError = false) {
    accountMessage.textContent = message;
    accountMessage.classList.toggle('error', isError);
}

function showLeaderboardMessage(message, isError = false) {
    leaderboardMessage.textContent = message;
    leaderboardMessage.classList.toggle('error', isError);
}

function showRankingMessage(message, isError = false) {
    rankingMessage.textContent = message;
    rankingMessage.classList.toggle('error', isError);
}

function getPendingRuns() {
    try {
        const pending = JSON.parse(localStorage.getItem(pendingRunsStorageKey) || '[]');
        return Array.isArray(pending) ? pending : [];
    } catch (error) {
        console.error('保存済みランキング記録を読み込めませんでした。', error);
        showLeaderboardMessage('保留中の記録を読み込めませんでした。', true);
        return null;
    }
}

function savePendingRuns(runs) {
    localStorage.setItem(pendingRunsStorageKey, JSON.stringify(runs));
}

function updateAccountAuthUI() {
    const user = authSession?.user;
    accountAuthForm.style.display = user ? 'none' : 'flex';
    accountLoggedIn.style.display = user ? 'block' : 'none';

    if (user) {
        accountCurrentNickname.textContent =
            user.user_metadata?.nickname || 'プレイヤー';
        setAccountMessage('プレイ記録はゲームオーバー時にランキングへ送信されます。');
    } else if (!supabaseClient) {
        setAccountMessage('ランキングを利用するにはSupabaseの接続設定が必要です。');
    } else {
        setAccountMessage('アカウントを作成するか、ログインしてください。');
    }
}

async function loadLeaderboard() {
    leaderboardList.replaceChildren();

    if (!supabaseClient) {
        showLeaderboardMessage('Supabaseの接続設定後にランキングを表示します。');
        return;
    }

    showLeaderboardMessage('ランキングを読み込み中…');
    const scoreColumn = leaderboardType.value;
    let data;
    let error;

    try {
        ({ data, error } = await supabaseClient
            .from('leaderboard_stats')
            .select(`${scoreColumn},profiles(nickname)`)
            .gt(scoreColumn, 0)
            .order(scoreColumn, { ascending: false })
            .limit(20));
    } catch (requestError) {
        console.error('ランキングを取得できませんでした。', requestError);
        showLeaderboardMessage('ランキングを取得できませんでした。通信を確認してください。', true);
        return;
    }

    if (error) {
        console.error('ランキングを取得できませんでした。', error);
        showLeaderboardMessage('ランキングを取得できませんでした。Supabaseの設定を確認してください。', true);
        return;
    }

    if (!Array.isArray(data) || data.length === 0) {
        showLeaderboardMessage('まだランキング記録がありません。');
        return;
    }

    for (const [index, entry] of data.entries()) {
        const item = document.createElement('li');
        const name = document.createElement('span');
        const score = document.createElement('strong');
        const rawNickname = entry.profiles?.nickname;
        const nickname = typeof rawNickname === 'string' && rawNickname.trim()
            ? rawNickname.trim()
            : 'プレイヤー';
        const value = Number(entry[scoreColumn]);

        name.textContent = nickname;
        if (
            scoreColumn === 'total_play_seconds' ||
            scoreColumn.startsWith('best_survival_')
        ) {
            score.textContent = formatPlayTime(value);
        } else if (scoreColumn === 'best_score') {
            score.textContent = `${value.toLocaleString()}点`;
        } else {
            score.textContent = `${value.toLocaleString()}枚`;
        }
        item.setAttribute('aria-label', `${index + 1}位 ${nickname} ${score.textContent}`);
        item.append(name, score);
        leaderboardList.appendChild(item);
    }

    showLeaderboardMessage('');
}

async function importLocalStats(userId) {
    if (importingStatsForUserId === userId) return;
    importingStatsForUserId = userId;

    try {
        const localStatsOwner = localStorage.getItem(importedLocalStatsUserKey);
        const shouldImportLocalStats = !localStatsOwner || localStatsOwner === userId;

        if (shouldImportLocalStats) {
            let error;
            try {
                ({ error } = await supabaseClient.rpc('import_local_stats', {
                    p_total_coins_earned: saveData.totalCoinsEarned,
                    p_total_play_seconds: saveData.totalPlaySeconds,
                    p_best_survival_easy: saveData.bestSurvivalByDifficulty.easy,
                    p_best_survival_normal: saveData.bestSurvivalByDifficulty.normal,
                    p_best_survival_hard: saveData.bestSurvivalByDifficulty.hard,
                    p_character_levels: getCharacterLevelsForRanking(),
                    p_best_score: saveData.bestScore
                }));
            } catch (requestError) {
                console.error('端末内の記録をアカウントへ移行できませんでした。', requestError);
                setAccountMessage('端末内の記録を同期できませんでした。通信を確認してください。', true);
                return;
            }

            if (error) {
                console.error('端末内の記録をアカウントへ移行できませんでした。', error);
                setAccountMessage('端末内の記録を同期できませんでした。時間をおいて再度お試しください。', true);
                return;
            }

            if (!localStatsOwner) {
                localStorage.setItem(importedLocalStatsUserKey, userId);
            }
        } else {
            setAccountMessage(
                'この端末の記録は別のアカウントに同期済みのため、今回は同期していません。',
                true
            );
        }

        await flushPendingRuns(userId);
        await loadLeaderboard();
    } finally {
        importingStatsForUserId = null;
    }
}

async function flushPendingRuns(userId = authSession?.user?.id) {
    if (
        !supabaseClient ||
        !userId ||
        authSession?.user?.id !== userId ||
        flushingPendingRuns
    ) return;

    flushingPendingRuns = true;
    const pendingRuns = getPendingRuns();
    if (!pendingRuns) {
        flushingPendingRuns = false;
        return;
    }
    const remainingRuns = [];

    try {
        for (const run of pendingRuns) {
            if (run.userId !== userId) {
                remainingRuns.push(run);
                continue;
            }

            let error;
            try {
                ({ error } = await supabaseClient.rpc('record_game_run', {
                    p_run_id: run.runId,
                    p_play_seconds: run.playSeconds,
                    p_coins_earned: run.coinsEarned,
                    p_difficulty: run.difficulty,
                    p_survival_seconds: run.survivalSeconds,
                    p_character_key: run.characterKey || null,
                    p_character_level: run.characterLevel ?? null,
                    p_score: Number.isSafeInteger(run.score) ? run.score : 0
                }));
            } catch (requestError) {
                console.error('ゲーム記録を送信できませんでした。', requestError);
                remainingRuns.push(run, ...pendingRuns.slice(pendingRuns.indexOf(run) + 1));
                showLeaderboardMessage('ゲーム記録を送信できませんでした。通信を確認して再読み込みしてください。', true);
                break;
            }

            if (error) {
                console.error('ゲーム記録を送信できませんでした。', error);
                remainingRuns.push(run, ...pendingRuns.slice(pendingRuns.indexOf(run) + 1));
                showLeaderboardMessage('ゲーム記録を送信できませんでした。通信を確認して再読み込みしてください。', true);
                break;
            }
        }

        savePendingRuns(remainingRuns);
        if (remainingRuns.length === 0) {
            await loadLeaderboard();
        }
    } finally {
        flushingPendingRuns = false;
    }
}

async function getAuthEmailForUsername(username) {
    if (!window.crypto?.subtle) {
        throw new Error('Secure browser cryptography is unavailable.');
    }

    const normalizedUsername = username.trim().toLowerCase();
    const usernameBytes = new TextEncoder().encode(normalizedUsername);
    const digest = await window.crypto.subtle.digest('SHA-256', usernameBytes);
    const usernameHash = Array.from(new Uint8Array(digest), byte =>
        byte.toString(16).padStart(2, '0')
    ).join('');
    const authDomain = new URL(supabaseConfig.url).hostname;

    return `${usernameHash.slice(0, 48)}@${authDomain}`;
}

async function registerAccount(event) {
    event.preventDefault();

    if (!supabaseClient) {
        setAccountMessage('Supabaseの接続設定がまだ完了していません。', true);
        return;
    }

    const nickname = document.getElementById('account-nickname').value.trim();
    const password = document.getElementById('account-password').value;
    if (!nickname) {
        setAccountMessage('ユーザー名を入力してください。', true);
        return;
    }

    let isAvailable;
    let availabilityError;
    try {
        ({ data: isAvailable, error: availabilityError } =
            await supabaseClient.rpc('is_nickname_available', {
                p_nickname: nickname
            }));
    } catch (requestError) {
        console.error('ユーザー名を確認できませんでした。', requestError);
        setAccountMessage('ユーザー名を確認できませんでした。設定を確認してください。', true);
        return;
    }

    if (availabilityError) {
        console.error('ユーザー名を確認できませんでした。', availabilityError);
        setAccountMessage('ユーザー名を確認できませんでした。設定を確認してください。', true);
        return;
    }
    if (!isAvailable) {
        setAccountMessage('そのユーザー名はすでに使われています。別の名前を入力してください。', true);
        return;
    }

    let authEmail;
    try {
        authEmail = await getAuthEmailForUsername(nickname);
    } catch (error) {
        console.error('ユーザー名の認証情報を作成できませんでした。', error);
        setAccountMessage('安全なユーザー名認証を利用できません。HTTPS接続でお試しください。', true);
        return;
    }

    let data;
    let error;
    try {
        ({ data, error } = await supabaseClient.auth.signUp({
            email: authEmail,
            password,
            options: { data: { nickname } }
        }));
    } catch (requestError) {
        console.error('アカウントを作成できませんでした。', requestError);
        setAccountMessage('アカウントを作成できませんでした。通信を確認してください。', true);
        return;
    }

    if (error) {
        console.error('アカウントを作成できませんでした。', error);
        setAccountMessage(
            error.code === '23505'
                ? 'そのユーザー名はすでに使われています。別の名前を入力してください。'
                : error.message,
            true
        );
        return;
    }

    if (data.session) {
        authSession = data.session;
        updateAccountAuthUI();
        await importLocalStats(data.user.id);
    } else {
        setAccountMessage(
            '登録できませんでした。Supabaseの設定でメール確認を無効にしてください。',
            true
        );
    }
}

async function loginAccount() {
    if (!supabaseClient) {
        setAccountMessage('Supabaseの接続設定がまだ完了していません。', true);
        return;
    }

    const nickname = document.getElementById('account-nickname').value.trim();
    const password = document.getElementById('account-password').value;
    if (!nickname || !password) {
        setAccountMessage('ユーザー名とパスワードを入力してください。', true);
        return;
    }

    let authEmail;
    try {
        authEmail = await getAuthEmailForUsername(nickname);
    } catch (error) {
        console.error('ユーザー名の認証情報を作成できませんでした。', error);
        setAccountMessage('安全なユーザー名認証を利用できません。HTTPS接続でお試しください。', true);
        return;
    }

    let data;
    let error;
    try {
        ({ data, error } = await supabaseClient.auth.signInWithPassword({
            email: authEmail,
            password
        }));
    } catch (requestError) {
        console.error('ログインできませんでした。', requestError);
        setAccountMessage('ログインできませんでした。通信を確認してください。', true);
        return;
    }

    if (error) {
        console.error('ログインできませんでした。', error);
        setAccountMessage(error.message, true);
        return;
    }

    authSession = data.session;
    updateAccountAuthUI();
    await importLocalStats(data.user.id);
}

// 味方キャラクター
const allyCharacters = {
    strawberry: {
        icon: '🍓',
        name: '🍓 イチゴ',
        rarity: 'common',
        desc: '攻撃: 種飛ばし / 防御: ヘタ盾',
        detail: '甘酸っぱい正義の味方。ピンチの時はヘタの盾で鬼を弾き返す！'
    },
    orange: {
        icon: '🍊',
        name: '🍊 ミカン',
        rarity: 'common',
        desc: 'スキル: 皮を脱いで前方に少し移動',
        detail: '皮を脱いで身軽になるミカン。前方へ少しダッシュして鬼から逃げる。'
    },
    grape: {
        icon: '🍇',
        name: '🍇 ブドウ',
        rarity: 'common',
        desc: 'スキル: 分身バラバラ＆合体',
        detail: '粒がバラバラに分身して鬼を盛大に惑わせるトリッキーなファイター。'
    },
    watermelon: {
        icon: '🍉',
        name: '🍉 スイカ',
        rarity: 'rare',
        desc: '攻撃: 種地雷 / 防御: 頑丈な皮',
        detail: '硬い皮と重い体躯が自慢のタンク役。地雷で鬼の足止めをする。'
    },
    banana: {
        icon: '🍌',
        name: '🍌 バナナ',
        rarity: 'rare',
        desc: '攻撃: 皮トラップ / 防御: ダッシュ',
        detail: '驚異的な俊足とバナナの皮トラップで鬼を派手に転ばせる。'
    },
    melon: {
        icon: '🍈',
        name: '🍈 メロン',
        rarity: 'superRare',
        desc: 'スキル: 爆弾網メロンネット',
        detail: '高級感あふれる網目模様のパワー系フルーツ。周囲に種をばらまく。'
    },
    peach: {
        icon: '🍑',
        name: '🍑 モモ',
        rarity: 'superRare',
        desc: 'スキル: 桃源郷バリア＆回復',
        detail: '優しく包み込むようなオーラで高得点ボーナスをもたらす幸運のモモ。'
    },
    pear: {
        icon: '🍐',
        name: '🍐 ナシ',
        rarity: 'common',
        desc: 'スキル: みずみずしいバリア',
        detail: 'みずみずしい力で長時間身を守る、さわやかなナシ。'
    },
    mango: {
        icon: '🥭',
        name: '🥭 マンゴー',
        rarity: 'ultraRare',
        desc: 'スキル: トロピカルダッシュ',
        detail: '南国の勢いで一気に加速する、元気いっぱいのマンゴー。'
    },
    blueberry: {
        icon: '🫐',
        name: '🫐 ブルーベリー',
        rarity: 'ultraRare',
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

const gachaRarities = {
    common: { name: 'ノーマル', weight: 55 },
    rare: { name: 'レア', weight: 30 },
    superRare: { name: 'スーパーレア', weight: 12 },
    ultraRare: { name: 'ウルトラレア', weight: 3 }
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

function getCharacterLevelsForRanking() {
    return Object.keys(allyCharacters).reduce((levels, key) => {
        levels[key] = getCharacterLevel(key);
        return levels;
    }, {});
}

// キャラクターの解放条件
const unlockConditions = {
    strawberry: { type: 'free' },
    orange: { type: 'coin', coins: 400 },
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
let rankingTab = 'fruit';
let rankingFruitKey = 'strawberry';
let selectedDifficulty = 'easy';
const difficultyUnlockSeconds = 5 * 60;
let difficultyUnlockState = null;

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
        phase3Speed: 3.8
    },
    hard: {
        name: 'むずかしい',
        initialSpeed: 3.2,
        phase2At: 20,
        phase2Speed: 4.2,
        phase3At: 40,
        phase3Speed: 4.8
    }
};

difficultySelect.addEventListener('click', (event) => {
    const card = event.target.closest('.difficulty-card:not(:disabled)');
    if (!card || !difficultyModes[card.dataset.difficulty]) return;

    selectedDifficulty = card.dataset.difficulty;

    updateDifficultyOptions();
    difficultyStep.style.display = 'none';
    characterStep.style.display = 'flex';
});

backToDifficultyBtn.addEventListener('click', () => {
    characterStep.style.display = 'none';
    difficultyStep.style.display = 'flex';
});

function updateDifficultyOptions() {
    const isNormalUnlocked = saveData.totalPlaySeconds >= difficultyUnlockSeconds;
    const isHardUnlocked =
        saveData.difficultyPlaySeconds.normal >= difficultyUnlockSeconds;

    if (difficultyUnlockState) {
        if (!difficultyUnlockState.normal && isNormalUnlocked) {
            showGameAnnouncement('🎉 難易度「ふつう」が解放！', 'unlock');
        }
        if (!difficultyUnlockState.hard && isHardUnlocked) {
            showGameAnnouncement('🎉 難易度「むずかしい」が解放！', 'unlock');
        }
    }
    difficultyUnlockState = {
        normal: isNormalUnlocked,
        hard: isHardUnlocked
    };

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

    updatePlayTimeDisplays();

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

async function loadRankingLeaderboard() {
    rankingContentList.replaceChildren();

    if (!supabaseClient) {
        showRankingMessage('Supabaseの接続設定後にランキングを表示します。');
        return;
    }

    showRankingMessage('ランキングを読み込み中…');
    let data;
    let error;

    try {
        if (rankingTab === 'fruit') {
            ({ data, error } = await supabaseClient.rpc(
                'get_character_level_leaderboard',
                { p_character_key: rankingFruitKey }
            ));
        } else {
            ({ data, error } = await supabaseClient.rpc(
                'get_total_level_leaderboard'
            ));
        }
    } catch (requestError) {
        console.error('プレイヤーランキングを取得できませんでした。', requestError);
        showRankingMessage('ランキングを取得できませんでした。通信を確認してください。', true);
        return;
    }

    if (error) {
        console.error('プレイヤーランキングを取得できませんでした。', error);
        const schemaNotApplied =
            error.code === 'PGRST202' || error.code === '42703';
        showRankingMessage(
            schemaNotApplied
                ? 'ランキング用のSupabaseスキーマが未適用です。supabase-schema.sqlを適用してください。'
                : 'ランキングを取得できませんでした。設定を確認してください。',
            true
        );
        return;
    }

    if (!data.length) {
        showRankingMessage('まだランキング記録がありません。');
        return;
    }

    for (const [index, entry] of data.entries()) {
        const card = document.createElement('div');
        const position = document.createElement('span');
        const icon = document.createElement('span');
        const name = document.createElement('span');
        const level = document.createElement('span');
        const nickname = typeof entry.nickname === 'string' &&
            entry.nickname.trim()
            ? entry.nickname.trim()
            : 'プレイヤー';
        const value = Number(
            rankingTab === 'fruit'
                ? entry.character_level
                : entry.total_level
        );

        card.className = 'ranking-card';
        position.className = 'ranking-position';
        icon.className = 'ranking-icon';
        name.className = 'ranking-name';
        level.className = 'ranking-level';
        position.textContent = `${index + 1}位`;
        icon.textContent = rankingTab === 'fruit'
            ? allyCharacters[rankingFruitKey].icon
            : '👤';
        name.textContent = nickname;
        level.textContent = `Lv.${value}`;

        card.append(position, icon, name, level);
        rankingContentList.appendChild(card);
    }

    showRankingMessage('');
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

openAccountBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    accountScreen.style.display = 'flex';
    updateAccountAuthUI();
    loadLeaderboard();
});

closeAccountBtn.addEventListener('click', () => {
    accountScreen.style.display = 'none';
    startScreen.style.display = 'flex';
    updateCharSelect();
});

accountAuthForm.addEventListener('submit', registerAccount);
accountLoginBtn.addEventListener('click', loginAccount);
leaderboardType.addEventListener('change', loadLeaderboard);

accountLogoutBtn.addEventListener('click', async () => {
    if (!supabaseClient) return;

    let error;
    try {
        ({ error } = await supabaseClient.auth.signOut());
    } catch (requestError) {
        console.error('ログアウトできませんでした。', requestError);
        setAccountMessage('ログアウトできませんでした。通信を確認してください。', true);
        return;
    }

    if (error) {
        console.error('ログアウトできませんでした。', error);
        setAccountMessage(error.message, true);
    }
});

if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((_event, session) => {
        authSession = session;
        updateAccountAuthUI();
        setTimeout(() => {
            if (session?.user) {
                importLocalStats(session.user.id);
            } else {
                loadLeaderboard();
            }
        }, 0);
    });

    supabaseClient.auth.getSession().then(({ data, error }) => {
        if (error) {
            console.error('ログイン状態を確認できませんでした。', error);
            setAccountMessage('ログイン状態を確認できませんでした。', true);
            return;
        }

        authSession = data.session;
        updateAccountAuthUI();
        if (authSession?.user) {
            importLocalStats(authSession.user.id);
        }
    }).catch(error => {
        console.error('ログイン状態を確認できませんでした。', error);
        setAccountMessage('ログイン状態を確認できませんでした。通信を確認してください。', true);
    });
} else {
    updateAccountAuthUI();
}

gameOverZukanBtn.addEventListener('click', () => {
    gameoverScreen.style.display = 'none';
    zukanScreen.style.display = 'flex';
    renderZukan();
});

openRankingBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    rankingScreen.style.display = 'flex';
    loadRankingLeaderboard();
});

closeRankingBtn.addEventListener('click', () => {
    rankingScreen.style.display = 'none';
    startScreen.style.display = 'flex';
    updateCharSelect();
});

gameOverRankingBtn.addEventListener('click', () => {
    gameoverScreen.style.display = 'none';
    rankingScreen.style.display = 'flex';
    loadRankingLeaderboard();
});

function populateRankingFruitSelect() {
    rankingFruitSelect.replaceChildren();

    Object.keys(allyCharacters).forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent =
            `${allyCharacters[key].icon} ${allyCharacters[key].name.replace(allyCharacters[key].icon, '').trim()}`;
        rankingFruitSelect.appendChild(option);
    });

    rankingFruitSelect.value = rankingFruitKey;
}

tabRankingFruit.addEventListener('click', () => {
    rankingTab = 'fruit';
    tabRankingFruit.classList.add('active');
    tabRankingTotal.classList.remove('active');
    rankingFruitFilter.style.display = 'flex';
    loadRankingLeaderboard();
});

tabRankingTotal.addEventListener('click', () => {
    rankingTab = 'total';
    tabRankingTotal.classList.add('active');
    tabRankingFruit.classList.remove('active');
    rankingFruitFilter.style.display = 'none';
    loadRankingLeaderboard();
});

rankingFruitSelect.addEventListener('change', () => {
    rankingFruitKey = rankingFruitSelect.value;
    loadRankingLeaderboard();
});

populateRankingFruitSelect();

// ガチャ画面
function getLockedGachaKeys() {
    return Object.keys(allyCharacters).filter(key =>
        unlockConditions[key]?.type !== 'paid' &&
        !saveData.unlocked.includes(key)
    );
}

function getGachaOdds(lockedKeys) {
    const availableRarities = Object.keys(gachaRarities).filter(rarity =>
        lockedKeys.some(key => allyCharacters[key].rarity === rarity)
    );
    const totalWeight = availableRarities.reduce(
        (total, rarity) => total + gachaRarities[rarity].weight,
        0
    );

    return Object.fromEntries(
        Object.keys(gachaRarities).map(rarity => [
            rarity,
            availableRarities.includes(rarity)
                ? gachaRarities[rarity].weight / totalWeight
                : 0
        ])
    );
}

function updateGachaOdds() {
    const lockedKeys = getLockedGachaKeys();
    if (lockedKeys.length === 0) {
        gachaOdds.textContent = '未所持キャラはいません';
        return;
    }

    const odds = getGachaOdds(lockedKeys);
    gachaOdds.textContent = Object.entries(gachaRarities)
        .filter(([rarity]) => odds[rarity] > 0)
        .map(([rarity, settings]) => `${settings.name} ${Math.round(odds[rarity] * 100)}%`)
        .join(' ／ ');
}

function drawGachaCharacter(lockedKeys) {
    const odds = getGachaOdds(lockedKeys);
    let cumulativeProbability = 0;
    const rarityRoll = Math.random();
    const selectedRarity = Object.keys(gachaRarities).find(rarity => {
        cumulativeProbability += odds[rarity];
        return rarityRoll < cumulativeProbability;
    }) || Object.keys(gachaRarities).find(rarity => odds[rarity] > 0);
    const candidates = lockedKeys.filter(
        key => allyCharacters[key].rarity === selectedRarity
    );

    return candidates[Math.floor(Math.random() * candidates.length)];
}

openGachaBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    gachaScreen.style.display = 'flex';
    gachaResult.textContent = '何が出るかな…？';
    updateGachaOdds();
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
    updateGachaOdds();
});

// ガチャ処理
spinGachaBtn.addEventListener('click', () => {
    const lockedKeys = getLockedGachaKeys();
    if (lockedKeys.length === 0) {
        gachaResult.textContent = '全キャラ所持済み！ガチャは回せません。';
        updateGachaOdds();
        return;
    }

    if (saveData.coins < 100) {
        gachaResult.textContent =
            'コインが足りないよ！（あと ' + (100 - saveData.coins) + '枚）';
        return;
    }

    saveData.coins -= 100;
    saveGame();

    coinDisplay.textContent = saveData.coins;

    const gotKey = drawGachaCharacter(lockedKeys);

    saveData.unlocked.push(gotKey);
    saveGame();

    gachaResult.textContent =
        `🎉 新キャラ【${gachaRarities[allyCharacters[gotKey].rarity].name}】${allyCharacters[gotKey].name} GET! 🎉`;

    updateGachaOdds();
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
const gameAnnouncementQueue = [];
let isGameAnnouncementShowing = false;

function showGameAnnouncement(message, type = 'level-up') {
    gameAnnouncementQueue.push({ message, type });
    showNextGameAnnouncement();
}

function showNextGameAnnouncement() {
    if (isGameAnnouncementShowing || gameAnnouncementQueue.length === 0) return;

    const announcement = gameAnnouncementQueue.shift();
    isGameAnnouncementShowing = true;
    levelUpToast.textContent = announcement.message;
    levelUpToast.classList.toggle('unlock', announcement.type === 'unlock');
    levelUpToast.classList.toggle('enemy-change', announcement.type === 'enemy-change');
    void levelUpToast.offsetWidth;
    levelUpToast.classList.add('show');
}

function showLevelUpAnimation(previousLevel, currentLevel) {
    showGameAnnouncement(
        `🎉 レベルアップ！ Lv.${previousLevel} → Lv.${currentLevel} 🎉`
    );
}

levelUpToast.addEventListener('animationend', event => {
    if (event.animationName === 'level-up-celebration') {
        levelUpToast.classList.remove('show', 'unlock', 'enemy-change');
        isGameAnnouncementShowing = false;
        showNextGameAnnouncement();
    }
});

let timerInterval = null;
let lastFrameTime = null;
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
    clones: [],
    facingX: 1,
    facingY: 0,
    peelTimer: 0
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
    const target = e.target;
    const isFormField = target instanceof HTMLElement && (
        target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
    );
    if (gameState !== 'PLAYING' || isFormField) return;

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

    } else if (selectedChar === 'orange') {
        const peelDistance = 55;

        player.x = Math.max(
            player.radius,
            Math.min(canvas.width - player.radius,
                player.x + player.facingX * peelDistance)
        );
        player.y = Math.max(
            player.radius,
            Math.min(canvas.height - player.radius,
                player.y + player.facingY * peelDistance)
        );
        player.peelTimer = 30;
        player.skillCdTimer = 180;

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
    levelUpToast.classList.remove('show', 'unlock');
    levelUpToast.textContent = '';
    gameAnnouncementQueue.length = 0;
    isGameAnnouncementShowing = false;
    runUserId = authSession?.user?.id || null;
    runId = makeRunId();
    lastFrameTime = null;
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
    player.facingX = 1;
    player.facingY = 0;
    player.peelTimer = 0;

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
            const previousLevel = getCharacterLevel(selectedChar);
            getCharacterProgress(selectedChar).experience++;
            runExperience++;
            const currentLevel = getCharacterLevel(selectedChar);
            if (currentLevel > previousLevel) {
                showLevelUpAnimation(previousLevel, currentLevel);
            }

            saveData.totalPlaySeconds++;
            saveData.difficultyPlaySeconds[selectedDifficulty]++;
            checkTimeUnlocks();
            updateDifficultyOptions();

            if (gameTime % 5 === 0) earnedCoins += 1;

            timeDisplay.textContent = gameTime;
            scoreDisplay.textContent = score;
            coinDisplay.textContent = saveData.coins + earnedCoins;

            updatePlayTimeDisplays();

            saveGame();

            // 難易度ごとのボス進化タイミング
            if (gameTime >= difficulty.phase2At && oni.level === 1) {
                oni.level = 2;
                oni.speed = difficulty.phase2Speed;
                showGameAnnouncement(
                    `👹 鬼が進化！ Lv.1 → Lv.2：${enemyCharacters[1].name}`,
                    'enemy-change'
                );
            }

            if (gameTime >= difficulty.phase3At && oni.level === 2) {
                oni.level = 3;
                oni.speed = difficulty.phase3Speed;
                showGameAnnouncement(
                    `👹 鬼が進化！ Lv.2 → Lv.3：${enemyCharacters[2].name}`,
                    'enemy-change'
                );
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
function update(timestamp) {
    if (gameState !== 'PLAYING') return;

    const frameScale = lastFrameTime === null
        ? 1
        : Math.min((timestamp - lastFrameTime) / (1000 / 60), 3);
    lastFrameTime = timestamp;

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

        player.x += moveX * player.speed * frameScale;
        player.y += moveY * player.speed * frameScale;
        player.facingX = moveX;
        player.facingY = moveY;

        targetX = player.x;
        targetY = player.y;

    } else if (activeTouchId !== null) {
        let dx = targetX - player.x;
        let dy = targetY - player.y;
        let dist = Math.hypot(dx, dy);

        if (dist > 2) {
            const touchSpeed = Math.min(player.speed * frameScale, dist);
            player.x += (dx / dist) * touchSpeed;
            player.y += (dy / dist) * touchSpeed;
            player.facingX = dx / dist;
            player.facingY = dy / dist;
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
    if (player.peelTimer > 0) player.peelTimer--;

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

    oni.x += Math.cos(angleToPlayer) * currentOniSpeed * frameScale;
    oni.y += Math.sin(angleToPlayer) * currentOniSpeed * frameScale;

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
    saveData.totalCoinsEarned += earnedCoins;
    saveData.bestSurvivalByDifficulty[selectedDifficulty] = Math.max(
        saveData.bestSurvivalByDifficulty[selectedDifficulty],
        gameTime
    );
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
    if (runUserId && runId) {
        const pendingRuns = getPendingRuns();
        if (pendingRuns) {
            pendingRuns.push({
                userId: runUserId,
                runId,
                playSeconds: gameTime,
                coinsEarned: earnedCoins,
                difficulty: selectedDifficulty,
                survivalSeconds: gameTime,
                characterKey: selectedChar,
                characterLevel,
                score
            });
            savePendingRuns(pendingRuns);
            flushPendingRuns(runUserId);
        }
    }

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
    } else if (selectedChar === 'orange') {
        drawOrange(player.x, player.y, player.radius, player.peelTimer > 0);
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

// ミカンの描画
function drawOrange(x, y, radius, isPeeling) {
    ctx.save();
    ctx.translate(x, y);

    if (isPeeling) {
        ctx.strokeStyle = '#f39c12';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.arc(0, 0, radius + 9, -1.1, 1.1);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, radius + 13, 1.8, 3.1);
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9f43';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e67e22';
    ctx.stroke();

    ctx.fillStyle = '#2ed573';
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(-8, -radius - 7);
    ctx.lineTo(2, -radius - 4);
    ctx.lineTo(8, -radius - 9);
    ctx.lineTo(7, -radius);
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
function gameLoop(timestamp) {
    update(timestamp);
    draw();
}

draw();

