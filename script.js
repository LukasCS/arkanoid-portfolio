// script.js
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 480; canvas.height = 320;

let x = canvas.width / 2, y = canvas.height - 50;
let dx = 0, dy = 0;
let ballRadius = 8;
let paddleHeight = 12, paddleWidth = 80, paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false, leftPressed = false;
let brickRowCount = 5, brickColumnCount = 9, brickWidth = 44, brickHeight = 20;
let brickPadding = 6, brickOffsetTop = 40, brickOffsetLeft = 20;
let score = 0, lives = 3;
let gameOver = true;

const bricks = [];
for (let c = 0; c < brickColumnCount; c++) {
  bricks[c] = [];
  for (let r = 0; r < brickRowCount; r++) {
    bricks[c][r] = { x: 0, y: 0, status: 1 };
  }
}

document.addEventListener('mousemove', e => {
  // page position to game position: the canvas can be shown smaller than its 480 game pixels
  const relX = (e.clientX - canvas.getBoundingClientRect().left - canvas.clientLeft) * canvas.width / canvas.clientWidth;
  if (relX > paddleWidth/2 && relX < canvas.width - paddleWidth/2) {
    paddleX = relX - paddleWidth/2;
  }
});
canvas.addEventListener('click', () => {
  if (gameOver) resetGame();
});

function resetGame() {
  x = canvas.width / 2; y = canvas.height - 50;
  dx = 3 * (Math.random() > 0.5 ? 1 : -1);
  dy = -3;
  paddleX = (canvas.width - paddleWidth) / 2;
  score = 0; lives = 3;
  for (let c = 0; c < brickColumnCount; c++)
    for (let r = 0; r < brickRowCount; r++)
      bricks[c][r].status = 1;
  gameOver = false;
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(x, y, ballRadius, 0, Math.PI*2);
  ctx.fillStyle = '#4af';
  ctx.fill(); ctx.closePath();
}
function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddleX, canvas.height - paddleHeight - 10, paddleWidth, paddleHeight);
  ctx.fillStyle = '#4a7';
  ctx.fill(); ctx.closePath();
}
function drawBricks() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      if (bricks[c][r].status === 1) {
        const bx = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
        const by = (r * (brickHeight + brickPadding)) + brickOffsetTop;
        bricks[c][r].x = bx; bricks[c][r].y = by;
        ctx.beginPath();
        ctx.rect(bx, by, brickWidth, brickHeight);
        ctx.fillStyle = `hsl(${r*15}, 80%, 60%)`;
        ctx.fill(); ctx.closePath();
      }
    }
  }
}
function drawScore() {
  ctx.font = '16px Arial';
  ctx.fillStyle = '#fff';
  ctx.fillText(`Score: ${score}  Lives: ${lives}`, 8, 20);
}

function collision() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      const b = bricks[c][r];
      if (b.status === 1) {
        if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
          dy = -dy; b.status = 0; score++;
          if (score === brickRowCount * brickColumnCount) { gameOver = true; }
        }
      }
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBricks(); drawBall(); drawPaddle(); drawScore();
  if (!gameOver) {
    // ball movement
    x += dx; y += dy;
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) dx = -dx;
    if (y + dy < ballRadius) dy = -dy;
    if (y + dy > canvas.height - ballRadius - paddleHeight - 10) {
      if (x > paddleX && x < paddleX + paddleWidth) {
        dy = -dy * 1.03; // speed up slightly
        const hitPos = (x - (paddleX + paddleWidth/2)) / (paddleWidth/2);
        dx += hitPos * 2; // angle based on hit position
      } else {
        lives--;
        if (!lives) { gameOver = true; }
        else { x = canvas.width/2; y = canvas.height-50; dx = 3; dy = -3; paddleX = (canvas.width-paddleWidth)/2; }
      }
    }
    collision();
  } else {
    ctx.font = '24px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText(lives ? 'Click to Play Again' : 'Game Over - Click to Restart', canvas.width/2 - 220, canvas.height/2);
  }
  requestAnimationFrame(draw);
}
draw();