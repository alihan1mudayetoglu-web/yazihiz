const $ = (id) => document.getElementById(id);

// METİN HAVUZU


const wordsTR = [
    "bilgisayar", "klavye", "yazılım", "programlama", "internet",
    "teknoloji", "gelecek", "başarı", "çalışmak", "öğrenmek",
    "geliştirmek", "hayat", "dünya", "kitap", "kalem",
    "okul", "arkadaş", "mutluluk", "özgürlük", "zaman",
    "hızlı", "yavaş", "düşünce", "yaratıcılık", "bilgi",
    "kodlama", "website", "tasarım", "güvenlik", "veri",
    "ekran", "işlemci", "donanım", "uygulama", "dosya",
    "klasör", "sistem", "oyun", "eğlence", "başlangıç",
    "hedef", "çözüm", "proje", "gelişim", "başarmak",
    "çalışma", "dikkat", "odaklanmak", "deneyim", "fikir",
    "bilim", "doğa", "şehir", "orman", "deniz",
    "güneş", "yağmur", "bulut", "rüzgar", "yıldız",
    "müzik", "film", "sanat", "spor", "futbol",
    "takım", "maç", "oyuncu", "antrenman", "enerji",
    "sağlık", "zihin", "hafıza", "dostluk", "yardım",
    "paylaşmak", "üretmek", "keşfetmek", "araştırmak", "anlamak",
    "anlatmak", "konuşmak", "dinlemek", "yazmak", "okumak",
    "çizmek", "planlamak", "yönetmek", "çözmek", "güçlü",
    "akıllı", "sabırlı", "düzenli", "dijital", "modern",
    "hizmet", "bağlantı", "tarayıcı", "sunucu", "robot"
];

const wordsEN = [
    "computer", "keyboard", "software", "programming", "internet",
    "technology", "future", "success", "working", "learning",
    "development", "world", "book", "school", "friend",
    "happiness", "freedom", "time", "fast", "slow",
    "thinking", "creativity", "knowledge", "coding", "website",
    "design", "security", "data", "screen", "processor",
    "hardware", "application", "file", "folder", "system",
    "game", "entertainment", "beginning", "target", "solution",
    "project", "improvement", "achievement", "focus", "experience",
    "idea", "challenge", "developer", "creative", "science",
    "nature", "city", "forest", "ocean", "sun",
    "rain", "cloud", "wind", "star", "music",
    "movie", "art", "sport", "football", "team",
    "match", "player", "training", "energy", "health",
    "mind", "memory", "friendship", "help", "sharing",
    "creating", "discover", "research", "understand", "explain",
    "speaking", "listening", "writing", "reading", "drawing",
    "planning", "managing", "solving", "powerful", "smart",
    "patient", "organized", "digital", "modern", "service",
    "connection", "browser", "server", "robot", "network"
];

// Rastgele kelime seç
function getRandomWord(language = "both") {
    let wordList;

    if (language === "tr") {
        wordList = wordsTR;
    } else if (language === "en") {
        wordList = wordsEN;
    } else {
        wordList = [...wordsTR, ...wordsEN];
    }

    return wordList[Math.floor(Math.random() * wordList.length)];
}

// İstenen sayıda rastgele kelime üret
function generateWords(count = 50, language = "both") {
    return Array.from(
        { length: count },
        () => getRandomWord(language)
    );
}

// Örnek:
console.log(generateWords(50, "both"));


function randomPhrase() {
    const language = $("language").value;
    const pool = wordPools[language];

    return pool[Math.floor(Math.random() * pool.length)];
}

// TEST DEĞİŞKENLERİ

let currentText = "";
let typed = "";
let currentSegment = "";

let errors = 0;
let timeLeft = 30;
let totalTime = 30;

let started = false;
let finished = false;

let timerInterval = null;
let soundEnabled = true;
let audioContext = null;

// METİN OLUŞTURMA

function newPassage() {
    currentText = "";

    for (let i = 0; i < 8; i++) {
        currentText += randomPhrase() + " ";
    }
}

function extendText() {
    if (currentText.length - typed.length < 250) {
        for (let i = 0; i < 5; i++) {
            currentText += randomPhrase() + " ";
        }
    }
}

// METİN GÖRÜNTÜLEME

