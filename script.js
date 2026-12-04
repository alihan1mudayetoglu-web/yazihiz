const $ = (id) => document.getElementById(id);

const wordPools = {
    tr: [
        "yazılım geliştirmek yeni fikirler üretmek ve teknolojiyi keşfetmek çok eğlencelidir",
        "klavye kullanma hızını artırmak için her gün düzenli olarak pratik yapmalısın",
        "başarılı olmak için sabırlı olmalı ve kendini geliştirmeye devam etmelisin",
        "bilgisayar dünyasında öğrenilecek çok fazla yeni bilgi ve heyecan verici konu vardır",
        "programlama mantığını anlamak yeni projeler oluşturmanın en önemli adımlarından biridir",
        "teknoloji sayesinde hayatımızı kolaylaştıran birçok farklı uygulama geliştirebiliriz",
        "her gün yeni bilgiler öğrenmek ve öğrendiklerini uygulamak oldukça önemlidir",
        "kod yazmak problem çözme yeteneğini ve yaratıcılığı geliştirmeye yardımcı olur",
        "gelecekte başarılı projeler geliştirmek için düzenli çalışmak gerekir",
        "bilgisayar programları belirli komutlar kullanılarak oluşturulur",
        "internet sayesinde dünyanın farklı yerlerindeki insanlarla iletişim kurabiliriz",
        "web tasarımı yapmak için html css ve javascript gibi teknolojiler kullanılır",
        "bir projeye başlamadan önce plan yapmak işleri kolaylaştırır",
        "yeni bir programlama dili öğrenmek zaman ve sabır gerektirir",
        "teknoloji her geçen gün gelişmeye ve değişmeye devam ediyor",
        "yaratıcı düşünmek farklı problemlere yeni çözümler bulmamızı sağlar",
        "bilgisayar başında çalışırken düzenli aralar vermek önemlidir",
        "küçük projeler yapmak büyük projelere hazırlanmanın güzel bir yoludur",
        "öğrendiklerini tekrar etmek bilgilerin daha kalıcı olmasını sağlar",
        "başlangıçta zor görünen konular zamanla daha kolay hale gelir",
        "bir web sitesi tasarlarken kullanıcı deneyimine dikkat edilmelidir",
        "javascript web sayfalarına etkileşim kazandırmak için kullanılır",
        "html bir web sayfasının temel yapısını oluşturur",
        "css sayesinde web sitelerine renk ve tasarım ekleyebiliriz",
        "yeni teknolojileri takip etmek yazılım alanında önemlidir",
        "hataları bulmak ve düzeltmek yazılım geliştirmenin doğal bir parçasıdır",
        "her başarılı proje küçük bir fikirle başlayabilir",
        "düzenli çalışma hedeflerine ulaşmana yardımcı olur",
        "öğrenmek için meraklı olmak ve araştırmaya devam etmek gerekir",
        "bilgisayar oyunları farklı yazılım teknolojileriyle geliştirilebilir",
        "tasarım yaparken renklerin birbiriyle uyumlu olması önemlidir",
        "hızlı yazmak kadar doğru yazmak da önem taşır",
        "klavyede parmaklarını doğru konumlandırmak yazma hızını geliştirebilir",
        "tekrar yapmak öğrendiğin becerileri güçlendirir",
        "yeni bir şey denemekten korkmamalısın",
        "başarıya ulaşmak için kararlı olmak gerekir",
        "geleceğin teknolojileri hayatımızı farklı şekillerde değiştirebilir",
        "yazılım dünyasında sürekli yeni şeyler öğrenebilirsin",
        "bir problemi çözmenin birden fazla yolu olabilir",
        "iyi bir yazılımcı ayrıntılara dikkat eder",
        "kodlarını düzenli yazmak projelerini yönetmeni kolaylaştırır",
        "güzel bir tasarım kullanıcının dikkatini çekebilir",
        "internet bilgiye ulaşmayı oldukça kolaylaştırmıştır",
        "bilgisayarlar verilen komutları hızlı bir şekilde işler",
        "yapay zekâ birçok farklı alanda kullanılmaktadır",
        "gelecekte daha gelişmiş teknolojiler hayatımıza girebilir",
        "sabırlı olmak öğrenme sürecinin önemli bir parçasıdır",
        "her gün biraz ilerlemek uzun vadede büyük fark yaratır",
        "yeni bir fikir geliştirmek için çevrene dikkatlice bakabilirsin",
        "öğrenmek sadece okulda değil günlük hayatta da devam eder",
        "kendine güvenmek yeni projelere başlamanı kolaylaştırır"
    ],

    en: [
        "learning new skills and creating exciting projects can make every day more interesting",
        "practice every day and improve your typing speed with patience and confidence",
        "technology gives people many opportunities to create useful things and solve problems",
        "keep learning new things and never stop exploring the world of programming",
        "typing faster requires practice focus accuracy and a comfortable keyboard position",
        "building new projects helps you improve your programming skills",
        "computer science is an interesting field with many opportunities",
        "small steps can lead to great achievements over time",
        "every new project teaches you something valuable",
        "creative thinking helps people solve difficult problems",
        "web development combines design and programming",
        "learning javascript can help you build interactive websites",
        "practice makes your typing skills better every day",
        "technology continues to change the world around us",
        "good programmers are always ready to learn new things",
        "a simple idea can become an amazing project",
        "focus and patience are important when learning to code",
        "computers can process information very quickly",
        "building websites is a great way to practice programming",
        "every mistake is an opportunity to learn something new",
        "keep improving your skills and exploring new ideas",
        "the internet connects people from all around the world",
        "good design makes websites easier to use",
        "learning to solve problems is an important skill",
        "never stop discovering new things about technology"
    ]
};

