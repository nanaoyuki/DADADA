// --- DOM要素の取得 ---
const targetLetterDisplay = document.getElementById('target-letter');
const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const startButton = document.getElementById('start-button');
const resultDisplay = document.getElementById('result-display');

// --- ゲーム設定 ---
const GAME_TIME_SECONDS = 20;
const PENALTY_SECONDS = 3;
const KEYS = ['a', 'b', 'c'];

// --- ゲームの状態変数 ---
let score = 0;
let timeLeft = GAME_TIME_SECONDS;
let currentTarget = '';
let gameInterval = null;
let isPlaying = false;

// --- イベントリスナー ---
// スタートボタンが押されたらゲーム開始
startButton.addEventListener('click', startGame);

// キーが押された時の処理
window.addEventListener('keydown', handleKeyPress);

// --- 関数定義 ---

/**
 * ゲームを開始する
 */
function startGame() {
    // 状態リセット
    score = 0;
    timeLeft = GAME_TIME_SECONDS;
    isPlaying = true;

    // UIリセット
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;
    resultDisplay.classList.add('hidden'); // 結果を隠す
    startButton.classList.add('hidden'); // スタートボタンを隠す
    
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

    // こだわりポイント(1): 切り替わりを視覚的に分かりやすくする
    // 一度クラスを削除してから追加し直すことで、同じ文字でもアニメーションが再生される
    targetLetterDisplay.classList.remove('flash-animation');
    // void targetLetterDisplay.offsetWidth; // 強制リフロー（今回は無くても大丈夫そう）
    targetLetterDisplay.classList.add('flash-animation');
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
        nextTarget(); // 次の問題へ
    } else {
        // --- 不正解 (ペナルティ) ---
        timeLeft -= PENALTY_SECONDS;
        
        // 0秒以下になったら即終了
        if (timeLeft <= 0) {
            timeLeft = 0;
            endGame();
        }
        timeDisplay.textContent = timeLeft; // ペナルティ後の時間を即時反映

        // 押し間違えフィードバック（任意）
        targetLetterDisplay.classList.remove('wrong-feedback');
        void targetLetterDisplay.offsetWidth; // 強制リフロー
        targetLetterDisplay.classList.add('wrong-feedback');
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
    targetLetterDisplay.textContent = "FINISH!";
    resultDisplay.textContent = `Your Score: ${score}`;
    resultDisplay.classList.remove('hidden');

    // スタートボタンを「もう一度」として表示
    startButton.textContent = "PLAY AGAIN?";
    startButton.classList.remove('hidden');
    
    // ここにフェーズ2でランキング送信処理を追加する
    // submitScore(score); 
}