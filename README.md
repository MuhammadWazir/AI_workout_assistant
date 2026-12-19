# AI Workout Assistant

A workout coach that runs in your browser. Turn on your webcam, pick an exercise, and it counts your reps, spots mistakes in your form and tells you out loud how to fix them.

🥈 **2nd place among LAU's computer science capstone projects.** Built in a team of two.

![The home page of the app, which is called Aspirex](screenshot.jpg)

## What it does

- **Watches your form live.** It tracks your joints through the webcam, so you don't need any sensors or extra equipment.
- **Corrects you as you move.** You choose spoken feedback, on-screen text, or both.
- **Counts your reps.** A rep only counts when you complete the full movement.
- **Scores every session.** You get a score out of 100 and a breakdown of your mistakes. Sign in and it saves your history, by date and by exercise.
- **Answers your questions.** A chat coach looks at your workout history before it gives advice.

Your video stays on your device. Pose tracking and form checks run in the browser, and only the results are sent to the server.

## How it works

1. **MediaPipe Pose** finds your joints in each video frame.
2. **A form check** runs on those points. Some exercises use joint angles and distances. Others use a neural network trained with TensorFlow and running in the browser with TensorFlow.js.
3. **A mistake has to show up in two frames in a row** before you hear about it, so one bad frame doesn't set it off.
4. **The results go to a FastAPI server**, which stores them in PostgreSQL.
5. **The chat coach** sends a summary of your sessions and your recent messages to Llama 4 on Groq.

| Exercise | What it looks for | Method |
| --- | --- | --- |
| Bicep curls | Leaning back | Neural network * |
| Lunges | Knee going past the toes | Neural network * |
| Plank | Back too high or too low | Neural network * |
| Lateral raises | Bent arms, standing too upright | Joint angles |
| Cable lateral raises | Bent arms | Joint angles |
| Shoulder press | Arms too wide | Joint angles |
| Incline dumbbell press | Arms too wide | Joint angles |
| Bench press | Grip too narrow | Joint distance * |
| Cable crossover | Bent arms at the end of the movement | Joint angles |
| Overhead rope extensions | Elbows flaring out | Joint angles |

\* Built, but not working properly in the live app yet. See [What's next](#whats-next).

For bicep curls, we compared several models. The neural network reached 93% accuracy on the test set, against 81% for the best of the others. The notebooks are in [`models/`](models).

## Built with

**Frontend:** React, Vite, TensorFlow.js, MediaPipe  
**Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT sign-in  
**Models:** TensorFlow, Keras Tuner, scikit-learn

## Run it yourself

You need Python 3.12 or later, Node.js 20 or later, PostgreSQL, and a [Groq](https://console.groq.com) API key for the chat coach.

**1. Backend**

Create an empty PostgreSQL database, then add a file called `.env` in `Backend/app`:

```
DATABASE_URL=postgresql+asyncpg://USER:PASSWORD@localhost:5432/DATABASE
SECRET_KEY=a-long-random-string
GROQ_API_KEY=your-groq-key
```

Install the packages and start the server. It creates the tables for you.

```
cd Backend/app
pip install fastapi uvicorn "sqlalchemy[asyncio]" asyncpg python-dotenv "passlib[bcrypt]" "bcrypt<4.1" "python-jose[cryptography]" python-multipart "pydantic[email]" groq numpy
uvicorn main:app --port 8080
```

**2. Frontend**

In a second terminal:

```
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

## What's next

- Connect the bicep curl, lunge and plank networks to the live page properly.
- Fix the grip check for the bench press.
- Make the frontend run on Linux, where two style sheets don't load because of capital letters in their names.
