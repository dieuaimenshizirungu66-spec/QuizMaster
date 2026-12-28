
/* ==========================
   QUIZMASTER - JAVASCRIPT
========================== */

// APPLICATION DATA

let quizzes = JSON.parse(localStorage.getItem("quizMasterQuizzes")) || [];
let currentQuiz = null;
let currentPin = null;
let players = [];
let currentPlayer = "";
let currentQuestionIndex = 0;
let playerScore = 0;
let timerInterval = null;
let timeRemaining = 20;
let gameCount = Number(localStorage.getItem("quizMasterGames")) || 0;


// PAGE NAVIGATION

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ADMIN LOGIN

document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;

    if (username === "admin" && password === "quiz123") {
        showPage("dashboard");
        updateDashboard();
    } else {
        alert("Incorrect username or password!");
    }
});


function logout() {
    showPage("home");
}


// SAVE QUIZZES

function saveQuizzes() {
    localStorage.setItem("quizMasterQuizzes", JSON.stringify(quizzes));
}


// DASHBOARD

function updateDashboard() {
    document.getElementById("quizCount").textContent = quizzes.length;

    const totalQuestions = quizzes.reduce((total, quiz) => {
        return total + quiz.questions.length;
    }, 0);

    document.getElementById("questionCount").textContent = totalQuestions;
    document.getElementById("gameCount").textContent = gameCount;

    const quizList = document.getElementById("quizList");
    quizList.innerHTML = "";

    if (quizzes.length === 0) {
        quizList.innerHTML = `
            <div class="empty-state">
                <h3>No quizzes yet!</h3>
                <p>Create your first quiz to get started.</p>
            </div>
        `;
        return;
    }

    quizzes.forEach(quiz => {
        const card = document.createElement("div");
        card.className = "quiz-card";

        const title = document.createElement("h3");
        title.textContent = quiz.title;

        const description = document.createElement("p");
        description.textContent =
            `${quiz.questions.length} questions • ${quiz.time}s per question`;

        const hostButton = document.createElement("button");
        hostButton.className = "primary-btn";
        hostButton.textContent = "Host Game";
        hostButton.addEventListener("click", () => hostQuiz(quiz.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete Quiz";
        deleteButton.addEventListener("click", () => deleteQuiz(quiz.id));

        card.append(title, description, hostButton, deleteButton);
        quizList.appendChild(card);
    });
}


// CREATE QUESTIONS

let questionCounter = 0;

function addQuestion() {
    questionCounter++;

    const container = document.getElementById("questionContainer");

    const card = document.createElement("div");
    card.className = "question-card";

    card.innerHTML = `
        <div class="question-card-header">
            <h3>Question ${questionCounter}</h3>
            <button type="button" class="remove-question">
                Remove
            </button>
        </div>

        <label>Question</label>
        <input type="text" class="question-text"
            placeholder="Enter your question" required>

        <label>Answer options</label>

        <input type="text" class="option-input"
            placeholder="Option A" required>

        <input type="text" class="option-input"
            placeholder="Option B" required>

        <input type="text" class="option-input"
            placeholder="Option C" required>

        <input type="text" class="option-input"
            placeholder="Option D" required>

        <label>Correct Answer</label>
        <select class="correct-option">
            <option value="0">Option A</option>
            <option value="1">Option B</option>
            <option value="2">Option C</option>
            <option value="3">Option D</option>
        </select>
    `;

    card.querySelector(".remove-question").addEventListener("click", () => {
        card.remove();
        updateQuestionNumber();
    });

    container.appendChild(card);
    updateQuestionNumber();
}


function updateQuestionNumber() {
    const total = document.querySelectorAll(".question-card").length;
    document.getElementById("questionNumber").textContent =
        `${total} Questions`;
}


// SAVE NEW QUIZ

document.getElementById("quizForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("quizTitle").value.trim();
    const description = document.getElementById("quizDescription").value.trim();
    const time = Number(document.getElementById("questionTime").value);

    const questionCards = document.querySelectorAll(".question-card");

    if (!title) {
        alert("Please enter a quiz title.");
        return;
    }

    if (questionCards.length === 0) {
        alert("Please add at least one question.");
        return;
    }

    const questions = [];

    for (const card of questionCards) {
        const question = card.querySelector(".question-text").value.trim();

        const options = Array.from(
            card.querySelectorAll(".option-input")
        ).map(input => input.value.trim());

        const correctAnswer = Number(
            card.querySelector(".correct-option").value
        );

        if (!question || options.some(option => !option)) {
            alert("Please complete every question and all four options.");
            return;
        }

        questions.push({
            question,
            options,
            correctAnswer
        });
    }

    const newQuiz = {
        id: Date.now(),
        title,
        description,
        time,
        questions
    };

    quizzes.push(newQuiz);
    saveQuizzes();

    document.getElementById("quizForm").reset();
    document.getElementById("questionContainer").innerHTML = "";
    questionCounter = 0;
    updateQuestionNumber();

    alert("Your quiz has been saved successfully!");

    updateDashboard();
    showPage("dashboard");
});


// DELETE QUIZ

function deleteQuiz(quizId) {
    if (!confirm("Are you sure you want to delete this quiz?")) {
        return;
    }

    quizzes = quizzes.filter(quiz => quiz.id !== quizId);

    saveQuizzes();
    updateDashboard();
}


// HOST QUIZ

function hostQuiz(quizId) {
    currentQuiz = quizzes.find(quiz => quiz.id === quizId);

    if (!currentQuiz) {
        alert("Quiz not found!");
        return;
    }

    currentPin = String(Math.floor(100000 + Math.random() * 900000));

    players = [];

    document.getElementById("hostQuizTitle").textContent = currentQuiz.title;
    document.getElementById("displayPin").textContent = currentPin;
    document.getElementById("hostPlayerCount").textContent = "0";
    document.getElementById("hostQuestionCount").textContent =
        currentQuiz.questions.length;

    document.getElementById("playerWaitingList").innerHTML =
        "<p>Waiting for players to join...</p>";

    document.getElementById("startGameBtn").disabled = false;

    showPage("host");
}


function copyPin() {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(currentPin)
            .then(() => alert("Game PIN copied!"))
            .catch(() => alert("Copy this PIN: " + currentPin));
    } else {
        alert("Your game PIN is: " + currentPin);
    }
}


