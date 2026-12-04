
const $ = id => document.getElementById(id);

const typingInput = $("typingInput");
const textDisplay = $("textDisplay");
const resultCard = $("resultCard");

const turkishWords = [
    "bilgisayar", "teknoloji", "yazılım", "klavye", "gelecek",
    "başarı", "internet", "programlama", "tasarım", "geliştirme",
    "uygulama", "kodlama", "öğrenmek", "çalışmak", "üretmek",
    "yaratıcı", "proje", "hedef", "zaman", "hızlı",
    "doğru", "bilim", "araştırma", "keşfetmek", "özgürlük",
    "hayal", "enerji", "robot", "yapay", "zeka",
    "makine", "öğrenci", "güvenlik", "sistem", "veri",
    "bilgi", "ekran", "fare", "işlemci", "donanım",
    "internet", "tarayıcı", "dosya", "klasör", "geliştirici",
    "başlangıç", "deneyim", "başarılı", "çözüm", "düşünce",
    "arkadaş", "kitap", "okul", "öğretmen", "ders",
    "çalışma", "yolculuk", "hayat", "zihin", "performans",
    "dikkat", "sabır", "kararlılık", "yetenek", "fikir",
    "ekran", "program", "yazmak", "okumak", "öğrenme",
    "gelişim", "oyun", "mühendis", "web sitesi", "sayfa",
    "bağlantı", "renk", "düzen", "taslak", "prototip"
];

const turkishSentences = [
    "Başarı düzenli çalışma ve sabır ile elde edilir.",
    "Teknoloji dünyayı her geçen gün değiştirmeye devam ediyor.",
    "Yeni şeyler öğrenmek insanın kendisini geliştirmesini sağlar.",
    "Programlama hayal gücünü gerçeğe dönüştürmenin yollarından biridir.",
    "Her gün biraz daha hızlı ve doğru yazmayı öğrenebilirsin.",
    "Bilgisayarlar hayatımızın birçok alanında bize yardımcı olur.",
    "Küçük adımlar büyük başarılara ulaşmamızı sağlar.",
    "İyi bir yazılımcı sürekli araştırır ve yeni şeyler öğrenir.",
    "Kendine güven ve hedeflerine ulaşmak için çalışmaya devam et.",
    "Geleceği değiştirmek için bugün yeni bir şey öğren."
];

let selectedTime = 15;
let selectedMode = "words";
let currentText = "";
let startTime = null;
let timerInterval = null;
let remainingTime = 15;
let finished = false;
let soundEnabled = true;
let audioContext = null;

// VERİLER

function loadData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        console.warn("Veri kaydedilemedi.");
    }
}

let profile = loadData("yh_profile", { name: "Misafir" });
let history = loadData("yh_history", []);
let leaderboard = loadData("yh_leaderboard", []);

function today() {
    const d = new Date();
    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");
}

// SAYFA GEÇİŞLERİ

function showPage(page) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.toggle("active", p.id === page);
    });

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === page);
    });

    if (page === "history") renderHistory();
    if (page === "records") renderRecords();
    if (page === "leaderboard") renderLeaderboard();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => showPage(btn.dataset.page));
});

// PROFİL

function renderProfile() {
    const name = profile.name || "Misafir";

    $("userMini").textContent = "👤 " + name;
    $("profileName").textContent = name;
    $("avatar").textContent = name.charAt(0).toLocaleUpperCase("tr-TR");
    $("nameInput").value = name;
}

$("saveProfile").addEventListener("click", () => {
    const name = $("nameInput").value.trim();

    if (!name) {
        $("profileMessage").textContent = "Lütfen bir isim gir.";
        return;
    }

    profile.name = name.slice(0, 20);
    saveData("yh_profile", profile);
    renderProfile();

    $("profileMessage").textContent = "Profil başarıyla kaydedildi!";
    playSound("success");
});

// SES EFEKTLERİ

$("soundToggle").addEventListener("change", e => {
    soundEnabled = e.target.checked;
});

function playSound(type) {
    if (!soundEnabled) return;

    try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;

        if (!audioContext) audioContext = new Audio();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        const frequencies = {
            success: 660,
            error: 180,
            finish: 880
        };

        oscillator.type = "sine";
        oscillator.frequency.value = frequencies[type] || 500;

        gain.gain.setValueAtTime(0.07, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.12
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.12);
    } catch (error) {
        console.warn("Ses oynatılamadı.");
    }
}

// METİN OLUŞTURMA

function generateText() {
    if (selectedMode === "sentences") {
        const result = [];

        while (result.join(" ").length < 700) {
            result.push(
                turkishSentences[
                    Math.floor(Math.random() * turkishSentences.length)
                ]
            );
        }

        return result.join(" ");
    }

    const result = [];

    for (let i = 0; i < 120; i++) {
        result.push(
            turkishWords[Math.floor(Math.random() * turkishWords.length)]
        );
    }

    return result.join(" ");
}