function randomPhrase() {
    const language = $("language").value;
    const pool = wordPools[language];

    return pool[Math.floor(Math.random() * pool.length)];
}

let currentText = "";
let typed = "";
let errors = 0;
let timeLeft = 30;
let totalTime = 30;
let started = false;
let finished = false;
let timerInterval = null;
let soundEnabled = true;
let audioContext = null;

let reactionStartTime = 0;
let reactionTimeout = null;
let reactionWaiting = false;
let reactionReady = false;

let scrambleAnswer = "";

function randomPhrase() {
    const language = $("language").value;
    const pool = wordPools[language];
    return pool[Math.floor(Math.random() * pool.length)];
}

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
        console.warn("Ses calistirilamadi:", error);
    }
}

function startTest() {
    clearInterval(timerInterval);

    typed = "";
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

function beginTimer() {
    if (started) return;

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

function handleInput() {
    if (finished) return;

    const input = $("typingInput");
    const newTyped = input.value.toLowerCase();

    if (newTyped.length < typed.length) {
        typed = newTyped;
        errors = 0;

        for (let i = 0; i < typed.length; i++) {
            if (typed[i] !== currentText[i]) errors++;
        }

        renderText();
        calculateStats();
        return;
    }

    if (newTyped.length > typed.length + 1) {
        input.value = typed;
        return;
    }

    if (newTyped.length === typed.length + 1) {
        const character = newTyped[newTyped.length - 1];

        if (character === currentText[typed.length]) {
            playSound("correct");
        } else {
            errors++;
            playSound("wrong");
        }

        typed = newTyped;

        beginTimer();
        extendText();
        renderText();
        calculateStats();
    }
}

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

    $("finalWpm").textContent = wpm;
    $("finalAccuracy").textContent = "%" + accuracy;
    $("finalErrors").textContent = errors;

    $("result-panel").classList.remove("hidden");

    saveResult(wpm, accuracy);
    updateProfile();
}

function saveResult(wpm, accuracy) {
    const history = JSON.parse(localStorage.getItem("yh_history") || "[]");

    history.unshift({
        wpm,
        accuracy,
        errors,
        date: new Date().toLocaleString("tr-TR")
    });

    localStorage.setItem("yh_history", JSON.stringify(history.slice(0, 30)));

    const best = Number(localStorage.getItem("yh_best_wpm") || 0);

    if (wpm > best) {
        localStorage.setItem("yh_best_wpm", wpm);
    }

    const leaderboard = JSON.parse(
        localStorage.getItem("yh_leaderboard") || "[]"
    );

    const profile = JSON.parse(localStorage.getItem("yh_profile") || "{}");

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

    if (navButton) navButton.classList.add("active");

    if (pageName === "history") renderHistory();
    if (pageName === "leaderboard") renderLeaderboard();
    if (pageName === "profile") updateProfile();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem("yh_history") || "[]");
    const container = $("historyList");

    if (!history.length) {
        container.textContent = "Henüz test geçmişin bulunmuyor.";
        return;
    }

    container.innerHTML = history.map(item => `
        <div class="table-row">
            <span>${item.date}</span>
            <span>${item.wpm} WPM</span>
            <span>%${item.accuracy}</span>
            <span>${item.errors} hata</span>
        </div>
    `).join("");
}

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

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function updateProfile() {
    const profile = JSON.parse(localStorage.getItem("yh_profile") || "{}");

    $("username").value = profile.name || "";
    $("bestWpm").textContent = localStorage.getItem("yh_best_wpm") || 0;

    const history = JSON.parse(localStorage.getItem("yh_history") || "[]");
    $("totalTests").textContent = history.length;
}

