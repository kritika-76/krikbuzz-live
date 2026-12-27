# 🏏 Krikbuzz Live

### A Real-Time Cricket Match Centre with AI


Krikbuzz Live is a full-stack cricket platform built to make following a live match more interactive and engaging. It brings live scores, ball-by-ball updates, AI commentary, match predictions, leaderboards and fan conversations together in one place.

The goal is simple: fans should never miss a delivery, even if their internet connection drops, and should be able to understand what's happening in a match through reliable live data and AI-powered insights.

---

## 📌 1. About the Project

Krikbuzz Live is designed around a live demonstration cricket match that fans can follow and interact with in real time.

The application combines:

- A responsive web interface for cricket fans.
- REST APIs for authentication and match operations.
- WebSockets for instant match updates.
- An automated cricket ball simulator.
- Persistent storage for users, deliveries, predictions and chat.
- AI-powered commentary, match questions and chat moderation.

The demonstration match uses the fixed match ID `demo`. The simulator generates deliveries automatically every three seconds and stops when the innings reaches 120 legal deliveries or 10 wickets. An administrator can reset the demonstration match to restart the simulation.

## ✨ 2. Features and Requirements

### M1. Authentication and User Roles

- User registration and login.
- JWT-based authentication.
- Secure password hashing.
- Two roles: `fan` and `admin`.
- Server-side role-based authorization.
- Protected routes and operations.

### M2. Live Match Feed and Scoreboard

- Live cricket scoreboard.
- Ball-by-ball delivery updates.
- Persistent storage of every delivery.
- Increasing sequence number for every ball.
- Accurate runs and wickets.
- Correct over calculation using legal deliveries only.
- Live run-rate calculation.
- Automatic demonstration match simulation.

### M3. Real-Time Communication

- Native WebSocket communication.
- Match-specific connections.
- Live ball broadcasting to connected fans.
- Sequence-based event tracking.
- Automatic recovery after network disconnection.
- Missed deliveries replayed in the correct order before live updates resume.

### M4. Match Predictions and Leaderboard

Fans can predict the total runs scored in the upcoming over.

Available prediction buckets:

- `0-5`
- `6-10`
- `11+`

Scoring rules:

| Result | Points |
|---|---:|
| Correct prediction | 10 |
| Adjacent prediction | 3 |
| Incorrect prediction | 0 |

Additional rules:

- One prediction per fan per over.
- Predictions close when the over begins.
- Results are calculated after the over finishes.
- Leaderboard updates using accumulated points.

### M5. Fan Chat

- Match-specific fan conversations.
- Real-time message delivery.
- Maximum 5 messages per 10 seconds per fan.
- AI-based abuse moderation.
- Abusive messages rejected with HTTP 422.
- Only approved messages are stored and broadcast.

### M6. AI-Powered Features

**AI Ball Commentary**

- Generates one line of commentary for every ball.
- Uses structured ball data as its source.
- Runs asynchronously without delaying live updates.
- Handles AI service failures without interrupting the match.

**Ask the Match**

Fans can ask questions such as:

- Who is the top scorer?
- How many wickets have fallen?
- What is the current run rate?
- How many runs has a particular player scored?

Answers are grounded in stored match data. The assistant must refuse questions when the required information is unavailable rather than inventing statistics.

**AI Chat Moderation**

Checks fan messages and blocks abusive content before publication.

### M7. Product Quality

- Mobile-first responsive design.
- Loading indicators.
- Empty states.
- Error messages and recovery.
- Keyboard navigation.
- Screen-reader-friendly controls.
- Clear and consistent user experience.

### Additional Features

| Feature | Requirement | Status |
|---|---|---|
| Redis Pub/Sub | Multi-instance WebSocket scaling | Planned |
| AI innings summary | Three highlights when an innings ends | Planned |
| Push notifications | Wicket notifications | Planned |
| Offline PWA | Offline scorecard access | Planned |
| Voice assistant | Voice-based Ask the Match | Planned |

---

## 🛠️ 3. Technology Stack

The project uses a JavaScript-based full-stack architecture.

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Programming Language | JavaScript |
| Styling | CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Real-Time Communication | Native WebSockets (`ws`) |
| AI Integration | Google Gemini API |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | MongoDB Atlas |
| Version Control | Git, GitHub |

Technology choices may be adjusted during development when needed, while preserving the required API contracts and functionality.

## 📁 4. Project Structure

```text
krikbuzz-live/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── context/
│       ├── services/
│       └── styles/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── websocket/
│   ├── simulator/
│   └── utils/
│
├── README.md
├── ARCHITECTURE.md
├── .gitignore
└── server/
    └── .env.example
```

