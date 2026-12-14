
const content = document.getElementById("app-content");

const STORAGE = {
    coins: "quizzyCoins",
    name: "quizzyName",
    avatar: "quizzyAvatar",
    completed: "quizzyCompleted",
    rankings: "quizzyRankings",
    rewards: "quizzyRewards",
    best: "quizzyBest",
    correct: "quizzyCorrect",
    streak: "quizzyBestStreak",
    achievements: "quizzyAchievements"
};

let coins = Number(localStorage.getItem(STORAGE.coins)) || 0;
let score = 0;
let currentQuestion = 0;
let selectedCategory = "";
let selectedDifficulty = "Easy";
let selectedAvatar = "🐻";
let questions = [];
let answered = false;
let timer = null;
let timeLeft = 15;
let currentStreak = 0;
let bestStreak = Number(localStorage.getItem(STORAGE.streak)) || 0;
let quizIsDaily = false;
let dailyRewardClaimed = false;

const categories = [
    { name: "Movies", icon: "🎬", color: "pink" },
    { name: "Music", icon: "🎵", color: "purple" },
    { name: "Geography", icon: "🌍", color: "blue" },
    { name: "Science", icon: "🔬", color: "green" },
    { name: "Sports", icon: "⚽", color: "orange" },
    { name: "History", icon: "🏛️", color: "yellow" },
    { name: "General Knowledge", icon: "🧠", color: "purple" },
    { name: "Animals", icon: "🐼", color: "green" }
];

