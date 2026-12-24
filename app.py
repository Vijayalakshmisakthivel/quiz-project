```python
from flask import Flask, render_template, request, jsonify
from groq import Groq
from dotenv import load_dotenv
import os
import json

load_dotenv()

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate_quiz():

    data = request.json

    topic = data.get("topic", "").strip()
    difficulty = data.get("difficulty", "Easy").strip()

    if not topic:
        return jsonify({"error": "Please enter a topic"}), 400

    if difficulty not in ["Easy", "Medium", "Hard"]:
        return jsonify({"error": "Invalid difficulty level"}), 400

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        return jsonify({"error": "API key not found"}), 500

    try:
        client = Groq(api_key=api_key)

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": f"""
                    You are an AI Quiz Generator.

                    Generate exactly 10 multiple choice questions.

                    Difficulty level: {difficulty}

                    Return only valid JSON in this format:

                    {{
                        "questions": [
                            {{
                                "question": "Question text",
                                "options": [
                                    "Option A",
                                    "Option B",
                                    "Option C",
                                    "Option D"
                                ],
                                "answer": "Correct option",
                                "explanation": "Simple explanation"
                            }}
                        ]
                    }}

                    Rules:
                    1. Generate exactly 10 questions.
                    2. Give exactly 4 options for each question.
                    3. Only one option must be correct.
                    4. The answer must exactly match one option.
                    5. Give a simple explanation for every answer.
                    6. Questions must be related to the given topic.
                    7. Follow the selected difficulty level.
                    8. Do not add unnecessary text.
                    """
                },
                {
                    "role": "user",
                    "content": f"Create a {difficulty} level quiz about {topic}"
                }
            ]
        )

        quiz = json.loads(response.choices[0].message.content)

        return jsonify(quiz)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
```
