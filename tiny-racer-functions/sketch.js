let racerXs = [30, 45, 30, 30];
let startY = 50;
let yStep = 60;
let finishX = 560;


function drawRacer(x, y) {
  rect(x, y, 32, 12);
  circle(x + 8, y + 12, 10);
}

function setup() {
  createCanvas(300, 200);
  drawRacer(40, 50);
  drawRacer(100, 100)
}

function draw() {
  background(240);

 
 
  rect(200, 0, 100, height);

  line(finishX, 0, finishX, height);

  for (let i = 0; i < racerXs.length; i++) {
    let y = startY + yStep * i;

    if (racerXs[i] < finishX) {

      
      if (racerXs[i] > 200 && racerXs[i] < 300) {
        racerXs[i] += random(0.2, 1);
      } else {
        racerXs[i] += random(1, 3);
      }

    }

    circle(racerXs[i], y, 24);
  }
}