function renderText() {
    const display = $("textDisplay");
    const fragment = document.createDocumentFragment();

    display.innerHTML = "";

    for (let i = 0; i < currentText.length; i++) {
        const span = document.createElement("span");
        span.textContent = currentText[i];

        if (i < typed.length) {
            if (typed[i] === currentText[i]) {
                span.classList.add("correct");
            } else {
                span.classList.add("incorrect");
            }
        } else if (i === typed.length) {
            span.classList.add("current");
        }

        fragment.appendChild(span);
    }

    display.appendChild(fragment);

    const current = display.querySelector(".current");

    if (current) {
        current.scrollIntoView({ block: "nearest" });
    }
}

// İSTATİSTİKLER

function getCorrectCount() {
    let count = 0;

    for (let i = 0; i < typed.length; i++) {
        if (typed[i] === currentText[i]) {
            count++;
        }
    }

    return count;
}

function calculateStats() {
    const elapsed = Math.max(1, totalTime - timeLeft);
    const correct = getCorrectCount();

    const wpm = Math.round((correct / 5) / (elapsed / 60));

    const accuracy = typed.length === 0
        ? 100
        : Math.round((correct / typed.length) * 100);

    $("wpm").textContent = wpm;
    $("accuracy").textContent = "%" + accuracy;
    $("errors").textContent = errors;
    $("timer").textContent = timeLeft;
}

// SES EFEKTLERİ

function playSound(type) {
    if (!soundEnabled) return;

    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        if (type === "correct") {
            oscillator.frequency.value = 700;
            oscillator.type = "sine";
        } else {
            oscillator.frequency.value = 180;
            oscillator.type = "triangle";
        }

        const now = audioContext.currentTime;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

        oscillator.start(now);
        oscillator.stop(now + 0.13);

    } catch (error) {
        console.warn("Ses çalıştırılamadı:", error);
    }
}

// TESTİ BAŞLAT

function startTest() {
    clearInterval(timerInterval);

    typed = "";
    currentSegment = "";
    errors = 0;

    started = false;
    finished = false;

    totalTime = Number($("duration").value);
    timeLeft = totalTime;

    newPassage();
    renderText();

    $("typingInput").value = "";
    $("typingInput").disabled = false;
    $("typingInput").focus();

    $("result-panel").classList.add("hidden");
    $("status").textContent = "Hazır";

    calculateStats();
}

// SAYAÇ

function beginTimer() {
    if (started || finished) return;

    started = true;
    $("status").textContent = "Test devam ediyor";

    timerInterval = setInterval(() => {
        timeLeft--;

        calculateStats();

        if (timeLeft <= 0) {
            finishTest();
        }
    }, 1000);
}

// YAZMA SİSTEMİ
// Her boşluktan sonra giriş alanı temizlenir.
// Önceki kelimeler typed içinde korunur.

function handleInput() {
    if (finished) return;

    const input = $("typingInput");
    const language = $("language").value;

    const raw = input.value.toLocaleLowerCase(
        language === "tr" ? "tr-TR" : "en-US"
    );

    // Kullanıcı mevcut kelimesinde geri silme yaparsa
    if (raw.length < currentSegment.length) {
        const previousLength = typed.length - currentSegment.length;

        typed = typed.slice(0, previousLength) + raw;
        currentSegment = raw;

        recalculateErrors();
        renderText();
        calculateStats();

        return;
    }

    // Yeni yazılan karakterleri bul
    const addedCharacters = raw.slice(currentSegment.length);

    if (addedCharacters.length === 0) {
        input.value = currentSegment;
        return;
    }

    if (!started) {
        beginTimer();
    }

    // Yeni karakterleri tek tek işle
    for (const character of addedCharacters) {
        const expected = currentText[typed.length];

        if (character === expected) {
            playSound("correct");
        } else {
            playSound("wrong");
        }

        typed += character;

        if (character === " ") {
            currentSegment = "";
        } else {
            currentSegment += character;
        }
    }

    // Hataları hesapla
    recalculateErrors();

    // Metin azaldığında yeni cümleler ekle
    extendText();

    // Boşluk bırakıldıktan sonra kutuyu temizle
    input.value = currentSegment;

    renderText();
    calculateStats();
}

function recalculateErrors() {
    errors = 0;

    for (let i = 0; i < typed.length; i++) {
        if (typed[i] !== currentText[i]) {
            errors++;
        }
    }
}