// PLAYER JOIN

document.getElementById("joinForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const pin = document.getElementById("gamePin").value.trim();
    const nickname = document.getElementById("playerName").value.trim();

    if (!/^\d{6}$/.test(pin)) {
        alert("Please enter a valid 6-digit PIN.");
        return;
    }

    if (!currentQuiz || pin !== currentPin) {
        alert("Game not found! Check your PIN.");
        return;
    }

    if (players.some(player => player.name.toLowerCase() === nickname.toLowerCase())) {
        alert("This nickname is already in use.");
        return;
    }

    currentPlayer = nickname;

    players.push({
        name: nickname,
        score: 0
    });

    updateHostPlayers();

    document.getElementById("waitingMessage").textContent =
        `Welcome ${nickname}! Waiting for the host to start.`;

    showPage("waiting");

    this.reset();
});


function updateHostPlayers() {
    document.getElementById("hostPlayerCount").textContent = players.length;

    const list = document.getElementById("playerWaitingList");
    list.innerHTML = "";

    players.forEach(player => {
        const item = document.createElement("div");
        item.className = "waiting-player";
        item.textContent = "👤 " + player.name;
        list.appendChild(item);
    });
}


// START GAME

function startGame() {
    if (!currentQuiz) return;

    if (players.length === 0) {
        alert("Wait for at least one player to join.");
        return;
    }

    clearInterval(timerInterval);

    gameCount++;
    localStorage.setItem("quizMasterGames", gameCount);

    currentQuestionIndex = 0;
    playerScore = 0;

    document.getElementById("startGameBtn").disabled = true;

    // In this local prototype, the host can start a solo demo.
    // Players on other devices will be synchronized after backend integration.

    currentPlayer = players[0].name;

    showPage("play");
    showQuestion();
}


// DISPLAY QUESTION

function showQuestion() {
    clearInterval(timerInterval);

    if (currentQuestionIndex >= currentQuiz.questions.length) {
        finishGame();
        return;
    }

    const question = currentQuiz.questions[currentQuestionIndex];

    document.getElementById("questionProgress").textContent =
        `Question ${currentQuestionIndex + 1} of ${currentQuiz.questions.length}`;

    document.getElementById("questionText").textContent = question.question;

    document.getElementById("progressBar").style.width =
        `${((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100}%`;

    document.getElementById("answerFeedback").textContent = "";

    const optionsContainer = document.getElementById("answerOptions");
    optionsContainer.innerHTML = "";

    question.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.className = "answer-btn";
        button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;

        button.addEventListener("click", () => selectAnswer(index));

        optionsContainer.appendChild(button);
    });

    timeRemaining = currentQuiz.time;
    document.getElementById("timerDisplay").textContent = `${timeRemaining}s`;

    timerInterval = setInterval(() => {
        timeRemaining--;

        document.getElementById("timerDisplay").textContent =
            `${timeRemaining}s`;

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            lockAnswers();
            document.getElementById("answerFeedback").textContent =
                "⏰ Time is up!";
            setTimeout(nextQuestion, 1200);
        }
    }, 1000);
}


// SELECT ANSWER

function selectAnswer(selectedIndex) {
    clearInterval(timerInterval);

    const question = currentQuiz.questions[currentQuestionIndex];

    const buttons = document.querySelectorAll(".answer-btn");

    buttons.forEach(button => {
        button.disabled = true;
    });

    if (selectedIndex === question.correctAnswer) {
        const points = 100 + timeRemaining * 10;
        playerScore += points;

        document.getElementById("answerFeedback").textContent =
            `🎉 Correct! +${points} points`;
    } else {
        document.getElementById("answerFeedback").textContent =
            "❌ Not quite! Better luck next time.";
    }

    setTimeout(nextQuestion, 1500);
}


function lockAnswers() {
    document.querySelectorAll(".answer-btn").forEach(button => {
        button.disabled = true;
    });
}


// NEXT QUESTION

function nextQuestion() {
    currentQuestionIndex++;
    showQuestion();
}


// FINISH GAME

function finishGame() {
    clearInterval(timerInterval);

    document.getElementById("finalScore").textContent =
        `Your Score: ${playerScore}`;

    document.getElementById("finalMessage").textContent =
        `Well done, ${currentPlayer}! Thanks for playing QuizMaster.`;

    showPage("results");

    currentQuiz = null;
    currentPin = null;
    players = [];
}


// INITIALIZE

updateDashboard();


// CREATE FIRST QUESTION WHEN OPENING THE EDITOR

const originalCreateButton = document.querySelector(
    '.dashboard-actions .primary-btn'
);

originalCreateButton.addEventListener("click", () => {
    document.getElementById("quizForm").reset();
    document.getElementById("questionContainer").innerHTML = "";
    questionCounter = 0;
    updateQuestionNumber();
    addQuestion();
});
