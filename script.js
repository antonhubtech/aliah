const CORRECT_CODE = "9016"; 

const LETTER_PARAGRAPHS = [
  "This message is for a woman who caught my attention unexpectedly, liahxx/lia/aj, I really can't believe I just talked to someone like you who's beatiful inside and out nang ganun kabilis like it's way faster than the speed of night, night kasi ang oa if light haha (tawa ka), yea, **I** said that because there's something about you that makes you stand out from other woman I've talked to. Here's the thing, I learned new things from you, hayup 😄. ",
  "Aliah, Thanks for all the nights we spent talking about unnecessary things and to share our good and bad experiences in this cruel world, even it's too hard for me to share those stories, but you made me feel loved, cared, and worthy. Thank you for being on my side every night and to that unexpected sleepcall, **Like** feel ko talaga hindi ako mag-isa matulog that night sa kwartong madilim that witnessed my weak side every single day. This thank you is not a goodbye, it's just my way to appreciate you 😙.",
  "Aliah, The woman who had faced challenges silently but those challenges cant beat you up coz you're a strong woman, I feel kindness to your soul that others can't do (akala mo ikaw lang observant? 😜, just continue being you coz I like the way who **You** are. I just wanna tell you that it's okay to cut off peoples who made you feel that way (ikyk what I mean, those stories you've told me) even if they used to help you, know your worth in this cruel world coz you deserved better than you think. I'm so proud of you aliah, hindi mo man nakuha yung dream mong magkaron ng sariling lupa at your teen age, I'm pretty sure more than that na property pa yung ma a-achive mo after years, and dadating yung time na magagawa mo na sa family mo yung mga bagay na gusto mo para sakanila, just always remember that you're still on your process for your bright future. Always positive aliah, pupunta pa tayo sa Switz♡."
];

const screens = {
  1: document.getElementById("screen-1"),
  intruder: document.getElementById("screen-intruder"),
  2: document.getElementById("screen-2"),
  3: document.getElementById("screen-3"),
};

let currentScreen = null;

function showScreen(key) {
  if (currentScreen && screens[currentScreen]) {
    const prev = screens[currentScreen];
    prev.classList.add("leaving");
    prev.classList.remove("active");
    setTimeout(() => prev.classList.remove("leaving"), 400);
  }
  const next = screens[key];
  next.classList.add("active");
  currentScreen = key;

  if (key === 3) startLetter();
  if (key === 2) resetPinBoxes();
}

document.querySelectorAll(".screen").forEach(s => s.style.display = "");
screens[1].classList.add("active");
currentScreen = 1;

document.getElementById("btnYes").addEventListener("click", () => showScreen(2));
document.getElementById("btnNo").addEventListener("click", () => showScreen("intruder"));
document.getElementById("btnRetry").addEventListener("click", () => showScreen(1));

const pinBoxes = Array.from(document.querySelectorAll(".pin-box"));
const guardBear = document.getElementById("guardBear");
const guardMouth = document.getElementById("guardMouth");
const errorMsg = document.getElementById("errorMsg");
const btnSubmitCode = document.getElementById("btnSubmitCode");

function resetPinBoxes() {
  pinBoxes.forEach(b => { b.value = ""; b.classList.remove("shake"); });
  guardBear.classList.remove("state-happy", "state-angry");
  guardMouth.classList.remove("mouth-angry");
  errorMsg.classList.remove("show");
  pinBoxes[0].focus();
}

pinBoxes.forEach((box, i) => {
  box.addEventListener("input", () => {
    box.value = box.value.replace(/[^0-9]/g, "").slice(0, 1);
    if (box.value && i < pinBoxes.length - 1) {
      pinBoxes[i + 1].focus();
    }
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !box.value && i > 0) {
      pinBoxes[i - 1].focus();
    }
    if (e.key === "Enter") {
      attemptCode();
    }
  });
});

btnSubmitCode.addEventListener("click", attemptCode);

function attemptCode() {
  const entered = pinBoxes.map(b => b.value).join("");
  if (entered.length < 4) {
    flashError("enter all 4 digits first");
    return;
  }

  if (entered === CORRECT_CODE) {
    errorMsg.classList.remove("show");
    guardBear.classList.remove("state-angry");
    guardMouth.classList.remove("mouth-angry");
    guardBear.classList.add("state-happy");
    btnSubmitCode.disabled = true;
    launchFireworks();
    setTimeout(() => showScreen(3), 1800);
  } else {
    flashError("that's not it &mdash; try again");
    guardBear.classList.remove("state-happy");
    guardBear.classList.add("state-angry");
    guardMouth.classList.add("mouth-angry");
    pinBoxes.forEach(b => {
      b.classList.remove("shake");
      void b.offsetWidth; 
      b.classList.add("shake");
      b.value = "";
    });
    pinBoxes[0].focus();
    setTimeout(() => guardBear.classList.remove("state-angry"), 900);
  }
}