const quizData = {
    "Movies": [
        { level:"Easy", q:"Which movie features Elsa?", a:["Moana","Frozen","Tangled","Shrek"], correct:1 },
        { level:"Easy", q:"Who is known as the Dark Knight?", a:["Superman","Iron Man","Batman","Thor"], correct:2 },
        { level:"Medium", q:"What is the name of Harry Potter's school?", a:["Nevermore","Hogwarts","Oxford","Narnia"], correct:1 },
        { level:"Medium", q:"Which movie features Woody and Buzz?", a:["Cars","Toy Story","Coco","Up"], correct:1 },
        { level:"Hard", q:"Who directed the movie Jaws?", a:["James Cameron","Steven Spielberg","Christopher Nolan","Tim Burton"], correct:1 },
        { level:"Hard", q:"Which film won the first Academy Award for Best Picture?", a:["Wings","The Jazz Singer","Metropolis","Sunrise"], correct:0 }
    ],

    "Music": [
        { level:"Easy", q:"How many strings does a standard guitar have?", a:["4","5","6","8"], correct:2 },
        { level:"Easy", q:"Which instrument has black and white keys?", a:["Drum","Piano","Flute","Violin"], correct:1 },
        { level:"Medium", q:"Who is known as the King of Pop?", a:["Elvis Presley","Michael Jackson","Drake","Bruno Mars"], correct:1 },
        { level:"Medium", q:"Which music genre originated in Jamaica?", a:["Reggae","Opera","Country","Blues"], correct:0 },
        { level:"Hard", q:"How many semitones are in an octave?", a:["8","10","12","14"], correct:2 },
        { level:"Hard", q:"Which composer wrote The Four Seasons?", a:["Mozart","Vivaldi","Beethoven","Bach"], correct:1 }
    ],

    "Geography": [
        { level:"Easy", q:"What is the largest continent?", a:["Africa","Europe","Asia","Australia"], correct:2 },
        { level:"Easy", q:"What is the capital of France?", a:["Rome","Paris","Berlin","Madrid"], correct:1 },
        { level:"Medium", q:"Which ocean is the largest?", a:["Atlantic","Indian","Arctic","Pacific"], correct:3 },
        { level:"Medium", q:"What is the capital of Nigeria?", a:["Lagos","Kano","Abuja","Port Harcourt"], correct:2 },
        { level:"Hard", q:"Which country has the most natural lakes?", a:["Canada","Brazil","China","India"], correct:0 },
        { level:"Hard", q:"Which is the world's largest island, excluding continents?", a:["Madagascar","Greenland","Borneo","New Guinea"], correct:1 }
    ],

    "Science": [
        { level:"Easy", q:"Which planet is known as the Red Planet?", a:["Venus","Mars","Jupiter","Mercury"], correct:1 },
        { level:"Easy", q:"What is H2O commonly known as?", a:["Salt","Water","Oxygen","Sugar"], correct:1 },
        { level:"Medium", q:"How many legs does a spider have?", a:["6","8","10","4"], correct:1 },
        { level:"Medium", q:"Which part of a plant absorbs water?", a:["Flower","Leaf","Root","Fruit"], correct:2 },
        { level:"Hard", q:"What is the chemical symbol for gold?", a:["Ag","Go","Au","Gd"], correct:2 },
        { level:"Hard", q:"Which particle has a negative electric charge?", a:["Proton","Neutron","Electron","Photon"], correct:2 }
    ],

    "Sports": [
        { level:"Easy", q:"How many players are on a football team on the pitch?", a:["9","10","11","12"], correct:2 },
        { level:"Easy", q:"Which sport uses a racket and shuttlecock?", a:["Tennis","Badminton","Golf","Boxing"], correct:1 },
        { level:"Medium", q:"How many rings are on the Olympic symbol?", a:["4","5","6","7"], correct:1 },
        { level:"Medium", q:"Which sport is played at Wimbledon?", a:["Tennis","Cricket","Rugby","Basketball"], correct:0 },
        { level:"Hard", q:"How long is a standard marathon?", a:["21.1 km","30 km","42.195 km","50 km"], correct:2 },
        { level:"Hard", q:"In which sport would you perform a slam dunk?", a:["Volleyball","Basketball","Tennis","Hockey"], correct:1 }
    ],

    "History": [
        { level:"Easy", q:"Which civilization built the pyramids of Giza?", a:["Romans","Egyptians","Greeks","Vikings"], correct:1 },
        { level:"Easy", q:"Who was the first person to walk on the Moon?", a:["Yuri Gagarin","Neil Armstrong","Buzz Aldrin","John Glenn"], correct:1 },
        { level:"Medium", q:"In which year did World War II end?", a:["1939","1942","1945","1950"], correct:2 },
        { level:"Medium", q:"Which ship famously sank in 1912?", a:["Mayflower","Titanic","Queen Mary","Britannic"], correct:1 },
        { level:"Hard", q:"Who was the first emperor of Rome?", a:["Julius Caesar","Augustus","Nero","Trajan"], correct:1 },
        { level:"Hard", q:"The ancient city of Carthage was located in which modern country?", a:["Egypt","Tunisia","Greece","Turkey"], correct:1 }
    ],

    "General Knowledge": [
        { level:"Easy", q:"How many days are in a leap year?", a:["364","365","366","367"], correct:2 },
        { level:"Easy", q:"How many colours are traditionally in a rainbow?", a:["5","6","7","8"], correct:2 },
        { level:"Medium", q:"Which language is primarily spoken in Brazil?", a:["Spanish","Portuguese","French","English"], correct:1 },
        { level:"Medium", q:"How many sides does a hexagon have?", a:["5","6","7","8"], correct:1 },
        { level:"Hard", q:"What is the smallest prime number?", a:["0","1","2","3"], correct:2 },
        { level:"Hard", q:"Which unit measures electrical resistance?", a:["Volt","Watt","Ohm","Ampere"], correct:2 }
    ],

    "Animals": [
        { level:"Easy", q:"What is the largest animal in the world?", a:["Elephant","Blue whale","Giraffe","Shark"], correct:1 },
        { level:"Easy", q:"What do pandas mainly eat?", a:["Meat","Bamboo","Fish","Grass"], correct:1 },
        { level:"Medium", q:"Which animal can change its colour?", a:["Chameleon","Tiger","Cow","Penguin"], correct:0 },
        { level:"Medium", q:"What is a baby frog called?", a:["Cub","Calf","Tadpole","Chick"], correct:2 },
        { level:"Hard", q:"What is the fastest bird in a dive?", a:["Eagle","Peregrine falcon","Ostrich","Albatross"], correct:1 },
        { level:"Hard", q:"What is a group of lions called?", a:["Pack","Herd","Pride","Colony"], correct:2 }
    ]
};

