
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// This makes the golf ball and stores its position, size, and speed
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

// Game variables
let strokes = 0;
let dragging = false;
let dragX = 0;
let dragY = 0;
let gameWon = false;
let bestScore = 0;

// Stores information about every shot
let shotHistory = [];

// Different green conditions
const greenNames = ["Normal", "Slow", "Fast"];
const greenFriction = [0.985, 0.97, 0.995];
let greenCondition = 0;

/*
 * Creates a random location for the hole.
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
 * Resets the current hole.
 */
function restartGame() {
    ball.x = 100;
    ball.y = 250;

    ball.vx = 0;
    ball.vy = 0;

    strokes = 0;
    gameWon = false;
    dragging = false;
    shotHistory = [];

    randomizeHole();
}

// This makes the first hole
randomizeHole();

/*
 * Calculates how fast the ball is moving.
 */
function speed() {
    return Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
}

/*
 * Decides whether a shot is weak, medium, or strong.
 */
function getPowerLevel(power) {
    if (power < 5) {
        return "Weak";
    } else if (power < 12) {
        return "Medium";
    } else {
        return "Strong";
    }
}

/*
 * Draws text in different places and sizes.
 */
function drawLabel(message, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.font = size + "px Arial";
    ctx.fillText(message, x, y);
}

/*
 * Draws one shot from the shot history.
 */
function drawShot(shot, index) {
    let level = getPowerLevel(shot.power);

    drawLabel(
        "Shot " + (index + 1) + ": " + level,
        650,
        105 + index * 25,
        16,
        "white"
    );
}

// Starts aiming when the player clicks
canvas.addEventListener("mousedown", (e) => {
    if (speed() < 0.05 && !gameWon) {
        dragging = true;

        dragX = e.offsetX;
        dragY = e.offsetY;
    }
});

// Changes the aiming line when the mouse moves
canvas.addEventListener("mousemove", (e) => {
    if (dragging) {
        dragX = e.offsetX;
        dragY = e.offsetY;
    }
});

// Launches the ball when the player releases the mouse
window.addEventListener("mouseup", () => {
    if (!dragging) return;

    const dx = ball.x - dragX;
    const dy = ball.y - dragY;

    ball.vx = dx * 0.12;
    ball.vy = dy * 0.12;

    strokes++;

    // Saves information about the shot
    shotHistory.push({
        power: Math.round(speed()),
        x: Math.round(ball.x),
        y: Math.round(ball.y)
    });

    dragging = false;
});

// Keyboard controls
window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

    if (key === "r") {
        restartGame();
    }

    if (key === "u") {
        if (shotHistory.length > 0) {
            shotHistory.pop();
        }
    }

    if (key === "c") {
        greenCondition++;

        if (greenCondition >= greenNames.length) {
            greenCondition = 0;
        }
    }

    if (key === "n") {
        if (gameWon) {
            restartGame();
        }
    }
});

/*
 * Updates the game's physics every frame.
 */
function update() {

    if (gameWon) return;

    // Move the ball
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Slow the ball down depending on the green condition
    ball.vx *= greenFriction[greenCondition];
    ball.vy *= greenFriction[greenCondition];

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

        // Updates the best score
        if (bestScore === 0 || strokes < bestScore) {
            bestScore = strokes;
        }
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

        // Shows the power of the shot
        let dx = ball.x - dragX;
        let dy = ball.y - dragY;
        let power = Math.round(Math.sqrt(dx * dx + dy * dy) * 0.12);

        drawLabel(
            "Shot Power: " + getPowerLevel(power),
            20,
            120,
            20,
            "white"
        );
    }

    // Draw golf ball
    if (!gameWon) {
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // Display score information
    drawLabel("Strokes: " + strokes, 20, 30, 20, "white");

    if (bestScore === 0) {
        drawLabel("Best Score: --", 20, 60, 20, "white");
    } else {
        drawLabel("Best Score: " + bestScore, 20, 60, 20, "white");
    }

    drawLabel("Green: " + greenNames[greenCondition], 20, 90, 20, "white");

    // Display shot history
    drawLabel("Shot History", 650, 75, 18, "white");

    // Loop through the shot history array
    let start = shotHistory.length - 10;

    if (start < 0) {
        start = 0;
    }

    for (let i = start; i < shotHistory.length; i++) {
        drawShot(shotHistory[i], i - start);
    }

    // Display instructions
    drawLabel("R: Restart", 20, 450, 16, "white");
    drawLabel("C: Change Green", 150, 450, 16, "white");
    drawLabel("U: Remove Last Shot", 350, 450, 16, "white");

    if (gameWon) {
        drawLabel("HOLE IN!", 300, 150, 40, "gold");
        drawLabel("Finished in " + strokes + " strokes", 290, 190, 24, "white");
        drawLabel("Press N for a New Hole", 270, 230, 20, "white");
    }
}

// The main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