// METİN GÖRÜNTÜLEME

function renderText() {
    const typed = typingInput.value;
    const fragment = document.createDocumentFragment();

    [...currentText].forEach((character, index) => {
        const span = document.createElement("span");
        span.textContent = character;

        if (index < typed.length) {
            span.classList.add(
                typed[index] === character ? "correct" : "incorrect"
            );
        }

        if (index === typed.length && !finished) {
            span.classList.add("current");
        }

        fragment.appendChild(span);
    });

    textDisplay.replaceChildren(fragment);
}

// İSTATİSTİKLER

function getStats() {
    const typed = typingInput.value;

    let correct = 0;
    let errors = 0;

    for (let i = 0; i < typed.length; i++) {
        if (typed[i] === currentText[i]) correct++;
        else errors++;
    }

    const accuracy = typed.length
        ? Math.round((correct / typed.length) * 100)
        : 100;

    const elapsed = startTime
        ? Math.max((Date.now() - startTime) / 1000, 0.1)
        : 0;

    const wpm = elapsed
        ? Math.round((correct / 5) / (elapsed / 60))
        : 0;

    return { correct, errors, accuracy, wpm, total: typed.length };
}

function updateStats() {
    const stats = getStats();

    $("wpm").textContent = stats.wpm;
    $("accuracy").textContent = stats.accuracy + "%";
    $("errors").textContent = stats.errors;

    const percentage = Math.min(
        (stats.total / currentText.length) * 100,
        100
    );

    $("progress").style.width = percentage + "%";
}

// SÜRE

function startTimer() {
    if (startTime !== null || finished) return;

    startTime = Date.now();

    $("hint").textContent = "Test başladı! Devam et.";

    timerInterval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;

        remainingTime = Math.max(
            selectedTime - Math.floor(elapsed),
            0
        );

        $("timer").textContent = remainingTime;

        if (remainingTime <= 0) {
            finishTest();
        }
    }, 100);
}

// TESTİ BİTİRME

function finishTest() {
    if (finished || !startTime) return;

    finished = true;
    clearInterval(timerInterval);

    typingInput.disabled = true;

    const stats = getStats();
    const name = profile.name || "Misafir";

    const bestKey = "yh_best_" + selectedTime;
    const oldBest = Number(localStorage.getItem(bestKey) || 0);
    const newBest = Math.max(oldBest, stats.wpm);

    localStorage.setItem(bestKey, newBest);

    const entry = {
        name,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        errors: stats.errors,
        time: selectedTime,
        mode: selectedMode,
        date: today(),
        timestamp: Date.now()
    };

    history.push(entry);
    saveData("yh_history", history);

    leaderboard.push(entry);
    saveData("yh_leaderboard", leaderboard);

    $("finalWpm").textContent = stats.wpm;
    $("finalAccuracy").textContent = stats.accuracy + "%";
    $("finalErrors").textContent = stats.errors;
    $("finalBest").textContent = newBest;

    $("resultMessage").textContent =
        stats.wpm >= 60 ? "Muhteşem! Çok hızlı yazıyorsun!"
        : stats.wpm >= 35 ? "Harika! Böyle devam et!"
        : stats.wpm >= 20 ? "Güzel bir başlangıç!"
        : "Her testte biraz daha gelişeceksin!";

    $("resultCard").classList.add("show");
    $("hint").textContent = "Test tamamlandı!";

    renderText();
    updateStats();
    playSound("finish");

    $("resultCard").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// TESTİ SIFIRLAMA

function resetTest() {
    clearInterval(timerInterval);

    startTime = null;
    timerInterval = null;
    remainingTime = selectedTime;
    finished = false;

    currentText = generateText();

    typingInput.value = "";
    typingInput.disabled = false;

    $("timer").textContent = selectedTime;
    $("resultCard").classList.remove("show");
    $("hint").textContent =
        "Başlamak için metne tıkla ve yazmaya başla.";

    updateStats();
    renderText();
}

// YAZMA OLAYI

typingInput.addEventListener("input", () => {
    if (finished) return;

    if (typingInput.value.length > currentText.length) {
        typingInput.value = typingInput.value.slice(
            0,
            currentText.length
        );
    }

    if (typingInput.value.length > 0) {
        startTimer();
    }

    renderText();
    updateStats();

    if (typingInput.value.length === currentText.length) {
        finishTest();
    }
});

typingInput.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        resetTest();
        return;
    }

    if (event.key.length === 1) {
        const index = typingInput.value.length;
        if (currentText[index] !== undefined) {
            playSound(
                event.key === currentText[index] ? "success" : "error"
            );
        }
    }
});

$("typingArea").addEventListener("click", () => {
    if (!finished) typingInput.focus();
});

// SÜRE SEÇİMİ