function getProfile() {
    return {
        name: localStorage.getItem(STORAGE.name) || "Quizzy Player",
        avatar: localStorage.getItem(STORAGE.avatar) || "🐻",
        completed: Number(localStorage.getItem(STORAGE.completed)) || 0
    };
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function updateCoins() {
    document.getElementById("coins").textContent = coins;
    localStorage.setItem(STORAGE.coins, coins);
}

function stopTimer() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

function playSound(type) {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        const frequency = type === "correct" ? 660 :
                          type === "wrong" ? 220 : 880;

        oscillator.frequency.value = frequency;
        oscillator.type = "sine";
        gain.gain.value = 0.08;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.13);
        oscillator.onended = () => audio.close();
    } catch (error) {
        // Sound is optional.
    }
}

function showToast(message) {
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2400);
}

function showHome() {
    stopTimer();

    const profile = getProfile();
    const today = new Date().toDateString();

    dailyRewardClaimed = localStorage.getItem(STORAGE.rewards) === today;

    content.innerHTML = `
        <section class="welcome">
            <div class="welcome-emoji">${profile.avatar} ✨</div>
            <h1>Hey, ${escapeHTML(profile.name)}!</h1>
            <p>Ready to challenge your brain today?</p>
        </section>

        <section class="daily">
            <h2>🌟 Daily Login Reward</h2>
            <p>${dailyRewardClaimed ? "You've collected today's reward!" : "Collect your free 25 coins today."}</p>
            <button data-action="daily-reward" ${dailyRewardClaimed ? "disabled" : ""}>
                ${dailyRewardClaimed ? "Reward Collected ✓" : "Collect 25 Coins 🪙"}
            </button>
        </section>

        <h2 class="section-title">🎮 Choose Your Difficulty</h2>

        <div class="settings-card">
            <label for="difficulty">Question difficulty</label>

            <select id="difficulty" class="difficulty-select">
                <option value="Easy" ${selectedDifficulty === "Easy" ? "selected" : ""}>Easy</option>
                <option value="Medium" ${selectedDifficulty === "Medium" ? "selected" : ""}>Medium</option>
                <option value="Hard" ${selectedDifficulty === "Hard" ? "selected" : ""}>Hard</option>
            </select>

            <p style="margin-top:10px;color:#887b92;font-size:13px">
                Easy: 15 seconds · Medium: 12 seconds · Hard: 10 seconds
            </p>
        </div>

        <h2 class="section-title">🌈 Explore Categories</h2>

        <div class="category-grid">
            ${categories.map(category => `
                <button class="category ${category.color}" data-category="${category.name}">
                    <span>${category.icon}</span>
                    ${category.name}
                </button>
            `).join("")}
        </div>

        <h2 class="section-title">📊 Your Progress</h2>

        <div class="settings-card">
            <p>🎮 Quizzes completed: <strong>${profile.completed}</strong></p>
            <p style="margin-top:8px">🪙 Coins collected: <strong>${coins}</strong></p>
            <p style="margin-top:8px">🔥 Best answer streak: <strong>${bestStreak}</strong></p>
            <button class="secondary-button" data-action="achievements">View Achievements</button>
        </div>
    `;

    updateCoins();
}

function claimDailyReward() {
    const today = new Date().toDateString();

    if (localStorage.getItem(STORAGE.rewards) === today) {
        showToast("You've already collected today's reward!");
        return;
    }

    coins += 25;
    localStorage.setItem(STORAGE.rewards, today);

    updateCoins();
    playSound("correct");
    showToast("🎉 25 coins collected!");

    showHome();
}

function startQuiz(category, daily = false) {
    stopTimer();

    selectedCategory = category;
    quizIsDaily = daily;
    score = 0;
    currentQuestion = 0;
    currentStreak = 0;
    answered = false;

    questions = quizData[category].filter(
        question => question.level === selectedDifficulty
    );

    questions = [...questions].sort(() => Math.random() - 0.5);

    if (daily) {
        questions = questions.slice(0, 2);
    }

    displayQuestion();
}

function displayQuestion() {
    stopTimer();

    if (currentQuestion >= questions.length) {
        showResults();
        return;
    }

    answered = false;

    timeLeft = selectedDifficulty === "Easy" ? 15 :
               selectedDifficulty === "Medium" ? 12 : 10;

    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    content.innerHTML = `
        <div class="quiz-card">

            <button class="secondary-button" data-action="home">← Home</button>

            <h2 class="section-title">${escapeHTML(selectedCategory)}</h2>

            <div class="quiz-meta">
                <span>Question ${currentQuestion + 1}/${questions.length}</span>
                <span>${selectedDifficulty}</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill" style="width:${progress}%"></div>
            </div>

            <div class="timer" id="timer">⏱️ ${timeLeft}s</div>

            <div class="question">${escapeHTML(question.q)}</div>

            ${question.a.map((answer, index) => `
                <button class="answer" data-action="answer" data-answer="${index}">
                    ${escapeHTML(answer)}
                </button>
            `).join("")}

            <div id="feedback"></div>

            <button class="next-button" id="next-button" data-action="next" disabled>
                ${currentQuestion === questions.length - 1 ? "See Results" : "Next Question →"}
            </button>

        </div>
    `;

    startTimer();
}