// TESTİ BİTİR

function finishTest() {
    if (finished) return;

    finished = true;

    clearInterval(timerInterval);

    $("typingInput").disabled = true;
    $("status").textContent = "Test tamamlandı";

    const correct = getCorrectCount();
    const elapsed = Math.max(1, totalTime - timeLeft);

    const wpm = Math.round((correct / 5) / (elapsed / 60));

    const accuracy = typed.length === 0
        ? 0
        : Math.round((correct / typed.length) * 100);

    // Boşluklar hariç gerçek harf sayısı
    const characterCount = [...typed].filter(char =>
        /\p{L}/u.test(char)
    ).length;

    $("finalWpm").textContent = wpm;
    $("finalAccuracy").textContent = "%" + accuracy;
    $("finalErrors").textContent = errors;
    $("finalChars").textContent = characterCount;

    $("result-panel").classList.remove("hidden");

    saveResult(wpm, accuracy);
    updateProfile();
}

// SONUÇLARI KAYDET

function saveResult(wpm, accuracy) {
    const history = JSON.parse(
        localStorage.getItem("yh_history") || "[]"
    );

    history.unshift({
        wpm,
        accuracy,
        errors,
        date: new Date().toLocaleString("tr-TR")
    });

    localStorage.setItem(
        "yh_history",
        JSON.stringify(history.slice(0, 30))
    );

    const best = Number(
        localStorage.getItem("yh_best_wpm") || 0
    );

    if (wpm > best) {
        localStorage.setItem("yh_best_wpm", wpm);
    }

    const leaderboard = JSON.parse(
        localStorage.getItem("yh_leaderboard") || "[]"
    );

    const profile = JSON.parse(
        localStorage.getItem("yh_profile") || "{}"
    );

    leaderboard.push({
        name: profile.name || "Oyuncu",
        wpm,
        accuracy
    });

    leaderboard.sort((a, b) => b.wpm - a.wpm);

    localStorage.setItem(
        "yh_leaderboard",
        JSON.stringify(leaderboard.slice(0, 10))
    );
}

// SAYFA GEÇİŞLERİ

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    $(pageName).classList.add("active");

    const navButton = document.querySelector(
        `.nav-btn[data-page="${pageName}"]`
    );

    if (navButton) {
        navButton.classList.add("active");
    }

    if (pageName === "history") renderHistory();
    if (pageName === "leaderboard") renderLeaderboard();
    if (pageName === "profile") updateProfile();
}

// HTML GÜVENLİ METİN

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// TEST GEÇMİŞİ

function renderHistory() {
    const history = JSON.parse(
        localStorage.getItem("yh_history") || "[]"
    );

    const container = $("historyList");

    if (!history.length) {
        container.textContent = "Henüz test geçmişin bulunmuyor.";
        return;
    }

    container.innerHTML = history.map(item => `
        <div class="table-row">
            <span>${escapeHTML(item.date)}</span>
            <span>${item.wpm} WPM</span>
            <span>%${item.accuracy}</span>
            <span>${item.errors} hata</span>
        </div>
    `).join("");
}

// LİDERLİK TABLOSU

function renderLeaderboard() {
    const leaderboard = JSON.parse(
        localStorage.getItem("yh_leaderboard") || "[]"
    );

    const container = $("leaderboardList");

    if (!leaderboard.length) {
        container.textContent = "Henüz sıralama bulunmuyor.";
        return;
    }

    container.innerHTML = leaderboard.map((item, index) => `
        <div class="table-row">
            <span>${index + 1}</span>
            <span>${escapeHTML(item.name)}</span>
            <span>${item.wpm}</span>
            <span>%${item.accuracy}</span>
        </div>
    `).join("");
}

// PROFİL

function updateProfile() {
    const profile = JSON.parse(
        localStorage.getItem("yh_profile") || "{}"
    );

    $("username").value = profile.name || "";

    $("bestWpm").textContent =
        localStorage.getItem("yh_best_wpm") || 0;

    const history = JSON.parse(
        localStorage.getItem("yh_history") || "[]"
    );

    $("totalTests").textContent = history.length;
}

// REFLEKS TESTİ

let reactionStartTime = 0;
let reactionTimeout = null;
let reactionWaiting = false;
let reactionReady = false;

