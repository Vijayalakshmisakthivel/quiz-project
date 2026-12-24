let quizData = [];

async function generateQuiz() {
    const subject = document.getElementById("subject").value;
    const topic = document.getElementById("topic").value.trim();
    const difficulty = document.getElementById("difficulty").value;
    const result = document.getElementById("result");

    if (subject === "") {
        alert("Please select a subject!");
        return;
    }

    if (topic === "") {
        alert("Please enter a topic!");
        return;
    }

    result.innerHTML = "<h2>✨ Generating your quiz...</h2>";

    try {
        const response = await fetch("/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                topic: subject + " - " + topic,
                difficulty: difficulty
            })
        });

        const data = await response.json();

        if (!response.ok) {
            result.textContent = data.error || "Something went wrong!";
            return;
        }

        quizData = data.questions;
        displayQuiz();

    } catch (error) {
        result.textContent = "Error generating quiz!";
    }
}


function displayQuiz() {
    const result = document.getElementById("result");

    result.innerHTML = `
        <h2 class="quiz-heading">
            ${document.getElementById("topic").value} Quiz
        </h2>
        <p>Difficulty: ${document.getElementById("difficulty").value}</p>
    `;

    quizData.forEach((q, index) => {

        const card = document.createElement("div");
        card.className = "question-card";

        card.innerHTML = `<h3>Question ${index + 1}: ${q.question}</h3>`;

        q.options.forEach((option) => {

            const button = document.createElement("button");

            button.className = "quiz-option";
            button.textContent = option;

            button.onclick = function () {

                card.querySelectorAll(".quiz-option").forEach(btn => {
                    btn.classList.remove("selected");
                });

                button.classList.add("selected");
                card.dataset.selected = option;
            };

            card.appendChild(button);
        });

        result.appendChild(card);
    });

    const submitButton = document.createElement("button");
    submitButton.textContent = "Submit Quiz";
    submitButton.onclick = checkAnswers;

    result.appendChild(submitButton);
}


function checkAnswers() {

    let score = 0;

    const cards = document.querySelectorAll(".question-card");

    cards.forEach((card, index) => {

        const selected = card.dataset.selected;
        const correct = quizData[index].answer;

        const feedback = document.createElement("div");
        feedback.className = "answer-box";

        if (selected === correct) {
            score++;
            feedback.innerHTML = "✅ Correct Answer!";
        } else {
            feedback.innerHTML = `
                ❌ Wrong Answer!<br>
                Correct Answer: ${correct}
            `;
        }

        feedback.innerHTML += `
            <br><br>
            <b>Explanation:</b> ${quizData[index].explanation}
        `;

        card.appendChild(feedback);
    });

    const result = document.getElementById("result");

    const marks = document.createElement("h2");
    marks.className = "quiz-heading";
    marks.textContent = `🎉 Your Score: ${score} / ${quizData.length}`;

    result.prepend(marks);

    document.querySelectorAll(".quiz-option").forEach(button => {
        button.disabled = true;
    });

    document.querySelectorAll("#result > button").forEach(button => {
        button.disabled = true;
    });
}