function startTimer() {
    stopTimer();

    timer = setInterval(() => {
        if (answered) {
            stopTimer();
            return;
        }

        timeLeft--;

        const timerDisplay = document.getElementById("timer");

        if (timerDisplay) {
            timerDisplay.textContent = `⏱️ ${timeLeft}s`;

            if (timeLeft <= 5) {
                timerDisplay.classList.add("danger");
            }
        }

        if (timeLeft <= 0) {
            checkAnswer(-1);
        }
    }, 1000);
}

function checkAnswer(index) {
    if (answered) return;

    answered = true;
    stopTimer();

    const question = questions[currentQuestion];
    const buttons = document.querySelectorAll(".answer");
    const feedback = document.getElementById("feedback");

    if (index === question.correct) {
        score++;
        currentStreak++;

        const correctTotal = Number(localStorage.getItem(STORAGE.correct)) || 0;
        localStorage.setItem(STORAGE.correct, correctTotal + 1);

        if (currentStreak > bestStreak) {
            bestStreak = currentStreak;
            localStorage.setItem(STORAGE.streak, bestStreak);
        }

        if (currentStreak >= 3) {
            feedback.innerHTML = `<div class="feedback">🔥 ${currentStreak} correct answers in a row! Streak bonus!</div>`;
        } else {
            feedback.innerHTML = `<div class="feedback">🎉 Correct! Great job!</div>`;
        }

        playSound("correct");

    } else {
        currentStreak = 0;

        feedback.innerHTML = index === -1
            ? `<div class="feedback">⏰ Time's up! Correct answer: ${escapeHTML(question.a[question.correct])}</div>`
            : `<div class="feedback">❌ Not quite! Correct answer: ${escapeHTML(question.a[question.correct])}</div>`;

        playSound("wrong");
    }

    buttons.forEach((button, i) => {
        button.disabled = true;

        if (i === question.correct) {
            button.classList.add("correct");
        } else if (i === index) {
            button.classList.add("wrong");
        }
    });

    document.getElementById("next-button").disabled = false;
}

function nextQuestion() {
    if (!answered) return;

    currentQuestion++;

    if (currentQuestion < questions.length) {
        displayQuestion();
    } else {
        showResults();
    }
}

function saveLeaderboardEntry() {
    let rankings = JSON.parse(localStorage.getItem(STORAGE.rankings) || "[]");
    const profile = getProfile();

    rankings.push({
        name: profile.name,
        avatar: profile.avatar,
        score: score,
        total: questions.length,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        date: new Date().toLocaleDateString()
    });

    rankings.sort((a, b) => {
        const percentageA = a.score / a.total;
        const percentageB = b.score / b.total;

        if (percentageB !== percentageA) {
            return percentageB - percentageA;
        }

        return b.score - a.score;
    });

    localStorage.setItem(STORAGE.rankings, JSON.stringify(rankings.slice(0, 100)));
}

