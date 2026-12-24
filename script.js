const snow = document.getElementById("snow");
const form = document.getElementById("nameForm");
const welcome = document.getElementById("welcome");
const surprise = document.getElementById("surprise");
const giftBtn = document.getElementById("giftBtn");
const letter = document.getElementById("letter");
const againBtn = document.getElementById("againBtn");

// Create a gentle snowfall without needing image files or libraries.
for (let i = 0; i < 75; i++) {
  const flake = document.createElement("span");
  flake.className = "snowflake";
  flake.textContent = Math.random() > 0.5 ? "❄" : "·";
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.fontSize = `${7 + Math.random() * 10}px`;
  flake.style.animationDuration = `${7 + Math.random() * 13}s`;
  flake.style.animationDelay = `${-Math.random() * 18}s`;
  flake.style.setProperty("--drift", `${-45 + Math.random() * 90}px`);
  snow.appendChild(flake);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("visitorName").value.trim();
  if (!name) return;
  document.getElementById("friendName").textContent = name;
  document.getElementById("letterName").textContent = name;
  welcome.classList.add("hidden");
  surprise.classList.remove("hidden");
  switchSoundtrack("bells");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

giftBtn.addEventListener("click", () => {
  giftBtn.classList.add("hidden");
  switchSoundtrack("amapiano");
  letter.classList.remove("hidden");
  againBtn.classList.remove("hidden");
  launchConfetti();
});

againBtn.addEventListener("click", () => {
  letter.classList.add("hidden");
  againBtn.classList.add("hidden");
  giftBtn.classList.remove("hidden");
  surprise.classList.add("hidden");
  welcome.classList.remove("hidden");
  switchSoundtrack("bells");
  document.getElementById("visitorName").value = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function launchConfetti() {
  const symbols = ["✦", "❄", "✧", "·"];
  for (let i = 0; i < 35; i++) {
    const bit = document.createElement("span");
    bit.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    bit.style.cssText = `position:fixed;z-index:20;left:${Math.random()*100}vw;top:-20px;color:${Math.random()>.5?"#e8c77b":"#fff"};font-size:${10+Math.random()*15}px;pointer-events:none;`;
    document.body.appendChild(bit);
    const duration = 1800 + Math.random() * 1700;
    bit.animate([{ transform: "translateY(0) rotate(0)", opacity: 1 }, { transform: `translateY(${window.innerHeight + 50}px) rotate(${Math.random()*500}deg)`, opacity: 0 }], { duration, easing: "ease-in" });
    setTimeout(() => bit.remove(), duration);
  }
}

// Story soundtrack: Jingle Bells for welcome/login and gift reveal;
// uploaded Jinglepiano Christmas starts only when the letter is opened.
const musicBtn = document.getElementById("musicBtn");
const trackBtn = document.getElementById("trackBtn");
const uploadedTrack = document.getElementById("uploadedTrack");
let selectedTrack = "bells";
let musicOn = false;
let audioContext = null;
let noteTimeout = null;
let noteIndex = 0;
let audioUnlocked = false;

const jingleBells = [
  [493.88,.34],[493.88,.34],[493.88,.68],[493.88,.34],[493.88,.34],[493.88,.68],
  [493.88,.34],[587.33,.34],[392,.34],[440,.34],[493.88,1],
  [523.25,.34],[523.25,.34],[523.25,.34],[523.25,.34],[523.25,.34],
  [493.88,.34],[493.88,.34],[493.88,.34],[493.88,.34],[440,.34],[440,.34],[493.88,.34],[440,.68],[587.33,.68]
];

function updateMusicControls() {
  document.getElementById("musicIcon").textContent = musicOn ? "Ⅱ" : "♫";
  document.getElementById("musicLabel").textContent = musicOn ? "Pause music" : "Play music";
  if (trackBtn) {
    trackBtn.textContent = selectedTrack === "bells" ? "♫ Jingle Bells" : "♫ Jinglepiano Christmas";
    trackBtn.setAttribute("aria-label", "Current soundtrack: " + (selectedTrack === "bells" ? "Jingle Bells" : "Jinglepiano Christmas"));
  }
}

function playBellNote() {
  if (!musicOn || selectedTrack !== "bells") return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = audioContext || new AudioCtx();
  audioContext.resume();
  const [frequency, duration] = jingleBells[noteIndex];
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(.055, now + .035);
  gain.gain.exponentialRampToValueAtTime(.0001, now + duration * .88);
  oscillator.connect(gain); gain.connect(audioContext.destination);
  oscillator.start(now); oscillator.stop(now + duration);
  noteIndex = (noteIndex + 1) % jingleBells.length;
  noteTimeout = setTimeout(playBellNote, duration * 1000);
}

function stopMusic() {
  musicOn = false;
  uploadedTrack.pause();
  uploadedTrack.currentTime = 0;
  if (audioContext) audioContext.suspend();
  clearTimeout(noteTimeout);
  updateMusicControls();
}

function startMusic() {
  if (musicOn) return;
  musicOn = true;
  updateMusicControls();
  if (selectedTrack === "amapiano") {
    uploadedTrack.play().catch(() => {
      musicOn = false;
      updateMusicControls();
    });
  } else {
    playBellNote();
  }
}

function switchSoundtrack(track) {
  if (selectedTrack === track && musicOn) return;
  stopMusic();
  selectedTrack = track;
  noteIndex = 0;
  updateMusicControls();
  // If the visitor has interacted with the page, the next soundtrack can start immediately.
  if (audioUnlocked) startMusic();
}

// Browser autoplay rules require a visitor gesture. Start Jingle Bells on their first tap,
// click, key press, or name submission. It then continues through the gift-opening screen.
function unlockAudioAndStart() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  startMusic();
}
document.addEventListener("pointerdown", unlockAudioAndStart, { once: true });
document.addEventListener("keydown", unlockAudioAndStart, { once: true });

musicBtn.addEventListener("click", () => {
  if (!audioUnlocked) audioUnlocked = true;
  musicOn ? stopMusic() : startMusic();
});
// The small track label is informational; the story controls which track plays.
if (trackBtn) trackBtn.addEventListener("click", () => musicOn ? stopMusic() : startMusic());

updateMusicControls();
