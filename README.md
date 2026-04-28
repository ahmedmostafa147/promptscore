# PromptScore 🚀

Score and optimize AI prompts for text, image, and video workflows.

## Project Structure

```
promptscore/
├── backend/     → NestJS API (port 4000)
└── frontend/    → Next.js App (port 3000)
```

---

## Setup (5 minutes)

### 1. Get your Gemini API Key
Go to → https://aistudio.google.com/app/apikey → Create API Key

---

### 2. Backend

```bash
cd backend
npm install

# Create your .env file
cp .env.example .env
# Then open .env and paste your GEMINI_API_KEY

npm run start:dev
```

Backend runs on → http://localhost:4000

---

### 3. Frontend

```bash
cd frontend
npm install

# Create env file
cp .env.local.example .env.local

npm run dev
```

Frontend runs on → http://localhost:3000

---

## How it works

```
User pastes prompt
      ↓
NestJS receives request
      ↓
Type-aware optimization (text / image / video)
      ↓
Step 1: Gemini scores original prompt (6 dimensions)
Step 2: Gemini rewrites the prompt
Step 3: Gemini scores the optimized prompt
      ↓
Frontend shows before/after comparison
```

---

## Deploy

### Backend → Railway
1. Push to GitHub
2. New project on railway.app
3. Add env variable: GEMINI_API_KEY
4. Set FRONTEND_URL to your Vercel URL

### Frontend → Vercel
1. Push to GitHub
2. Import on vercel.com
3. Add env variable: BACKEND_URL (your Railway URL)

---

## API

**POST** `/prompt/optimize`

```json
{ "prompt": "You are a helpful assistant...", "type": "text" }
```

Response:
```json
{
  "original": {
    "prompt": "...",
    "overall": 4.2,
    "scores": { "clarity": 5, "specificity": 3, ... },
    "issues": ["No constraints defined", ...],
    "strengths": ["Clear role defined", ...]
  },
  "optimized": {
    "prompt": "...",
    "overall": 8.7,
    "scores": { "clarity": 9, "specificity": 8, ... }
  }
}
```
