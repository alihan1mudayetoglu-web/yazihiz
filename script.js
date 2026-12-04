
const $ = id => document.getElementById(id);

const passages = {
  tr: [
    "Teknoloji her geçen gün gelişiyor ve hayatımızı değiştiriyor. Bilgisayarlar sayesinde yeni bilgiler öğrenebilir, farklı projeler geliştirebilir ve hayallerimizi gerçeğe dönüştürebiliriz.",
    "Başarıya ulaşmak için düzenli çalışmak ve sabırlı olmak gerekir. Her yeni gün kendimizi geliştirmek için farklı bir fırsat sunar.",
    "Yazılım dünyası hayal gücünü gerçeğe dönüştürmenin en güzel yollarından biridir. Küçük adımlarla başlayarak büyük projeler oluşturabiliriz."
  ],
  en: [
    "Technology is changing our world every day. Computers help us learn new things, build creative projects and turn our ideas into reality.",
    "Success comes from patience and regular practice. Every new day gives us another chance to improve our skills.",
    "Programming is a creative way to solve problems and build something useful. Great projects often start with a simple idea."
  ]
};

let duration = 30;
let language = "tr";
let currentText = "";
let typed = "";
let errors = 0;
let timeLeft = duration;
let timerInterval = null;
let started = false;
let finished = false;
let soundEnabled = true;
let audioContext = null;

const HISTORY_KEY = "yh_history";
const PROFILE_KEY = "yh_profile";
const LEADER_KEY = "yh_leaderboard";

function getHistory() {
  return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
}

function getProfile() {
  return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{"name":"Misafir"}');
}

function getLeaders() {
  return JSON.parse(localStorage.getItem(LEADER_KEY) || "[]");
}

function saveHistory(data) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(data));
}

function playSound(frequency = 600, length = 0.045) {
  if (!soundEnabled) return;

  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.value = 0.035;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + length);
    oscillator.stop(audioContext.currentTime + length);
  } catch (error) {
    console.warn("Ses oynatılamadı:", error);
  }
}

function setPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

  $(page)?.classList.add("active");
  document.querySelector(`[data-page="${page}"]`)?.classList.add("active");

  if (page === "history") renderHistory();
  if (page === "records") renderRecords();
  if (page === "leaderboard") renderLeaderboard();
}

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => setPage(button.dataset.page));
});

document.querySelector("[data-home]").addEventListener("click", event => {
  event.preventDefault();
  setPage("test");
});

function newPassage() {
  const list = passages[language];
  currentText = list[Math.floor(Math.random() * list.length)];
}

function renderText() {
  const display = $("textDisplay");
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < currentText.length; i++) {
    const span = document.createElement("span");
    span.textContent = currentText[i];

    if (i < typed.length) {
      span.className = typed[i] === currentText[i] ? "correct" : "incorrect";
    } else if (i === typed.length && !finished) {
      span.className = "current";
    }

    fragment.appendChild(span);
  }

  display.replaceChildren(fragment);

  const current = display.querySelector(".current");
  if (current) {
    const targetScroll = Math.max(0, current.offsetTop - display.offsetTop - 55);
    display.scrollTo({ top: targetScroll, behavior: "smooth" });
  }
}

function calculateStats() {
  const correct = [...typed].filter((char, i) => char === currentText[i]).length;
  const elapsed = Math.max(1, duration - timeLeft);
  const wpm = Math.round((correct / 5) / (elapsed / 60));
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;

  $("wpm").textContent = wpm;
  $("accuracy").textContent = `%${accuracy}`;
  $("errors").textContent = errors;
  $("timer").textContent = timeLeft;

  return { wpm, accuracy, correct };
}

function startTimer() {
  if (started || finished) return;

  started = true;
  $("typingStatus").textContent = "Test devam ediyor...";

  timerInterval = setInterval(() => {
    timeLeft--;
    calculateStats();

    if (timeLeft <= 0) finishTest();
  }, 1000);
}