function startReaction() {
    clearTimeout(reactionTimeout);

    reactionWaiting = true;
    reactionReady = false;

    $("reactionArea").className = "reaction-area waiting";
    $("reactionArea").textContent = "Yeşil olmasını bekle...";
    $("reactionResult").textContent = "";

    const delay = 1500 + Math.random() * 3500;

    reactionTimeout = setTimeout(() => {
        reactionReady = true;
        reactionWaiting = false;

        reactionStartTime = performance.now();

        $("reactionArea").className = "reaction-area ready";
        $("reactionArea").textContent = "ŞİMDİ TIKLA!";
    }, delay);
}

function reactionClick() {
    if (reactionWaiting) {
        clearTimeout(reactionTimeout);

        reactionWaiting = false;

        $("reactionArea").className = "reaction-area";
        $("reactionArea").textContent = "Çok erken tıkladın!";
        $("reactionResult").textContent = "Tekrar dene.";

        return;
    }

    if (!reactionReady) return;

    const reaction = Math.round(
        performance.now() - reactionStartTime
    );

    reactionReady = false;

    $("reactionArea").className = "reaction-area";
    $("reactionArea").textContent = "Sonuç: " + reaction + " ms";

    $("reactionResult").textContent =
        "Tepki süren: " + reaction + " ms";

    const best = Number(
        localStorage.getItem("yh_reaction_best") || 99999
    );

    if (reaction < best) {
        localStorage.setItem("yh_reaction_best", reaction);

        $("reactionResult").textContent += " | Yeni rekor!";
    }
}

// KELİME KARIŞTIRMA

const scrambleWords = [
    "bilgisayar",
    "programlama",
    "klavye",
    "teknoloji",
    "internet",
    "yazılım",
    "geliştirme",
    "robot",
    "gelecek",
    "başarı",
    "yaratıcılık",
    "uygulama",
    "tasarım",
    "algoritma",
    "kodlama",
    "donanım",
    "yapayzeka",
    "güvenlik",
    "ekran",
    "oyun"
];

let scrambleAnswer = "";

function startScramble() {
    let newAnswer;

    do {
        newAnswer = scrambleWords[
            Math.floor(Math.random() * scrambleWords.length)
        ];
    } while (
        scrambleWords.length > 1 &&
        newAnswer === scrambleAnswer
    );

    scrambleAnswer = newAnswer;

    let mixed = [...scrambleAnswer];

    // Harfleri karıştır
    for (let i = mixed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }

    // Aynı sırada kalırsa tekrar karıştır
    if (mixed.join("") === scrambleAnswer) {
        mixed.reverse();
    }

    // Büyük harflerle göster
    $("scrambledWord").textContent =
        mixed.join("").toLocaleUpperCase("tr-TR");

    $("scrambleInput").value = "";
    $("scrambleResult").textContent = "";
}

function checkScramble() {
    const answer = $("scrambleInput").value
        .trim()
        .toLocaleLowerCase("tr-TR");

    if (answer === scrambleAnswer) {
        $("scrambleResult").textContent =
            "Doğru cevap! Tebrikler.";
    } else {
        $("scrambleResult").textContent =
            "Yanlış cevap, tekrar dene.";
    }
}

// OLAY DİNLEYİCİLERİ

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

$("logo").addEventListener("click", event => {
    event.preventDefault();
    showPage("test");
});

$("typingInput").addEventListener("input", handleInput);

$("restartBtn").addEventListener("click", startTest);
$("againBtn").addEventListener("click", startTest);

$("duration").addEventListener("change", startTest);
$("language").addEventListener("change", startTest);

$("soundToggle").addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    $("soundToggle").textContent =
        soundEnabled ? "Ses açık" : "Ses kapalı";
});

$("reactionStart").addEventListener("click", startReaction);
$("reactionArea").addEventListener("click", reactionClick);

$("scrambleStart").addEventListener("click", startScramble);
$("scrambleCheck").addEventListener("click", checkScramble);

$("scrambleInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        checkScramble();
    }
});

$("saveProfile").addEventListener("click", () => {
    const name = $("username").value.trim() || "Oyuncu";

    localStorage.setItem(
        "yh_profile",
        JSON.stringify({ name })
    );

    updateProfile();

    alert("Profil kaydedildi!");
});

// İLK AÇILIŞ

startTest();
updateProfile();
