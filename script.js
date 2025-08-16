const app = document.getElementById("app");

// Adventure steps
const CLUES = [
  {
    type: "welcome",
    html: `
      <h1>🌳 Welcome, Explorer!</h1>
      <p>The <b>Garden of Secrets</b> hides a treasure.  
      Solve the riddles, uncover the mysteries,  
      and the prize shall be yours...</p>
      <button onclick="nextClue()">Begin the Quest</button>
    `
  },
  {
    type: "puzzle",
    key: "puzzle1",
    html: `
      <h2>💧 Riddle of the Flowing Water</h2>
      <p>Seek the place where water begins its journey.  
      Upon the tap, a secret word awaits.  
      Only with this word can the path continue…</p>
      <input id="answer" type="text" placeholder="Type the word"/>
      <br/>
      <button onclick="checkAnswer('BONFIX','puzzle1')">Submit</button>
    `
  },
  {
    type: "puzzle",
    html: `
    <h2 style="text-align:center;">🌿 Puzzle 2: The Secret Number Trail 🌿</h2>
    <p style="text-align:center;">
      As you wander through the garden, something engraved catches your eye…  
      A sequence of numbers appears on a wall:
    </p>
    <h3 style="text-align:center; letter-spacing: 0.2rem; font-family: monospace;">103 - 113</h3>
    <p style="text-align:center;">Enter the number sequence exactly as you see it:</p>
    <div style="display:flex; justify-content:center; gap:5px; align-items:center; font-family: monospace; margin-top:10px;">
      <input type="number" id="n1" min="0" max="9" maxlength="1" style="width:2rem; text-align:center;" oninput="moveNext(1)">
      <input type="number" id="n2" min="0" max="9" maxlength="1" style="width:2rem; text-align:center;" oninput="moveNext(2)">
      <input type="number" id="n3" min="0" max="9" maxlength="1" style="width:2rem; text-align:center;" oninput="moveNext(3)">
      <span style="font-size:1.5rem;">-</span>
      <input type="number" id="n4" min="0" max="9" maxlength="1" style="width:2rem; text-align:center;" oninput="moveNext(4)">
      <input type="number" id="n5" min="0" max="9" maxlength="1" style="width:2rem; text-align:center;" oninput="moveNext(5)">
      <input type="number" id="n6" min="0" max="9" maxlength="1" style="width:2rem; text-align:center;" oninput="moveNext(6)">
    </div>    
    `
  },  
  {
    type: "final",
    html: `
      <div style="
        max-width: 700px;
        margin: 2rem auto;
        padding: 2rem;
        border: 5px solid #8BC34A;
        border-radius: 20px;
        background: #FFF8E1;
        box-shadow: 0 0 20px rgba(0,0,0,0.2);
        text-align: center;
        font-family: 'Cursive', sans-serif;
        position: relative;
      ">
        <!-- Decorative sunflowers -->
        <div style="
          position: absolute; 
          top: -30px; 
          left: -30px;
          font-size: 3rem;
        ">🌻</div>
        <div style="
          position: absolute; 
          top: -30px; 
          right: -30px;
          font-size: 3rem;
        ">🌻</div>
  
        <h1 style="color: #4CAF50; font-size: 2.5rem;">🏆 Certificate of Adventure 🏆</h1>
        <p style="font-size: 1.2rem; margin: 1rem 0;">
          Through wit, courage, and a curious heart, you’ve solved the mysteries  
          of the <b>Garden of Secrets</b>.
        </p>
  
        <p style="font-size: 1.2rem; margin: 2rem 0; color: #FF9800;">
          Your treasure lies hidden…<br>
          <b>beneath the sunflower pot near the bench 🌻🔑</b>
        </p>
  
        <p style="margin-top: 3rem; font-size: 1rem; color: #388E3C;">
          🌿 May your adventures continue in every corner of the garden! 🌿
        </p>
      </div>
    `
  }
  
];

let currentClue = parseInt(localStorage.getItem("garden-progress")) || 0;
let savedAnswers = JSON.parse(localStorage.getItem("garden-answers") || "{}");

// Render screen
function renderClue() {
  const clue = CLUES[currentClue];

  // Progress label
  let progress = `<p><i>Step ${currentClue + 1} of ${CLUES.length}</i></p>`;

  // Add back button except on welcome
  let backBtn = currentClue > 0
  ? `<button onclick="prevClue()" style="
        position: absolute;
        top: 10px;
        left: 10px;
        padding: 0.5rem 1rem;
        background: #888;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
      ">⬅ Back</button>`
  : "";

  app.innerHTML = `
    <div>
      ${progress}
      ${clue.html}
      ${backBtn}
    </div>
  `;

  // Pre-fill input if saved
  if (clue.type === "puzzle" && savedAnswers[clue.key]) {
    const input = document.getElementById("answer");
    if (input) input.value = savedAnswers[clue.key];
  }
}

// Move forward
function nextClue() {
  currentClue++;
  localStorage.setItem("garden-progress", currentClue);
  renderClue();
}

// Move backward
function prevClue() {
  if (currentClue > 0) {
    currentClue--;
    localStorage.setItem("garden-progress", currentClue);
    renderClue();
  }
}