The structure above represents the planned organization of the application. It will be kept in sync with the actual repository.

## ⚙️ 5. Installation and Local Setup

### Prerequisites

Make sure the following are installed:

- Node.js 20 or later.
- npm.
- Git.
- MongoDB Atlas account or a running MongoDB instance.
- Google Gemini API key.

### Step 1: Clone the repository

```bash
git clone https://github.com/kritika-76/krikbuzz-live.git
cd krikbuzz-live
```

### Step 2: Install frontend dependencies

```bash
cd client
npm install
```

### Step 3: Install backend dependencies

Open a second terminal from the project root:

```bash
cd server
npm install
```

### Step 4: Configure environment variables

Create a `.env` file inside the `server` directory.

Use `server/.env.example` as the reference.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

Never commit actual API keys, passwords or production secrets.

### Step 5: Start the backend

From the backend terminal:

```bash
cd server
npm run dev
```

### Step 6: Start the frontend

From a separate frontend terminal:

```bash
cd client
npm run dev
```

Open the local development URL provided by Vite.

## 🔐 6. Environment Variables

| Variable | Purpose |
|---|---|
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `GEMINI_API_KEY` | Gemini API key |
| `CLIENT_URL` | Allowed frontend origin |

The example environment file contains placeholders only. Actual credentials must remain private.

## 📡 7. API Documentation

All required API paths and contracts follow the India AI Open Round 2 problem statement.

### 7.1 Health Check

**GET** `/api/health`

Expected response:

```json
{
  "status": "ok"
}
```

### 7.2 Authentication

**POST** `/api/auth/signup`

Request:

```json
{
  "email": "fan@example.com",
  "password": "password123",
  "name": "Cricket Fan"
}
```

Expected response structure:

```json
{
  "token": "jwt_token",
  "user": {}
}
```

**POST** `/api/auth/login`

Request:

```json
{
  "email": "fan@example.com",
  "password": "password123"
}
```

Expected response structure:

```json
{
  "token": "jwt_token",
  "user": {}
}
```

Protected requests must include:

```text
Authorization: Bearer <token>
```

### 7.3 Get Matches

**GET** `/api/matches`

Returns the available matches.

### 7.4 Get Ball History

**GET** `/api/matches/:id/balls?since=<seq>`

Returns all stored deliveries with sequence numbers greater than the supplied sequence.

Expected response:

```json
{
  "balls": []
}
```

### 7.5 WebSocket Connection

**WS** `/ws?matchId=<id>&since=<seq>`

Example:

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

Each ball message must include:

```json
{
  "type": "ball",
  "seq": 1
}
```

The actual event also contains the complete ball information.

**Reconnection behaviour:**

1. The client stores the last successfully received sequence number.
2. After reconnection, it sends that number through `since`.
3. The server retrieves all missing deliveries.
4. Missed deliveries are sent in ascending sequence order.
5. Live events continue after replay without gaps or duplicates.

### 7.6 Submit Predictions

**POST** `/api/matches/:id/predictions`

Request:

```json
{
  "innings": 1,
  "over": 5,
  "bucket": "6-10"
}
```

Allowed values:

- `0-5`
- `6-10`
- `11+`

The backend validates the prediction window, authenticated user and duplicate submissions.

### 7.7 Get Leaderboard

**GET** `/api/matches/:id/leaderboard`

Returns the match prediction leaderboard, including users and their accumulated points.

### 7.8 Send Chat Message

**POST** `/api/matches/:id/chat`

Request:

```json
{
  "text": "What a great shot!"
}
```

The backend checks authentication, rate limits and AI moderation.

Abusive messages must return:

```text
HTTP 422 Unprocessable Entity
```

### 7.9 Ask the Match

**POST** `/api/matches/:id/ask`

Request:

```json
{
  "question": "Who is the top scorer?"
}
```

Response:

```json
{
  "answer": "Answer based on verified match data."
}
```

The assistant must not invent statistics that cannot be verified from stored match information.

### 7.10 Admin Match Simulation

**POST** `/api/matches/:id/simulate`

This endpoint is restricted to authenticated administrators.

Fan accounts must not be allowed to trigger match simulation.

---

## 🏏 8. Demonstration Match Simulator

Krikbuzz Live includes an automatically running demonstration match.

| Property | Requirement |
|---|---|
| Match ID | `demo` |
| Delivery frequency | At least one ball every 3 seconds |
| Simulation | Continuous loop |
| Ball storage | Persistent |
| Sequence numbers | Strictly increasing |
| Live delivery | WebSocket broadcast |

