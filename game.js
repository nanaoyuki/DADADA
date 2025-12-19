// --- DOM要素の取得 ---
const targetLetterDisplay = document.getElementById('target-letter');
const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const startButton = document.getElementById('start-button');
const resultDisplay = document.getElementById('result-display');
const nameInputScreen = document.getElementById('name-input-screen');
const gameContainer = document.getElementById('game-container');
const playerNameInput = document.getElementById('player-name-input');
const confirmNameButton = document.getElementById('confirm-name-button');
const rankingContainer = document.getElementById('ranking-container');
const homeButton = document.getElementById('home-button');
const buttonContainer = document.getElementById('button-container');

// --- ゲーム設定 ---
const GAME_TIME_SECONDS = 20;
const PENALTY_SECONDS = 1;
const KEYS = ['a', 'b', 'c'];
const RANKING_STORAGE_KEY = 'gameRanking';
const MAX_RANKING_SIZE = 5;

// --- ゲームの状態変数 ---
let score = 0;
let timeLeft = GAME_TIME_SECONDS;
let currentTarget = '';
let gameInterval = null;
let isPlaying = false;
let playerName = '';

// --- イベントリスナー ---
// 名前入力の決定ボタン
confirmNameButton.addEventListener('click', confirmPlayerName);

// Enterキーでも名前を決定できるようにする
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        confirmPlayerName();
    }
});

// スタートボタンが押されたらゲーム開始
startButton.addEventListener('click', startGame);

// ホームに戻るボタン
homeButton.addEventListener('click', returnToHome);

// キーが押された時の処理
window.addEventListener('keydown', handleKeyPress);

// ページ読み込み時にランキングを表示
window.addEventListener('DOMContentLoaded', () => {
    displayRanking();
});

// --- 関数定義 ---

/**
 * プレイヤー名を確定する
 */
function confirmPlayerName() {
    const name = playerNameInput.value.trim();

    if (name === '') {
        alert('名前を入力してください');
        return;
    }

    playerName = name;

    // 名前入力画面を非表示にし、ゲーム画面とランキングを表示
    nameInputScreen.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    rankingContainer.classList.add('show');
}

/**
 * ホーム画面（名前入力画面）に戻る
 */
function returnToHome() {
    // ゲーム画面とランキングを非表示
    gameContainer.classList.add('hidden');
    rankingContainer.classList.remove('show');

    // 名前入力画面を表示
    nameInputScreen.classList.remove('hidden');

    // 入力欄をクリア
    playerNameInput.value = '';

    // ゲーム状態をリセット
    score = 0;
    timeLeft = GAME_TIME_SECONDS;
    isPlaying = false;
    playerName = '';

    // UI要素をリセット
    scoreDisplay.textContent = 0;
    timeDisplay.textContent = GAME_TIME_SECONDS;
    targetLetterDisplay.textContent = 'Start';
    targetLetterDisplay.classList.remove('countdown-mode');
    startButton.textContent = 'START';
    resultDisplay.classList.add('hidden');
    buttonContainer.classList.add('hidden');
}

/**
 * ランキングデータを取得する
 */
function getRankingData() {
    const data = localStorage.getItem(RANKING_STORAGE_KEY);
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

/**
 * ランキングデータを保存する
 */
function saveRankingData(ranking) {
    localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(ranking));
}

/**
 * スコアをランキングに追加する
 */
function addScoreToRanking(name, scoreValue) {
    const ranking = getRankingData();

    // 新しいスコアを追加
    ranking.push({ name, score: scoreValue });

    // スコアで降順ソート
    ranking.sort((a, b) => b.score - a.score);

    // 上位5件のみ保持
    const topRanking = ranking.slice(0, MAX_RANKING_SIZE);

    // 保存
    saveRankingData(topRanking);

    // 表示を更新
    displayRanking();
}

/**
 * ランキングを画面に表示する
 */
function displayRanking() {
    const ranking = getRankingData();

    // 1位から5位までの各要素を取得して更新
    for (let i = 1; i <= MAX_RANKING_SIZE; i++) {
        const rankItem = document.querySelector(`.ranking-item[data-rank="${i}"]`);
        if (rankItem === null) {
            continue;
        }

        const nameElement = rankItem.querySelector('.rank-name');
        const scoreElement = rankItem.querySelector('.rank-score');

        if (ranking[i - 1] !== undefined) {
            // データがある場合
            nameElement.textContent = ranking[i - 1].name;
            scoreElement.textContent = ranking[i - 1].score;
        } else {
            // データがない場合
            nameElement.textContent = '---';
            scoreElement.textContent = '-';
        }
    }
}

