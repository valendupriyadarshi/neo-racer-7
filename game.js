/***********************
  CANVAS SETUP
************************/
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/***********************
  AUDIO
************************/                    
const bgMusic = document.getElementById("bgMusic");
const coinSound = document.getElementById("coinSound");
const crashSound = document.getElementById("crashSound");
const nitroSound = document.getElementById("nitroSound");
const levelSound = document.getElementById("levelSound");
const achievementSound = document.getElementById("achievementSound");
const siuuSound = document.getElementById("siuuSound");
const siuuText = document.getElementById("siuuText");

/***********************
  GAME VARIABLES
************************/
let gameOver = false;
let score = 0;          
let combo = 1;
let speed = 4;
let night = false;
let particles = [];

/***********************
  PLAYER CAR
************************/
let carImage = null; 
const car = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 90,
  w: 40,
  h: 70,
  color: "cyan"
};

/***********************
  OBJECT ARRAYS
************************/
let coins = [];
let obstacles = [];
let nitros = [];

/***********************
  DAY/NIGHT BUTTON
************************/
const dayNightBtn = document.getElementById("dayNightBtn");
dayNightBtn.addEventListener("click", () => {
  night = !night;
  dayNightBtn.innerText = night ? "Day Mode" : "Night Mode";
});

/***********************
  MOBILE CONTROLS
************************/
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

if (leftBtn && rightBtn) {
  leftBtn.addEventListener("touchstart", () => {
    car.x -= 30;
    if (car.x < 0) car.x = 0;
  });

  rightBtn.addEventListener("touchstart", () => {
    car.x += 30;
    if (car.x + car.w > canvas.width) car.x = canvas.width - car.w;
  });
}

/***********************
  KEYBOARD CONTROLS (PC)
************************/
document.addEventListener("keydown", e => {
  if (bgMusic.paused) bgMusic.play();
  if (e.key === "ArrowLeft") car.x -= 20;
  if (e.key === "ArrowRight") car.x += 20;
  if (car.x < 0) car.x = 0;
  if (car.x + car.w > canvas.width) car.x = canvas.width - car.w;
});

/***********************
  SPAWN OBJECTS
************************/
function spawnObjects() {
  coins.push({ x: Math.random() * (canvas.width - 15), y: -20 });
  if (Math.random() < 0.3) obstacles.push({ x: Math.random() * (canvas.width - 30), y: -40 });
  if (Math.random() < 0.1) nitros.push({ x: Math.random() * (canvas.width - 15), y: -20 });
}

/***********************
  COLLISION CHECK
************************/
function hit(a, b, w, h) {
  return a.x < b.x + w && a.x + a.w > b.x && a.y < b.y + h && a.y + a.h > b.y;
}

/***********************
  SIUU EFFECT
************************/
function showSIUU() {
  siuuText.style.display = "block";
  siuuSound.currentTime = 0;
  siuuSound.play();
  setTimeout(() => { siuuText.style.display = "none"; }, 3000);
}

/***********************
  PARTICLE EFFECTS
************************/
function createParticles(x, y, color) {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x: x + Math.random() * 20 - 10,
      y: y + Math.random() * 20 - 10,
      dx: Math.random() * 2 - 1,
      dy: Math.random() * 2 - 1,
      alpha: 1,
      color: color
    });
  }
}

function drawParticles() {
  particles.forEach((p, i) => {
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    p.x += p.dx; p.y += p.dy; p.alpha -= 0.02;
    if (p.alpha <= 0) particles.splice(i, 1);
  });
}

/***********************
  UPDATE GAME
************************/
function update() {
  coins.forEach(c => c.y += speed);
  obstacles.forEach(o => o.y += speed);
  nitros.forEach(n => n.y += speed);

  coins = coins.filter(c => {
    if (hit(car, c, 15, 15)) {
      score += combo; combo++;
      let totalCoins = Number(localStorage.getItem("totalCoins")) || 0;
      totalCoins += 1;
      localStorage.setItem("totalCoins", totalCoins);
      coinSound.play();
      showSIUU();
      createParticles(c.x, c.y, "255,255,0");
      if (totalCoins % 50 === 0) achievementSound.play();
      if (totalCoins >= 100) night = true;
      return false;
    }
    return c.y < canvas.height;
  });

  nitros = nitros.filter(n => {
    if (hit(car, n, 15, 15)) {
      nitroSound.play();
      speed += 3;
      setTimeout(() => speed -= 3, 3000);
      createParticles(n.x, n.y, "0,255,0");
      return false;
    }
    return n.y < canvas.height;
  });

  obstacles.forEach(o => {
    if (hit(car, o, 30, 30)) { crashSound.play(); endGame(); }
  });

  drawParticles();
}

/***********************
  DRAW GAME
************************/
function draw() {
  ctx.fillStyle = night ? "#000022" : "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < canvas.height; i += 40) {
    ctx.fillStyle = "white";
    ctx.fillRect(canvas.width / 2 - 5, (i + Date.now()/10) % canvas.height, 10, 20);
  }

  ctx.fillStyle = car.color;
  ctx.fillRect(car.x, car.y, car.w, car.h);

  ctx.fillStyle = "gold"; coins.forEach(c => ctx.fillRect(c.x, c.y, 15, 15));
  ctx.fillStyle = "red"; obstacles.forEach(o => ctx.fillRect(o.x, o.y, 30, 30));
  ctx.fillStyle = "lime"; nitros.forEach(n => ctx.fillRect(n.x, n.y, 15, 15));

  ctx.fillStyle = "white"; ctx.font = "16px Arial"; ctx.fillText("Score: " + score, 10, 25);

  if (night) { ctx.fillStyle = "rgba(0,0,50,0.2)"; ctx.fillRect(0,0,canvas.width,canvas.height); }
}

/***********************
  GAME LOOP
************************/
function loop() {
  if (gameOver) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  draw();
  update();
  requestAnimationFrame(loop);
}

/***********************
  GAME OVER
************************/
function endGame() {
  gameOver = true;
  document.getElementById("gameOver").style.display = "flex";
}

/***********************
  RESTART GAME
************************/
function restartGame() {
  score = 0; combo = 1; speed = 4; night = false;
  coins = []; obstacles = []; nitros = []; particles = [];
  gameOver = false;
  document.getElementById("gameOver").style.display = "none";
  loop();
}

/***********************
  EXIT GAME
************************/
function exitGame() { location.href = "index.html"; }

/***********************
  SPAWN INTERVAL
************************/
setInterval(spawnObjects, 1200);
loop();
