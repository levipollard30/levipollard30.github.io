const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// this makes the golf ball and stores position size and speed
const ball = {
    x: 100,
    y: 250,
    radius: 10,
    vx: 0,
    vy: 0
};

// This makes the hole
const hole = {
    x: 700,
    y: 250,
    radius: 15
};

// Shows how many strokes you've taken and if the player is dragging the mouse
let strokes = 0;
let dragging = false;
let dragX = 0;
let dragY = 0;
let gameWon = false;

/*
 * Creates a random location for the hole.
 * I used AI to help create this because I wasn't sure how to
 * generate random positions while keeping the hole far enough
 * away from the starting ball position.
 */
function randomizeHole() {
    do {
        hole.x = Math.random() * (canvas.width - 100) + 50;
        hole.y = Math.random() * (canvas.height - 100) + 50;
    }
    while (
        Math.sqrt(
            (hole.x - 100) * (hole.x - 100) +
            (hole.y - 250) * (hole.y - 250)
        ) < 250
    );
}

/*
 * The ball goes back to the start and a new hole is placed somewhere on the green.
 */
function restartGame() {
    ball.x = 100;
    ball.y = 250;

    ball.vx = 0;
    ball.vy = 0;

    strokes = 0;
    gameWon = false;

    randomizeHole();
}

// This makes the first hole
randomizeHole();

/*
 * AI helped me with this formula because I wasn't familiar
 * with calculating speed using x and y velocity values.
 */
function speed() {
    return Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
}

// this makes it so the player starts aiming when they click
canvas.addEventListener("mousedown", (e) => {
    if (speed() < 0.05 && !gameWon) {
        dragging = true;

        dragX = e.offsetX;
        dragY = e.offsetY;
    }
});

// if the mouse is moved to a different position, the aim line changes
canvas.addEventListener("mousemove", (e) => {
    if (dragging) {
        dragX = e.offsetX;
        dragY = e.offsetY;
    }
});

/*
 * When the player releases the mouse,
 * the ball is launched.
 *
 * AI helped with converting the drag distance
 * into ball velocity because I wasn't sure how
 * to create ball movement look normal.
 */
window.addEventListener("mouseup", () => {
    if (!dragging) return;

    const dx = ball.x - dragX;
    const dy = ball.y - dragY;

    ball.vx = dx * 0.12;
    ball.vy = dy * 0.12;

    strokes++;

    dragging = false;
});

// Press R to restart
// Press L to multiply current speed by 50
window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r") {
        restartGame();
    }

    if (e.key.toLowerCase() === "l") {
        ball.vx *= 50;
        ball.vy *= 50;
    }
});

// updates the game's physics every frame
function update() {

    if (gameWon) return;

    // Move ball
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Add friction so the ball slows down
    ball.vx *= 0.985;
    ball.vy *= 0.985;

    // Stop tiny movements
    if (speed() < 0.05) {
        ball.vx = 0;
        ball.vy = 0;
    }

    // Left wall
    if (ball.x < ball.radius) {
        ball.x = ball.radius;
        ball.vx *= -0.8;
    }

    // Right wall
    if (ball.x > canvas.width - ball.radius) {
        ball.x = canvas.width - ball.radius;
        ball.vx *= -0.8;
    }

    // Top wall
    if (ball.y < ball.radius) {
        ball.y = ball.radius;
        ball.vy *= -0.8;
    }

    // Bottom wall
    if (ball.y > canvas.height - ball.radius) {
        ball.y = canvas.height - ball.radius;
        ball.vy *= -0.8;
    }

    // Check if the ball has entered the hole
    const dx = hole.x - ball.x;
    const dy = hole.y - ball.y;

    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < hole.radius && speed() < 4) {
        gameWon = true;
    }



}

function draw() {

    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grass
    ctx.fillStyle = "#66BB6A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw hole
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw flag pole
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hole.x, hole.y);
    ctx.lineTo(hole.x, hole.y - 60);
    ctx.stroke();

    // Draw flag
    ctx.fillStyle = "red";
    ctx.fillRect(hole.x, hole.y - 60, 30, 20);

    // Draw aiming line
    if (dragging) {
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(dragX, dragY);
        ctx.stroke();
    }

    // Draw golf ball
    if (!gameWon) {
        ctx.fillStyle = "white";

        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // Score display
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";

    ctx.fillText("Strokes: " + strokes, 20, 30);
    ctx.fillText("Press R to Restart", 20, 60);
   

    // Win screen
    if (gameWon) {
        ctx.fillStyle = "gold";
        ctx.font = "40px Arial";

        ctx.fillText("HOLE IN!", 300, 120);

        ctx.font = "24px Arial";

        ctx.fillText(
            "Finished in " + strokes + " strokes",
            290,
            170
        );

        ctx.fillText(
            "Press R for a New Hole",
            250,
            210
        );
    }
}

// the main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();