// Refleks testi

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

    const reaction = Math.round(performance.now() - reactionStartTime);
    reactionReady = false;

    $("reactionArea").className = "reaction-area";
    $("reactionArea").textContent = "Sonuç: " + reaction + " ms";
    $("reactionResult").textContent = "Tepki süren: " + reaction + " ms";

    const best = Number(localStorage.getItem("yh_reaction_best") || 99999);

    if (reaction < best) {
        localStorage.setItem("yh_reaction_best", reaction);
        $("reactionResult").textContent += " | Yeni rekor!";
    }
}

// Kelime karıştırma

const scrambleWords = [
    "bilgisayar",
    "programlama",
    "klavye",
    "teknoloji",
    "internet",
    "yazilim",
    "gelistirme",
    "robot"
];

function startScramble() {
    scrambleAnswer = scrambleWords[
        Math.floor(Math.random() * scrambleWords.length)
    ];

    let mixed = scrambleAnswer.split("");

    for (let i = mixed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }

    if (mixed.join("") === scrambleAnswer) {
        mixed.reverse();
    }

    $("scrambledWord").textContent = mixed.join("");
    $("scrambleInput").value = "";
    $("scrambleResult").textContent = "";
}

function checkScramble() {
    const answer = $("scrambleInput").value.trim().toLowerCase();

    if (answer === scrambleAnswer) {
        $("scrambleResult").textContent = "Doğru cevap! Tebrikler.";
    } else {
        $("scrambleResult").textContent = "Yanlış cevap, tekrar dene.";
    }
}

// Olay dinleyicileri

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

$("logo")?.addEventListener("click", () => showPage("test"));

$("typingInput").addEventListener("input", handleInput);

$("restartBtn").addEventListener("click", startTest);
$("againBtn").addEventListener("click", startTest);

$("duration").addEventListener("change", startTest);
$("language").addEventListener("change", startTest);

$("soundToggle").addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    $("soundToggle").textContent = soundEnabled ? "Ses açık" : "Ses kapalı";
});

$("reactionStart").addEventListener("click", startReaction);
$("reactionArea").addEventListener("click", reactionClick);

$("scrambleStart").addEventListener("click", startScramble);
$("scrambleCheck").addEventListener("click", checkScramble);

$("saveProfile").addEventListener("click", () => {
    const name = $("username").value.trim() || "Oyuncu";

    localStorage.setItem("yh_profile", JSON.stringify({ name }));

    updateProfile();
    alert("Profil kaydedildi!");
});

// İlk açılış

startTest();
updateProfile();