document.querySelectorAll("#timeOptions .option").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll("#timeOptions .option")
            .forEach(b => b.classList.remove("active"));

        button.classList.add("active");
        selectedTime = Number(button.dataset.time);

        resetTest();
    });
});

// TEST MODU

document.querySelectorAll("#modeOptions .option").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll("#modeOptions .option")
            .forEach(b => b.classList.remove("active"));

        button.classList.add("active");
        selectedMode = button.dataset.mode;

        resetTest();
    });
});

$("restartBtn").addEventListener("click", resetTest);
$("againBtn").addEventListener("click", resetTest);

// LİDERLİK TABLOSU

function renderLeaderboard() {
    const todayEntries = leaderboard
        .filter(item => item.date === today())
        .sort((a, b) => b.wpm - a.wpm)
        .slice(0, 10);

    $("leaderDate").textContent =
        new Date().toLocaleDateString("tr-TR");

    const list = $("leaderList");
    list.replaceChildren();

    if (!todayEntries.length) {
        list.innerHTML =
            '<p class="small-note">Henüz bugün için sonuç yok. İlk testi sen tamamla!</p>';
        return;
    }

    todayEntries.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "leader-row";

        const rank = document.createElement("span");
        rank.className = "rank";
        rank.textContent = ["🥇", "🥈", "🥉"][index] || (index + 1);

        const name = document.createElement("span");
        name.className = "leader-name";
        name.textContent = item.name;

        const score = document.createElement("strong");
        score.className = "leader-score";
        score.textContent = item.wpm + " WPM";

        row.append(rank, name, score);
        list.appendChild(row);
    });
}

// GEÇMİŞ VE GRAFİK

function renderHistory() {
    const total = history.length;

    const average = total
        ? Math.round(history.reduce((sum, item) => sum + item.wpm, 0) / total)
        : 0;

    const highest = total
        ? Math.max(...history.map(item => item.wpm))
        : 0;

    $("totalTests").textContent = total;
    $("averageWpm").textContent = average;
    $("highestWpm").textContent = highest;

    drawChart();
}

function drawChart() {
    const canvas = $("historyChart");
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = 260;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const data = history.slice(-10);
    const padding = 35;
    const max = Math.max(20, ...data.map(x => x.wpm)) * 1.2;

    ctx.strokeStyle = "#25303d";
    ctx.fillStyle = "#8793a2";
    ctx.font = "11px Inter";

    for (let i = 0; i <= 4; i++) {
        const y = padding + (height - padding * 2) * i / 4;

        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - 15, y);
        ctx.stroke();

        ctx.fillText(
            Math.round(max * (4 - i) / 4),
            5,
            y + 4
        );
    }

    if (!data.length) {
        ctx.fillText("Henüz grafik oluşturacak veri yok.", padding, 135);
        return;
    }

    const points = data.map((item, i) => ({
        x: data.length === 1
            ? width / 2
            : padding + i * (width - padding - 20) / (data.length - 1),
        y: height - padding -
            (item.wpm / max) * (height - padding * 2)
    }));

    ctx.strokeStyle = "#38e69b";
    ctx.lineWidth = 3;
    ctx.beginPath();

    points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });

    ctx.stroke();

    points.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#38e69b";
        ctx.fill();

        ctx.fillStyle = "#f2f5f8";
        ctx.textAlign = "center";
        ctx.fillText(data[i].wpm, p.x, p.y - 12);
    });
}

// REKORLAR

function renderRecords() {
    const total = history.length;

    const bestWpm = total
        ? Math.max(...history.map(item => item.wpm))
        : 0;

    const bestAccuracy = total
        ? Math.max(...history.map(item => item.accuracy))
        : 0;

    $("recordWpm").textContent = bestWpm;
    $("recordAccuracy").textContent = bestAccuracy + "%";
    $("recordTests").textContent = total;

    const list = $("recordList");
    list.replaceChildren();

    if (!total) {
        list.innerHTML =
            '<p class="small-note">Henüz tamamlanmış bir testin bulunmuyor.</p>';
        return;
    }

    history.slice().reverse().slice(0, 20).forEach(item => {
        const row = document.createElement("div");
        row.className = "history-row";

        const date = document.createElement("span");
        date.textContent =
            new Date(item.timestamp).toLocaleString("tr-TR");

        const score = document.createElement("strong");
        score.textContent = item.wpm + " WPM";

        const accuracy = document.createElement("span");
        accuracy.textContent = item.accuracy + "% doğruluk";

        row.append(date, score, accuracy);
        list.appendChild(row);
    });
}

// PENCERE BOYUTU DEĞİŞİNCE GRAFİĞİ YENİLE

window.addEventListener("resize", () => {
    if ($("history").classList.contains("active")) {
        drawChart();
    }
});

// BAŞLAT

function initialize() {
    renderProfile();
    renderLeaderboard();
    renderHistory();
    renderRecords();
    resetTest();
}

initialize();