/**
 * ゲームを開始する（カウントダウンを開始）
 */
function startGame() {
    // スタートボタンを非表示
    startButton.classList.add('hidden');
    buttonContainer.classList.add('hidden');

    // カウントダウンを開始
    startCountdown();
}

/**
 * 3秒カウントダウンを実行
 */
function startCountdown() {
    let countdownValue = 3;

    // target-letterにカウントダウンを表示
    targetLetterDisplay.classList.add('countdown-mode');
    targetLetterDisplay.textContent = countdownValue;

    const countdownInterval = setInterval(() => {
        countdownValue--;

        if (countdownValue > 0) {
            targetLetterDisplay.textContent = countdownValue;
        } else {
            // カウントダウン終了
            clearInterval(countdownInterval);
            targetLetterDisplay.classList.remove('countdown-mode');

            // ゲーム本体を開始
            startGameActual();
        }
    }, 1000);
}

/**
 * ゲーム本体を開始する
 */
function startGameActual() {
    // 状態リセット
    score = 0;
    timeLeft = GAME_TIME_SECONDS;
    isPlaying = true;

    // UIリセット
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;
    resultDisplay.classList.add('hidden'); // 結果を隠す

    // 最初の文字をセット
    nextTarget();

    // 1秒ごとにタイマーを更新
    gameInterval = setInterval(updateTimer, 1000);
}

/**
 * 1秒ごとにタイマーを更新する
 */
function updateTimer() {
    timeLeft--;
    timeDisplay.textContent = timeLeft;

    if (timeLeft <= 0) {
        endGame();
    }
}

/**
 * 次のターゲット文字をセットする
 */
function nextTarget() {
    // KEYS配列からランダムに1つ選ぶ
    const randomIndex = Math.floor(Math.random() * KEYS.length);
    currentTarget = KEYS[randomIndex];

    // 画面に表示
    targetLetterDisplay.textContent = currentTarget.toUpperCase();

    // フィードバックのクラスをリセット（通常の白背景に戻す）
    targetLetterDisplay.classList.remove('correct-feedback', 'wrong-feedback', 'flash-animation');
}

/**
 * キー入力の処理
 */
function handleKeyPress(e) {
    // ゲームが実行中でなければ処理しない
    if (!isPlaying) return;

    // 押されたキーがa, b, c以外なら処理しない
    if (!KEYS.includes(e.key)) return;

    if (e.key === currentTarget) {
        // --- 正解 ---
        score++;
        scoreDisplay.textContent = score;

        // 正解のフィードバック（瞬時に緑色表示）
        targetLetterDisplay.classList.remove('wrong-feedback');
        targetLetterDisplay.classList.add('correct-feedback');

        // 次の問題へ即座に移行
        nextTarget();
    } else {
        // --- 不正解 (ペナルティ) ---
        timeLeft -= PENALTY_SECONDS;

        // 0秒以下になったら即終了
        if (timeLeft <= 0) {
            timeLeft = 0;
            endGame();
        }
        timeDisplay.textContent = timeLeft; // ペナルティ後の時間を即時反映

        // 不正解のフィードバック（一瞬だけ赤色表示）
        targetLetterDisplay.classList.remove('correct-feedback');
        targetLetterDisplay.classList.add('wrong-feedback');

        // 100ミリ秒後に赤色を消す
        setTimeout(() => {
            targetLetterDisplay.classList.remove('wrong-feedback');
        }, 100);
    }
}

/**
 * ゲームを終了する
 */
function endGame() {
    // タイマー停止
    clearInterval(gameInterval);
    isPlaying = false;

    // 結果表示
    targetLetterDisplay.textContent = "FINISH";
    // resultDisplay.textContent = `Your Score: ${score}`;
    resultDisplay.classList.remove('hidden');

    // スタートボタンを「もう一度」として表示
    startButton.textContent = "PLAY AGAIN?";
    startButton.classList.remove('hidden');

    // ホームに戻るボタンを表示
    buttonContainer.classList.remove('hidden');

    // ランキングにスコアを追加
    addScoreToRanking(playerName, score);
}