// Check puzzle answer (case-insensitive)
function checkAnswer(correct, key) {
  const input = document.getElementById("answer");
  if (!input) return;

  // Save typed value always
  savedAnswers[key] = input.value;
  localStorage.setItem("garden-answers", JSON.stringify(savedAnswers));

  // Compare lowercase versions to ignore case
  if (input.value.trim().toLowerCase() === correct.toLowerCase()) {
    launchConfetti();

    // Show success overlay
    const app = document.getElementById("app");
    app.innerHTML = `
      <div style="text-align:center; padding: 2rem;">
        <h2>🎉 Bravo, Explorer! 🎉</h2>
        <p>You’ve unlocked the next part of the adventure!</p>
        <button onclick="nextClue()" style="
          padding: 0.5rem 1rem;
          font-size: 1rem;
          background: #4CAF50;
          color: white;
          border: none;
          border-radius: 5px;
          cursor: pointer;
        ">Continue ➡</button>
      </div>
    `;
  } else {
    alert("❌ Wrong answer, brave explorer. Try again!");
  }
}

function moveNext(i) {
  const current = document.getElementById("n" + i);
  if (current.value.length >= 1 && i < 6) {
    document.getElementById("n" + (i + 1)).focus();
  }

  // Magical glow
  current.classList.add("glow");
  setTimeout(() => current.classList.remove("glow"), 400);

  savePuzzle2Input(); // always save
  checkNumberSequenceAuto(); // check answer if full
}


function savePuzzle2Input() {
  const vals = [
    document.getElementById("n1").value,
    document.getElementById("n2").value,
    document.getElementById("n3").value,
    document.getElementById("n4").value,
    document.getElementById("n5").value,
    document.getElementById("n6").value
  ];

  // Store in format 103-113 even if incomplete
  if (vals.every(v => v !== "")) {
    savedAnswers['puzzle2'] = vals.slice(0,3).join('') + '-' + vals.slice(3).join('');
    localStorage.setItem("garden-answers", JSON.stringify(savedAnswers));
  }
}

function checkNumberSequenceAuto() {
  const vals = ['n1','n2','n3','n4','n5','n6'].map(id => document.getElementById(id).value);

  if (vals.includes("")) return; // wait until all fields filled

  const inputValue = vals.join('');
  const correct = "103113";

  if (inputValue === correct) {
    launchConfetti();
    setTimeout(() => { nextClue(); }, 1500);
  } else {
    // shake animation
    vals.forEach((_, i) => document.getElementById('n'+(i+1)).classList.add('shake'));
    setTimeout(() => {
      vals.forEach((_, i) => document.getElementById('n'+(i+1)).classList.remove('shake'));
    }, 500);
  }
}


function savePuzzle2Input() {
  const vals = [
    document.getElementById("n1").value,
    document.getElementById("n2").value,
    document.getElementById("n3").value,
    document.getElementById("n4").value,
    document.getElementById("n5").value,
    document.getElementById("n6").value
  ];

  // Store even if some fields are empty
  savedAnswers['puzzle2'] = vals.slice(0,3).join('') + '-' + vals.slice(3).join('');
  localStorage.setItem("garden-answers", JSON.stringify(savedAnswers));
}
function restorePuzzle2Input() {
  const saved = savedAnswers['puzzle2'];
  if (!saved) return;

  const parts = saved.split('-');
  if (parts.length !== 2) return;

  const left = parts[0].split('');
  const right = parts[1].split('');

  ['n1','n2','n3'].forEach((id,i) => document.getElementById(id).value = left[i] || '');
  ['n4','n5','n6'].forEach((id,i) => document.getElementById(id).value = right[i] || '');
}



// Reset progress
function resetGame() {
  localStorage.removeItem("garden-progress");
  localStorage.removeItem("garden-answers");
  currentClue = 0;
  savedAnswers = {};
  renderClue();
}

// 🎉 Confetti effect
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");
let confetti = [];

function launchConfetti() {
  confetti = [];
  for (let i = 0; i < 120; i++) {
    confetti.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * 50,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      tilt: Math.random() * 10 - 10,
      tiltAngleIncremental: Math.random() * 0.07 + 0.05,
      tiltAngle: 0
    });
  }
  drawConfetti();
}

function drawConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confetti.forEach(c => {
    ctx.beginPath();
    ctx.lineWidth = c.r;
    ctx.strokeStyle = c.color;
    ctx.moveTo(c.x + c.tilt + c.r / 2, c.y);
    ctx.lineTo(c.x + c.tilt, c.y + c.tilt + c.r / 2);
    ctx.stroke();
  });
  updateConfetti();
  requestAnimationFrame(drawConfetti);
}

function updateConfetti() {
  confetti.forEach(c => {
    c.tiltAngle += c.tiltAngleIncremental;
    c.y += (Math.cos(c.d) + 3 + c.r / 2) / 2;
    c.tilt = Math.sin(c.tiltAngle) * 15;

    if (c.y > confettiCanvas.height) {
      c.x = Math.random() * confettiCanvas.width;
      c.y = -10;
    }
  });
}

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Init
renderClue();