function resetTest() {
  clearInterval(timerInterval);
  timerInterval = null;

  typed = "";
  errors = 0;
  timeLeft = duration;
  started = false;
  finished = false;

  $("typingInput").disabled = false;
  $("typingInput").value = "";
  $("typingInput").focus();

  $("resultPanel").classList.add("hidden");
  $("typingStatus").textContent = "Başlamak için yazmaya başla";

  newPassage();
  renderText();
  calculateStats();
}

function finishTest() {
  if (finished) return;

  finished = true;
  clearInterval(timerInterval);

  $("typingInput").disabled = true;
  $("typingStatus").textContent = "Test tamamlandı";

  const stats = calculateStats();
  const profile = getProfile();
  const history = getHistory();

  const result = {
    name: profile.name || "Misafir",
    wpm: stats.wpm,
    accuracy: stats.accuracy,
    errors,
    date: new Date().toISOString()
  };

  history.push(result);
  saveHistory(history.slice(-100));

  const leaders = getLeaders();
  leaders.push(result);
  localStorage.setItem(LEADER_KEY, JSON.stringify(leaders.slice(-100)));

  const previousBest = Number(localStorage.getItem("yh_best_wpm") || 0);
  const isRecord = stats.wpm > previousBest;

  if (isRecord) {
    localStorage.setItem("yh_best_wpm", String(stats.wpm));
  }

  $("resultWpm").textContent = stats.wpm;
  $("resultAccuracy").textContent = `%${stats.accuracy}`;
  $("resultErrors").textContent = errors;
  $("newRecordMessage").textContent = isRecord ? "🎉 Yeni kişisel rekor!" : "Güzel iş! Bir sonraki testte daha iyisini yapabilirsin.";

  $("resultPanel").classList.remove("hidden");
  playSound(850, 0.2);

  renderRecords();
}

function handleKeydown(event) {
  if (finished) {
    event.preventDefault();
    return;
  }

  if (event.ctrlKey || event.metaKey || event.altKey) {
    event.preventDefault();
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    resetTest();
    return;
  }

  if (event.key === "Tab" || event.key === "Enter") {
    event.preventDefault();
    return;
  }

  if (event.key === "Backspace") {
    event.preventDefault();

    if (typed.length > 0) {
      typed = typed.slice(0, -1);
      renderText();
      calculateStats();
    }
    return;
  }

  if (event.key.length !== 1) return;

  event.preventDefault();

  if (typed.length >= currentText.length) return;

  startTimer();

  const expected = currentText[typed.length];
  const pressed = event.key;

  typed += pressed;

  if (pressed === expected) {
    playSound(650, 0.035);
  } else {
    errors++;
    playSound(180, 0.08);
  }

  renderText();
  calculateStats();

  if (typed.length >= currentText.length) {
    finishTest();
  }
}

$("typingInput").addEventListener("keydown", handleKeydown);

$("typingInput").addEventListener("paste", event => {
  event.preventDefault();
});

$("typingInput").addEventListener("input", () => {
  // Klavyeden girilmeyen metinlerin test sonucunu değiştirmesini önle.
  $("typingInput").value = "";
});

$("typingArea").addEventListener("click", () => {
  if (!$("typingInput").disabled) $("typingInput").focus();
});

$("resetBtn").addEventListener("click", resetTest);
$("againBtn").addEventListener("click", resetTest);

document.querySelectorAll("[data-time]").forEach(button => {
  button.addEventListener("click", () => {
    duration = Number(button.dataset.time);
    document.querySelectorAll("[data-time]").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    resetTest();
  });
});

document.querySelectorAll("[data-language]").forEach(button => {
  button.addEventListener("click", () => {
    language = button.dataset.language;
    document.querySelectorAll("[data-language]").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    resetTest();
  });
});

