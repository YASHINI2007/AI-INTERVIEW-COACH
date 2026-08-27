// ------------------------------------------------------------
// GREENROOM — AI Interview Coach
// Live "Take" widget: record toggle, call-time timer,
// confidence dial, waveform bars, cue card rotation.
// ------------------------------------------------------------

const ROUNDS = [
  {
    label: "Round 1",
    name: "Behavioral",
    cue: "Tell me about a time you disagreed with a teammate. What did you do?",
  },
  {
    label: "Round 2",
    name: "Technical",
    cue: "How would you design a rate limiter for a public API?",
  },
  {
    label: "Round 3",
    name: "System Design",
    cue: "Walk me through how you'd scale a notifications service to 10M users.",
  },
];

const DIAL_CIRCUMFERENCE = 2 * Math.PI * 30; // r = 30

let roundIndex = 0;
let recording = false;
let seconds = 0;
let timerId = null;

// ---- DOM refs ----
const roundTag = document.getElementById("roundTag");
const cueText = document.getElementById("cueText");
const callTime = document.getElementById("callTime");
const dialProgress = document.getElementById("dialProgress");
const dialPct = document.getElementById("dialPct");
const waveform = document.getElementById("waveform");
const paceDot = document.getElementById("paceDot");
const paceLabel = document.getElementById("paceLabel");
const recordBtn = document.getElementById("recordBtn");
const recordIcon = document.getElementById("recordIcon");
const recordLabel = document.getElementById("recordLabel");
const skipBtn = document.getElementById("skipBtn");

// ---- build waveform bars ----
const BAR_COUNT = 12;
for (let i = 0; i < BAR_COUNT; i++) {
  const bar = document.createElement("span");
  bar.className = "bar";
  bar.style.animationDelay = `${i * 0.08}s`;
  waveform.appendChild(bar);
}
const bars = waveform.querySelectorAll(".bar");

// ---- render current round ----
function renderRound() {
  const r = ROUNDS[roundIndex];
  roundTag.textContent = `${r.label} · ${r.name}`;
  cueText.textContent = r.cue;
}

// ---- format mm:ss ----
function formatTime(total) {
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

// ---- update dial fill + pace label ----
function updateDial() {
  const pct = Math.min((seconds / 90) * 100, 100);
  const offset = DIAL_CIRCUMFERENCE - (pct / 100) * DIAL_CIRCUMFERENCE;
  dialProgress.style.strokeDashoffset = offset;
  dialProgress.style.stroke = recording ? "var(--amber)" : "var(--line-bright)";
  dialPct.textContent = `${Math.round(pct)}%`;

  if (!recording) {
    paceLabel.textContent = "Press record to start your take";
    return;
  }
  if (seconds < 8) {
    paceLabel.textContent = "Warming up";
  } else if (seconds < 75) {
    paceLabel.textContent = "Good pace";
  } else {
    paceLabel.textContent = "Start wrapping up";
  }
}

// ---- tick ----
function tick() {
  seconds = seconds >= 119 ? 0 : seconds + 1;
  callTime.textContent = formatTime(seconds);
  updateDial();
}

// ---- start / stop recording ----
function toggleRecording() {
  recording = !recording;

  if (recording) {
    recordBtn.classList.add("recording");
    recordIcon.textContent = "■";
    recordLabel.textContent = "End take";
    paceDot.classList.add("active");
    bars.forEach((b) => b.classList.add("live"));
    timerId = setInterval(tick, 1000);
  } else {
    recordBtn.classList.remove("recording");
    recordIcon.textContent = "●";
    recordLabel.textContent = "Record take";
    paceDot.classList.remove("active");
    bars.forEach((b) => b.classList.remove("live"));
    clearInterval(timerId);
  }
  updateDial();
}

// ---- next cue card ----
function nextRound() {
  roundIndex = (roundIndex + 1) % ROUNDS.length;
  seconds = 0;
  callTime.textContent = formatTime(seconds);

  if (recording) {
    toggleRecording(); // stop if a take is in progress
  }
  renderRound();
  updateDial();
}

// ---- wire up events ----
recordBtn.addEventListener("click", toggleRecording);
skipBtn.addEventListener("click", nextRound);

// ---- init ----
renderRound();
updateDial();