function showResults() {
    stopTimer();

    const percentage = Math.round((score / questions.length) * 100);
    const bonus = currentStreak >= 3 ? currentStreak * 5 : 0;
    const earned = score * 10 + bonus;

    coins += earned;
    updateCoins();

    let completed = Number(localStorage.getItem(STORAGE.completed)) || 0;
    completed++;
    localStorage.setItem(STORAGE.completed, completed);

    const best = Number(localStorage.getItem(STORAGE.best)) || 0;

    if (score > best) {
        localStorage.setItem(STORAGE.best, score);
    }

    // Save the best percentage so Perfect Game works correctly.
    const bestPercentage = Number(localStorage.getItem("quizzyBestPercentage")) || 0;

    if (percentage > bestPercentage) {
        localStorage.setItem("quizzyBestPercentage", percentage);
    }

    saveLeaderboardEntry();
    checkAchievements();

    let message = "Keep practising! Every game makes you better! 💪";
    let emoji = "🌱";

    if (percentage === 100) {
        message = "Perfect score! You're a Quizzy superstar!";
        emoji = "🏆";
    } else if (percentage >= 60) {
        message = "Amazing work! Keep it up!";
        emoji = "🌟";
    }

    content.innerHTML = `
        <div class="result">

            <div class="result-emoji">${emoji}</div>

            <h1>Quiz Completed!</h1>

            <p>${escapeHTML(selectedCategory)} · ${selectedDifficulty}</p>

            <div class="result-score">${score}/${questions.length}</div>

            <h2>${percentage}%</h2>

            <p>${message}</p>

            <div class="result-stat">
                🪙 Coins earned: <strong>${earned}</strong>
            </div>

            <div class="result-stat">
                🔥 Best streak this game: <strong>${bestStreak}</strong>
            </div>

            <div class="button-row">
                <button class="primary-button" data-action="home">Home</button>
                <button class="primary-button" data-action="leaderboard">Leaderboard</button>
                <button class="secondary-button" data-action="replay">Play Again</button>
            </div>

        </div>
    `;

    playSound("correct");
}

function showLeaderboard() {
    stopTimer();

    const rankings = JSON.parse(localStorage.getItem(STORAGE.rankings) || "[]");

    const topThree = rankings.slice(0, 3);

    const podium = topThree.length
        ? `<div class="podium">
            ${topThree.map((player, index) => `
                <div class="podium-person ${index === 0 ? "first" : index === 1 ? "second" : "third"}">
                    <div class="podium-avatar">${escapeHTML(player.avatar)}</div>
                    <strong>${index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}</strong>
                    <div>${escapeHTML(player.name)}</div>
                     <small>${player.score}/${player.total}</small>
                </div>
            `).join("")}
        </div>`
        : "";

    content.innerHTML = `
        <h1 class="section-title">🏆 Leaderboard</h1>

        <p>Top Quizzy players on this device</p>

        ${podium}

        <div class="leaderboard-card">
            ${
                rankings.length === 0
                ? `<div class="empty-message">No scores yet! Complete a quiz to appear here. 🌟</div>`
                : rankings.map((player, index) => `
                    <div class="rank-row">
                        <div class="rank-number">#${index + 1}</div>
                        <div class="rank-avatar">${escapeHTML(player.avatar)}</div>

                        <div class="rank-details">
                            <strong>${escapeHTML(player.name)}</strong>
                            <small>${escapeHTML(player.category)} · ${escapeHTML(player.difficulty || "Easy")}</small>
                        </div>

                        <div class="rank-score">${player.score}/${player.total}</div>
                    </div>
                `).join("")
            }
        </div>

        <button class="primary-button" data-action="home">Back Home</button>
    `;
}

function showProfile() {
    stopTimer();

    const profile = getProfile();
    selectedAvatar = profile.avatar;

    content.innerHTML = `
        <h1 class="section-title">👤 My Profile</h1>

        <div class="profile-card">

            <div style="font-size:55px;text-align:center">${profile.avatar}</div>

            <h2 style="text-align:center">${escapeHTML(profile.name)}</h2>

            <label for="player-name">Your name</label>

            <input
                class="profile-input"
                id="player-name"
                maxlength="20"
                value="${escapeHTML(profile.name)}"
                placeholder="Enter your name"
            >

            <h3 style="margin-top:18px">Choose your avatar</h3>

            <div class="avatar-options">
                ${["🐻","🐼","🐱","🐰","🦊","🐸","🦄","🐶","🐨","🐯"].map(avatar => `
                    <button
                        class="avatar-choice ${avatar === selectedAvatar ? "selected" : ""}"
                        data-action="avatar"
                        data-avatar="${avatar}"
                    >
                        ${avatar}
                    </button>
                `).join("")}
            </div>

            <button class="primary-button" data-action="save-profile">Save Profile</button>

        </div>

        <div class="profile-card">
            <h3>📊 Your Statistics</h3>
            <p style="margin-top:10px">🪙 Coins: <strong>${coins}</strong></p>
            <p style="margin-top:8px">🎮 Quizzes completed: <strong>${profile.completed}</strong></p>
            <p style="margin-top:8px">⭐ Player level: <strong>${Math.floor(coins / 100) + 1}</strong></p>
            <p style="margin-top:8px">🔥 Best streak: <strong>${bestStreak}</strong></p>
        </div>

        <button class="primary-button" data-action="home">Back Home</button>
    `;
}

