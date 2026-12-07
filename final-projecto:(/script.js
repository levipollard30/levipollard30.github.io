<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Mini Putting Game</title>
<style>
  body {
    margin: 0;
    background: #1e1e1e;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    font-family: Arial, sans-serif;
  }

  canvas {
    background: #4CAF50;
    border: 4px solid #2e7d32;
    border-radius: 10px;
  }
</style>
</head>
<body>

<canvas id="game" width="800" height="500"></canvas>

<script>
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ball = {
  x: 100,
  y: 250,
  radius: 10,
  vx: 0,
  vy: 0
};

const hole = {
  x: 700,
  y: 250,
  radius: 15
};

let strokes = 0;
let dragging = false;
let dragX = 0;
let dragY = 0;
let gameWon = false;

canvas.addEventListener("mousedown", (e) => {
  if (speed() < 0.05 && !gameWon) {
    dragging = true;
    dragX = e.offsetX;
    dragY = e.offsetY;
  }
});

canvas.addEventListener("mousemove", (e) => {
  if (dragging) {
    dragX = e.offsetX;
    dragY = e.offsetY;
  }
});

canvas.addEventListener("mouseup", () => {
  if (dragging) {
    const dx = ball.x - dragX;
    const dy = ball.y - dragY;

    ball.vx = dx * 0.12;
    ball.vy = dy * 0.12;

    strokes++;
    dragging = false;
  }
});

function speed() {
  return Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
}

function update() {
  if (gameWon) return;

  ball.x += ball.vx;
  ball.y += ball.vy;

  // Friction
  ball.vx *= 0.985;
  ball.vy *= 0.985;

  if (speed() < 0.03) {
    ball.vx = 0;
    ball.vy = 0;
  }

  // Wall collisions
  if (ball.x < ball.radius) {
    ball.x = ball.radius;
    ball.vx *= -0.8;
  }

  if (ball.x > canvas.width - ball.radius) {
    ball.x = canvas.width - ball.radius;
    ball.vx *= -0.8;
  }

  if (ball.y < ball.radius) {
    ball.y = ball.radius;
    ball.vy *= -0.8;
  }

  if (ball.y > canvas.height - ball.radius) {
    ball.y = canvas.height - ball.radius;
    ball.vy *= -0.8;
  }

  // Hole detection
  const hx = hole.x - ball.x;
  const hy = hole.y - ball.y;
  const dist = Math.sqrt(hx * hx + hy * hy);

  if (dist < hole.radius - 3 && speed() < 3) {
    gameWon = true;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Course
  ctx.fillStyle = "#66BB6A";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Hole
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);
  ctx.fill();

  // Flag
  ctx.strokeStyle = "white";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hole.x, hole.y);
  ctx.lineTo(hole.x, hole.y - 60);
  ctx.stroke();

  ctx.fillStyle = "red";
  ctx.fillRect(hole.x, hole.y - 60, 30, 20);

  // Aim line
  if (dragging) {
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(dragX, dragY);
    ctx.stroke();
  }

  // Ball
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  // HUD
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Strokes: " + strokes, 20, 30);

  if (gameWon) {
    ctx.fillStyle = "#FFD700";
    ctx.font = "40px Arial";
    ctx.fillText("HOLE IN!", 300, 80);
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
</script>

</body>
</html>