$("soundToggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("soundToggle").classList.toggle("active", soundEnabled);
  $("soundToggle").textContent = soundEnabled ? "Açık 🔊" : "Kapalı 🔇";
  if (soundEnabled) playSound();
});

function renderRecords() {
  const history = getHistory();
  const bestWpm = Math.max(0, ...history.map(item => item.wpm));
  const bestAccuracy = Math.max(0, ...history.map(item => item.accuracy));

  $("bestWpm").textContent = bestWpm;
  $("bestAccuracy").textContent = `%${bestAccuracy}`;
  $("totalTests").textContent = history.length;
}

function renderLeaderboard() {
  const today = new Date().toDateString();
  const leaders = getLeaders()
    .filter(item => new Date(item.date).toDateString() === today)
    .sort((a, b) => b.wpm - a.wpm)
    .slice(0, 20);

  const list = $("leaderboardList");
  list.replaceChildren();

  if (!leaders.length) {
    list.textContent = "Henüz bugün kaydedilmiş bir sonuç yok.";
    return;
  }

  leaders.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "leader-row";

    [String(index + 1), item.name, `${item.wpm} WPM`, `%${item.accuracy}`].forEach((value, i) => {
      const cell = document.createElement(i === 2 ? "strong" : "span");
      cell.textContent = value;
      row.appendChild(cell);
    });

    list.appendChild(row);
  });
}

