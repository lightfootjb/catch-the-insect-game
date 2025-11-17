const screens = document.querySelectorAll(".screen");
const chooseInsectBtns = document.querySelectorAll(".choose-insect-btn");
const startBtn = document.getElementById("start-btn");
const gameContainer = document.getElementById("game-container");
const timeEl = document.getElementById("time");
const scoreEl = document.getElementById("score");
const message = document.getElementById("message");
const messageText = document.getElementById("message-text"); 
const highScoreEl = document.getElementById("high-score");
const playAgainBtn = document.getElementById("play-again-btn"); 

let seconds = 0;
let score = 0;
let selectedInsect = {};
let timeInterval = null;
let gameOver = false;

// round is 30 seconds
const maxTime = 30;

// Movement speed
let baseMoveDelay = 2000;

// High score tracking using localStorage
let highScore = parseInt(localStorage.getItem("insectHighScore")) || 0;
highScoreEl.innerText = `High Score: ${highScore}`;

startBtn.addEventListener("click", () => screens[0].classList.add("up"));

chooseInsectBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const img = btn.querySelector("img");
    const src = img.getAttribute("src");
    const alt = img.getAttribute("alt");

    selectedInsect = { src, alt };

    screens[1].classList.add("up");

    setTimeout(createInsect, 1000);
    startGame();
  });
});

// Play Again button restarts round
playAgainBtn.addEventListener("click", resetGame);

function startGame() {
  timeInterval = setInterval(increaseTime, 1000);
}

function increaseTime() {
  if (gameOver) return;

  seconds++;

  let m = Math.floor(seconds / 60);
  let s = seconds % 60;
  m = m < 10 ? `0${m}` : m;
  s = s < 10 ? `0${s}` : s;
  timeEl.innerHTML = `Time: ${m}:${s}`;

  // end game when reaches maxTime
  if (seconds >= maxTime) {
    endGame();
  }
}

function createInsect() {
  if (gameOver) return;

  const insect = document.createElement("div");
  insect.classList.add("insect");

  const { x, y } = getRandomLocation();
  insect.style.top = `${y}px`;
  insect.style.left = `${x}px`;

  insect.innerHTML = `
    <img
      src="${selectedInsect.src}"
      alt="${selectedInsect.alt}"
      style="transform: rotate(${Math.random() * 360}deg)"
    />
  `;

  insect.addEventListener("click", catchInsect);

  gameContainer.appendChild(insect);

  // Insects now move around the screen automatically
  startInsectMovement(insect);
}

function getRandomLocation() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  const x = Math.random() * (width - 200) + 100;
  const y = Math.random() * (height - 200) + 100;

  return { x, y };
}

// Makes each insect moves faster as game time increases
function startInsectMovement(insect) {
  const move = () => {
    if (gameOver || !document.body.contains(insect)) return;

    const { x, y } = getRandomLocation();
    insect.style.top = `${y}px`;
    insect.style.left = `${x}px`;

    // Delay decreases as seconds increase
    const currentDelay = Math.max(400, baseMoveDelay - seconds * 30);
    insect.moveTimeoutId = setTimeout(move, currentDelay);
  };

  // First move happens after initial base delay
  insect.moveTimeoutId = setTimeout(move, baseMoveDelay);
}

function catchInsect() {
  if (gameOver) return;

  increaseScore();

  if (this.moveTimeoutId) {
    clearTimeout(this.moveTimeoutId);
  }

  this.classList.add("caught");
  setTimeout(() => this.remove(), 2000);

  addInsects();
}

function addInsects() {
  if (gameOver) return;

  setTimeout(createInsect, 1000);
  setTimeout(createInsect, 1500);
}

function increaseScore() {
  score++;
  scoreEl.innerHTML = `Score: ${score}`;
}

// End of round when timer hits 30s
function endGame() {
  if (gameOver) return;
  gameOver = true;

  clearInterval(timeInterval);

  document.querySelectorAll(".insect").forEach((insect) => {
    if (insect.moveTimeoutId) {
      clearTimeout(insect.moveTimeoutId);
    }
    insect.remove();
  });

  // Update high score if better
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("insectHighScore", highScore);
    highScoreEl.innerText = `High Score: ${highScore}`;
  }

  // Show message + Play Again button
  messageText.innerHTML = `Time's up! ⏰<br>Your score: ${score}`;
  message.classList.add("visible");
  playAgainBtn.style.display = "inline-block";
}

// Reset game
function resetGame() {
  document.querySelectorAll(".insect").forEach((insect) => {
    if (insect.moveTimeoutId) {
      clearTimeout(insect.moveTimeoutId);
    }
    insect.remove();
  });

  // Reset state
  gameOver = false;
  seconds = 0;
  score = 0;

  timeEl.innerHTML = "Time: 00:00";
  scoreEl.innerHTML = "Score: 0";

  messageText.innerHTML = `Are you annoyed yet? <br />You are playing an impossible game!`;
  message.classList.remove("visible");
  playAgainBtn.style.display = "none";

  startGame();
  setTimeout(createInsect, 1000);
}