function flashError(html) {
  errorMsg.innerHTML = html;
  errorMsg.classList.add("show");
}

let letterStarted = false;

function startLetter() {
  if (letterStarted) return;
  letterStarted = true;

  const ids = ["p1", "p2", "p3"];
  typeParagraph(0, ids);
}


function tokenizeMarkup(text) {
  const tokens = [];
  let highlighting = false;
  let i = 0;
  while (i < text.length) {
    if (text.substr(i, 2) === "**") {
      highlighting = !highlighting;
      i += 2;
      continue;
    }
    tokens.push({ char: text[i], highlight: highlighting });
    i++;
  }
  return tokens;
}

function escapeHtml(ch) {
  if (ch === "&") return "&amp;";
  if (ch === "<") return "&lt;";
  if (ch === ">") return "&gt;";
  return ch;
}


function renderTokensToHTML(tokens, count) {
  let html = "";
  let open = false;

  for (let i = 0; i < count; i++) {
    const t = tokens[i];
    if (t.highlight && !open) { html += "<strong>"; open = true; }
    if (!t.highlight && open) { html += "</strong>"; open = false; }
    html += escapeHtml(t.char);
  }
  if (open) html += "</strong>";
  return html;
}

function typeParagraph(index, ids) {
  if (index >= ids.length) {
    document.querySelector(".letter-sign").classList.add("show");
    return;
  }

  const el = document.getElementById(ids[index]);
  const tokens = tokenizeMarkup(LETTER_PARAGRAPHS[index]);
  el.innerHTML = '<span class="cursor"></span>';

  let charIndex = 0;
  const speed = 60; // ms per character

  const interval = setInterval(() => {
    if (charIndex < tokens.length) {
      charIndex++;
      el.innerHTML = renderTokensToHTML(tokens, charIndex) + '<span class="cursor"></span>';
    } else {
      clearInterval(interval);
      el.innerHTML = renderTokensToHTML(tokens, charIndex);
      setTimeout(() => typeParagraph(index + 1, ids), 350);
    }
  }, speed);
}

// ============ FIREWORKS ============
const fwCanvas = document.getElementById("fireworksCanvas");
const fwCtx = fwCanvas.getContext("2d");
const FW_COLORS = ["#E8607A", "#FFC93C", "#FFD9E3", "#C99A6A", "#FFFFFF"];
let fwParticles = [];
let fwAnimating = false;

function resizeFwCanvas() {
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
resizeFwCanvas();
window.addEventListener("resize", resizeFwCanvas);

function makeBurst(x, y) {
  const count = 46;
  const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
    const speed = 2.5 + Math.random() * 3.5;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      size: 2 + Math.random() * 2,
      color,
      gravity: 0.045,
      decay: 0.012 + Math.random() * 0.012,
    });
  }
}

function stepFireworks() {
  fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);

  fwParticles.forEach(p => {
    p.vy += p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= p.decay;

    fwCtx.globalAlpha = Math.max(p.alpha, 0);
    fwCtx.fillStyle = p.color;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fwCtx.fill();
  });
  fwCtx.globalAlpha = 1;

  fwParticles = fwParticles.filter(p => p.alpha > 0);

  if (fwParticles.length > 0 || fwAnimating) {
    requestAnimationFrame(stepFireworks);
  }
}

function launchFireworks() {
  fwAnimating = true;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const bursts = [
    () => makeBurst(w * 0.3, h * 0.35),
    () => makeBurst(w * 0.7, h * 0.28),
    () => makeBurst(w * 0.5, h * 0.4),
    () => makeBurst(w * 0.22, h * 0.5),
    () => makeBurst(w * 0.78, h * 0.48),
  ];

  requestAnimationFrame(stepFireworks);
  bursts.forEach((burst, i) => setTimeout(burst, i * 260));
  setTimeout(() => { fwAnimating = false; }, bursts.length * 260 + 300);
}

// ============ AMBIENT PETALS ============
function spawnPetals() {
  const field = document.getElementById("petalField");
  const count = 14;
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";
    petal.style.left = Math.random() * 100 + "vw";
    petal.style.animationDuration = 6 + Math.random() * 8 + "s";
    petal.style.animationDelay = Math.random() * 8 + "s";
    petal.style.opacity = 0.3 + Math.random() * 0.4;
    petal.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
    field.appendChild(petal);
  }
}
spawnPetals();