function drawChart(history) {
  const canvas = $("historyChart");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;

  canvas.width = rect.width * ratio;
  canvas.height = 240 * ratio;
  ctx.scale(ratio, ratio);

  const width = rect.width;
  const height = 240;
  ctx.clearRect(0, 0, width, height);

  if (!history.length) {
    ctx.fillStyle = "#82918e";
    ctx.font = "14px Inter";
    ctx.fillText("Grafik için henüz test sonucu yok.", 10, 35);
    return;
  }

  const data = history.slice(-10);
  const max = Math.max(20, ...data.map(item => item.wpm));
  const step = width / Math.max(1, data.length - 1);

  ctx.strokeStyle = "#25343c";
  ctx.lineWidth = 1;

  for (let i = 0; i < 4; i++) {
    const y = 20 + i * 60;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#38e69b";
  ctx.lineWidth = 3;
  ctx.beginPath();

  data.forEach((item, i) => {
    const x = data.length === 1 ? width / 2 : i * step;
    const y = height - 20 - (item.wpm / max) * 190;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  data.forEach((item, i) => {
    const x = data.length === 1 ? width / 2 : i * step;
    const y = height - 20 - (item.wpm / max) * 190;

    ctx.fillStyle = "#38e69b";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function renderHistory() {
  const history = getHistory();
  drawChart(history);

  const list = $("historyList");
  list.replaceChildren();

  if (!history.length) {
    list.textContent = "Henüz test geçmişin bulunmuyor.";
    return;
  }

  history.slice().reverse().forEach(item => {
    const row = document.createElement("div");
    row.className = "leader-row";

    [
      new Date(item.date).toLocaleDateString("tr-TR"),
      item.name,
      `${item.wpm} WPM`,
      `%${item.accuracy}`
    ].forEach(value => {
      const cell = document.createElement("span");
      cell.textContent = value;
      row.appendChild(cell);
    });

    list.appendChild(row);
  });
}

// PROFİL
function loadProfile() {
  const profile = getProfile();
  $("profileName").value = profile.name;
  $("userMini").textContent = profile.name;
  $("profileAvatar").textContent = profile.name.charAt(0).toUpperCase() || "?";
}

$("saveProfile").addEventListener("click", () => {
  const name = $("profileName").value.trim();

  if (!name) {
    $("profileMessage").textContent = "Lütfen bir kullanıcı adı yaz.";
    return;
  }

  localStorage.setItem(PROFILE_KEY, JSON.stringify({ name }));
  $("profileMessage").textContent = "Profil kaydedildi!";
  loadProfile();
});

// REFLEKS TESTİ
let reactionState = "idle";
let reactionTimeout = null;
let reactionStart = 0;
let reactionBest = Number(localStorage.getItem("yh_reaction_best") || 0);

function startReaction() {
  clearTimeout(reactionTimeout);
  reactionState = "waiting";

  $("reactionBox").className = "reaction-box waiting";
  $("reactionBox").textContent = "Bekle... Yeşil olunca tıkla!";
  $("reactionResult").textContent = "";

  $("reactionBtn").textContent = "Bekleniyor...";

  reactionTimeout = setTimeout(() => {
    if (reactionState !== "waiting") return;

    reactionState = "go";
    reactionStart = performance.now();
    $("reactionBox").className = "reaction-box go";
    $("reactionBox").textContent = "ŞİMDİ TIKLA!";
  }, 1500 + Math.random() * 3500);
}

function reactionClick() {
  if (reactionState === "waiting") {
    clearTimeout(reactionTimeout);
    reactionState = "idle";
    $("reactionBox").className = "reaction-box";
    $("reactionBox").textContent = "Çok erken! Tekrar dene.";
    $("reactionResult").textContent = "Biraz daha sabırlı ol.";
    $("reactionBtn").textContent = "Tekrar Başlat";
    return;
  }

  if (reactionState === "go") {
    const ms = Math.round(performance.now() - reactionStart);
    reactionState = "idle";

    if (!reactionBest || ms < reactionBest) {
      reactionBest = ms;
      localStorage.setItem("yh_reaction_best", String(ms));
      $("reactionResult").textContent = `${ms} ms · Yeni kişisel rekor!`;
    } else {
      $("reactionResult").textContent = `${ms} ms · En iyi skorun: ${reactionBest} ms`;
    }

    $("reactionBox").className = "reaction-box";
    $("reactionBox").textContent = "Güzel refleks!";
    $("reactionBtn").textContent = "Tekrar Başlat";
    playSound(750, 0.1);
  }
}

$("reactionBtn").addEventListener("click", () => {
  if (reactionState === "go" || reactionState === "waiting") {
    reactionClick();
  } else {
    startReaction();
  }
});

$("reactionBox").addEventListener("click", reactionClick);

// KELİME AVI
const gameWords = [
  "BILGISAYAR", "TEKNOLOJI", "YAZILIM", "KLAVYE",
  "PROGRAM", "INTERNET", "OYUNLAR", "GELISIM",
  "ROBOT", "EKRAN", "TASARIM", "KODLAMA"
];

let currentWord = "";
let scrambleScore = 0;

function shuffleWord(word) {
  let letters = word.split("");

  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }

  let shuffled = letters.join("");
  if (shuffled === word && word.length > 1) {
    shuffled = word.slice(1) + word[0];
  }

  return shuffled;
}

function newScrambleWord() {
  currentWord = gameWords[Math.floor(Math.random() * gameWords.length)];
  $("scrambleWord").textContent = shuffleWord(currentWord);
  $("scrambleInput").value = "";
  $("scrambleInput").focus();
}

function checkScramble() {
  const answer = $("scrambleInput").value.trim().toLocaleUpperCase("tr-TR");

  if (answer === currentWord) {
    scrambleScore += 10;
    $("scrambleScore").textContent = scrambleScore;
    $("scrambleResult").textContent = "Doğru! +10 puan 🎉";
    playSound(800, 0.1);
    newScrambleWord();
  } else {
    $("scrambleResult").textContent = "Yanlış cevap, tekrar dene!";
    playSound(180, 0.08);
  }
}

$("scrambleBtn").addEventListener("click", checkScramble);

$("scrambleInput").addEventListener("keydown", event => {
  if (event.key === "Enter") checkScramble();
});

newScrambleWord();
loadProfile();
resetTest();
renderRecords();