function saveProfile() {
    const input = document.getElementById("player-name");
    const name = input.value.trim();

    if (!name) {
        showToast("Please enter your name.");
        return;
    }

    localStorage.setItem(STORAGE.name, name);
    localStorage.setItem(STORAGE.avatar, selectedAvatar);

    showToast("Profile saved! 🎉");
    showProfile();
}

const achievements = [
    {
        id: "first",
        icon: "🌟",
        name: "First Steps",
        description: "Complete your first quiz.",
        test: () => Number(localStorage.getItem(STORAGE.completed)) >= 1
    },
    {
        id: "five",
        icon: "🎮",
        name: "Quiz Explorer",
        description: "Complete five quizzes.",
        test: () => Number(localStorage.getItem(STORAGE.completed)) >= 5
    },
    {
        id: "ten",
        icon: "🏅",
        name: "Quiz Champion",
        description: "Complete ten quizzes.",
        test: () => Number(localStorage.getItem(STORAGE.completed)) >= 10
    },
    {
        id: "perfect",
        icon: "💯",
        name: "Perfect Game",
        description: "Get every question correct in a quiz.",
        test: () => Number(localStorage.getItem("quizzyBestPercentage")) === 100
    },
    {
        id: "coins",
        icon: "🪙",
        name: "Coin Collector",
        description: "Collect 100 coins.",
        test: () => coins >= 100
    },
    {
        id: "streak",
        icon: "🔥",
        name: "On Fire",
        description: "Get five correct answers in a row.",
        test: () => bestStreak >= 5
    }
];

function checkAchievements() {
    let unlocked = JSON.parse(localStorage.getItem(STORAGE.achievements) || "[]");

    achievements.forEach(item => {
        if (item.test() && !unlocked.includes(item.id)) {
            unlocked.push(item.id);
            showToast(`${item.icon} Achievement unlocked: ${item.name}!`);
        }
    });

    localStorage.setItem(STORAGE.achievements, JSON.stringify(unlocked));
}

function showAchievements() {
    stopTimer();

    const unlocked = JSON.parse(localStorage.getItem(STORAGE.achievements) || "[]");

    content.innerHTML = `
        <h1 class="section-title">🎖️ Achievements</h1>

        <p>Complete challenges to unlock rewards.</p>

        ${achievements.map(item => {
            const isUnlocked = unlocked.includes(item.id);

            return `
                <div class="achievement-card ${isUnlocked ? "" : "locked"}">

                    <div class="achievement-icon">
                        ${isUnlocked ? item.icon : "🔒"}
                    </div>

                    <div>
                        <strong>${item.name}</strong>
                        <p>${item.description}</p>
                        <small>${isUnlocked ? "Unlocked ✓" : "Not unlocked yet"}</small>
                    </div>

                </div>
            `;
        }).join("")}

        <button class="primary-button" data-action="home">Back Home</button>
    `;
}

// ONE CENTRAL BUTTON HANDLER

document.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;

    if (action === "answer") {
        checkAnswer(Number(button.dataset.answer));
    }

    else if (action === "next") {
        nextQuestion();
    }

    else if (action === "home") {
        showHome();
    }

    else if (action === "daily-reward") {
        claimDailyReward();
    }

    else if (action === "leaderboard") {
        showLeaderboard();
    }

    else if (action === "profile") {
        showProfile();
    }

    else if (action === "achievements") {
        showAchievements();
    }

    else if (action === "save-profile") {
        saveProfile();
    }

    else if (action === "avatar") {
        selectedAvatar = button.dataset.avatar;

        document.querySelectorAll(".avatar-choice").forEach(choice => {
            choice.classList.toggle(
                "selected",
                choice.dataset.avatar === selectedAvatar
            );
        });
    }

    else if (action === "replay") {
        startQuiz(selectedCategory, quizIsDaily);
    }

    else if (button.dataset.category) {
        startQuiz(button.dataset.category);
    }
});

// DIFFICULTY SELECTION

document.addEventListener("change", function(event) {
    if (event.target.id === "difficulty") {
        selectedDifficulty = event.target.value;
    }
});

// START GAME

showHome();