The simulator is responsible for generating match events. The match engine processes each delivery, updates the scorecard, stores the ball and broadcasts the update.

Illegal deliveries must be handled correctly and must not incorrectly advance the legal-ball count.

## 🗄️ 9. Data Persistence

MongoDB stores the information required to support match operations.

Planned collections:

- `users` – account details, password hashes and roles.
- `matches` – match details and current state.
- `balls` – persistent ball-by-ball records and sequence numbers.
- `predictions` – user predictions and awarded points.
- `chats` – approved match messages.

Unique indexes and validation rules will be used where necessary to prevent duplicate predictions and sequence conflicts.

Detailed schemas and relationships are documented in `ARCHITECTURE.md`.

## 🧪 10. Test Accounts

Dedicated test accounts will be created for evaluator access.

| Role | Email | Password |
|---|---|---|
| Fan | To be configured | To be configured |
| Admin | To be configured | To be configured |

The final README will contain working credentials after both accounts have been created and tested.

The admin account must be configured securely and must never be assigned through public signup.

## 📊 11. Development and Implementation Status

| Requirement | Feature | Status |
|---|---|---|
| M1 | Authentication and Roles | Implemented |
| M2 | Live Feed and Scoreboard | Implemented |
| M3 | WebSocket and Reconnection | Implemented |
| M4 | Predictions and Leaderboard | Implemented |
| M5 | Fan Chat and Moderation | Implemented |
| M6 | AI Commentary and Ask the Match | Implemented with fallback handling |
| M7 | Responsive UI and Product Quality | Implemented |
| G1 | Redis Multi-instance Scaling | Planned |
| G2 | AI Innings Summary | Planned |
| Bonus | Wicket Push Notifications | Planned |
| Bonus | Offline PWA | Planned |
| Bonus | Voice Ask the Match | Planned |

Core modules have been implemented and tested. Production behavior should be verified independently.

## 🤖 12. AI Usage Log

AI tools are used as development assistants for:

- Understanding requirements.
- Discussing system architecture.
- Debugging and troubleshooting.
- Reviewing implementation approaches.
- Improving code quality and documentation.

The application will use the Gemini API for:

1. Ball-by-ball AI commentary.
2. Match-data-based question answering.
3. Fan chat moderation.

AI responses will be validated against available data and tested before being treated as reliable output.

Actual development AI tools, tasks and contributions will be recorded here as work progresses. The developer remains responsible for reviewing, understanding and testing every submitted line of code.

## 🧾 13. Testing and Quality Assurance

Testing will cover the requirements that matter most to the competition.

### Functional Testing

- Signup and login.
- Fan and admin authorization.
- Match retrieval.
- Ball history retrieval.
- Scoreboard calculation.
- Prediction submission and locking.
- Leaderboard scoring.
- Chat messaging and moderation.
- AI commentary and match Q&A.

### Real-Time Testing

- WebSocket connection.
- Increasing sequence numbers.
- Live ball broadcasting.
- Reconnection after network loss.
- Ordered replay of missed deliveries.
- Delivery to 50 simultaneous clients.
- Under-one-second delivery target.

### Security and Reliability Testing

- Protected API access.
- Admin-only simulation.
- Duplicate prediction prevention.
- Chat rate limiting.
- Invalid input handling.
- Database failure handling.
- AI service failure handling.

Test results and actual performance measurements will be recorded as testing is completed.

## 🌐 14. Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI Service | Google Gemini API |

**Live Application:** https://krikbuzz-live-theta-liart.vercel.app

**Backend API:** https://krikbuzz-live-api-8x7p.onrender.com

**Health Check:** https://krikbuzz-live-api-8x7p.onrender.com/api/health

The frontend communicates with the backend through REST APIs and WebSockets. Production environment variables are configured securely through the hosting platforms.
## 📐 15. Architecture Documentation

For a deeper explanation of the system, refer to:

[`ARCHITECTURE.md`](./ARCHITECTURE.md)

It covers:

- Overall system architecture.
- Architecture diagram.
- Database models and relationships.
- Ball processing workflow.
- WebSocket broadcasting and reconnection.
- Prediction processing.
- AI integration.
- Security considerations.
- Scalability and technical trade-offs.

## 👩‍💻 16. Developer

**Kritika Bendwar**

Full Stack Developer  
India AI Open – Round 2

GitHub Repository:

https://github.com/kritika-76/krikbuzz-live

---

