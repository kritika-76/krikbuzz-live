# Krikbuzz Live — System Architecture

## 1. Project Overview

Krikbuzz Live is a real-time cricket match centre that delivers live ball-by-ball updates, scorecards, fan predictions, live chat, and AI-powered match commentary.

The system is designed around a React frontend, a Node.js and Express backend, MongoDB for persistent storage, and WebSockets for real-time communication.

The architecture prioritizes:
- Accurate and persistent ball-by-ball data.
- Fast delivery of live match updates.
- Reliable reconnection and replay of missed deliveries.
- Secure fan and admin access.
- Non-blocking AI commentary and match-related answers.

## 2. High-Level Architecture

```mermaid
flowchart TD
    A[Fan / Admin] --> B[React + Vite Frontend]
    B -->|REST API| C[Node.js + Express Backend]
    B <-->|WebSocket| D[WebSocket Hub]

    C --> E[JWT Authentication]
    C --> F[Match and Prediction Services]
    C --> G[Chat Service]
    C --> H[AI Service]

    D --> I[Ball Event Handler]
    J[Ball Simulator] --> I

    I --> K[(MongoDB)]
    F --> K
    G --> K

    I --> D
    D --> B

    H --> L[Gemini API]
    H --> K
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| React + Vite | User interface, scorecard, predictions, chat and AI Q&A |
| Express API | Handles HTTP requests and business logic |
| JWT Authentication | Verifies user identity and permissions |
| WebSocket Hub | Broadcasts live ball events and handles reconnections |
| Ball Simulator | Generates demo match deliveries |
| MongoDB | Stores users, matches, balls, predictions and chat messages |
| AI Service | Generates commentary, answers questions and moderates chat |

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Real-time communication | Native WebSocket using `ws` |
| AI integration | Google Gemini API |
| Frontend deployment | Vercel |
| Backend deployment | Render |
| Database hosting | MongoDB Atlas |

## 4. Main System Flow

### 4.1 Live Ball Delivery Flow

1. The ball simulator generates a delivery for the demo match.
2. The backend validates and processes the delivery.
3. A unique, increasing sequence number is assigned.
4. The delivery is saved in MongoDB.
5. The match score is updated using the delivery data.
6. The backend broadcasts the ball event to connected WebSocket clients.
7. The AI service generates commentary asynchronously.
8. The frontend updates the scorecard and displays the commentary when available.

**Important:** The delivery must be stored before it is broadcast. This ensures that reconnecting users can retrieve the same event from persistent storage.

**Demo simulator behavior:** The automatic demo simulator generates deliveries every three seconds. It stops when the first innings reaches 120 legal deliveries or 10 wickets. An administrator can reset the demo match to restart the simulation.

### 4.2 WebSocket Reconnection Flow

Every ball event contains an increasing sequence number (`seq`).

When a fan connects, the frontend sends the match ID and the last sequence number it received.

Example:

```text
/ws?matchId=demo&since=120
```

The server then:

1. Identifies the match and the last received sequence.
2. Retrieves all stored balls with a sequence number greater than 120.
3. Sends the missed events in ascending sequence order.
4. Continues sending new live events.

This prevents users from missing deliveries during temporary network interruptions.

### 4.3 Prediction Flow

1. The frontend displays the available run buckets before an over begins.
2. The fan submits one prediction for that over.
3. The backend verifies the user's JWT and prediction eligibility.
4. The prediction is stored in MongoDB.
5. Once the over begins, further predictions for that over are rejected.
6. At the end of the over, the backend calculates prediction scores.
7. The leaderboard is updated and displayed.

Scoring rules:

| Result | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect prediction | 0 |

A fan can submit only one prediction per innings and over.

## 5. Database Design

MongoDB stores the application's persistent data.

### 5.1 Users Collection

Stores registered fan and admin accounts.

| Field | Description |
|---|---|
| `_id` | Unique user ID |
| `name` | User's display name |
| `email` | Unique email address |
| `passwordHash` | Hashed password |
| `role` | `fan` or `admin` |
| `createdAt` | Account creation date |

### 5.2 Matches Collection

Stores match information and current scoreboard data.

| Field | Description |
|---|---|
| `_id` | Match ID |
| `name` | Match name |
| `status` | Scheduled, live or completed |
| `currentInnings` | Current innings number |
| `totalRuns` | Current innings runs |
| `wickets` | Current wickets |
| `legalBalls` | Number of legal deliveries |
| `lastSeq` | Latest processed ball sequence |

### 5.3 Balls Collection

Stores every delivery separately.

| Field | Description |
|---|---|
| `_id` | Unique delivery ID |
| `matchId` | Related match |
| `innings` | Innings number |
| `seq` | Increasing sequence number |
| `over` | Over number |
| `ball` | Delivery number |
| `runs` | Runs scored from the delivery |
| `wicket` | Whether a wicket occurred |
| `extras` | Extra runs and type |
| `createdAt` | Delivery timestamp |

The combination of `matchId` and `seq` must be unique.

### 5.4 Predictions Collection

Stores fan predictions for each over.

| Field | Description |
|---|---|
| `_id` | Prediction ID |
| `userId` | Fan who submitted it |
| `matchId` | Related match |
| `innings` | Innings number |
| `over` | Over number |
| `bucket` | `0-5`, `6-10` or `11+` |
| `points` | Points awarded |
| `createdAt` | Submission timestamp |

A unique index on `userId`, `matchId`, `innings`, and `over` prevents duplicate predictions.

### 5.5 Chats Collection

Stores messages sent in a match chat.

| Field | Description |
|---|---|
| `_id` | Message ID |
| `matchId` | Related match |
| `userId` | Sender ID |
| `text` | Message content |
| `moderationStatus` | Moderation result |
| `createdAt` | Message timestamp |

## 6. API Architecture

The backend exposes REST endpoints for authentication, match information, predictions, chat, and AI interactions.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/matches` | Get available matches |
| GET | `/api/matches/:id/balls?since=<seq>` | Retrieve ball history |
| POST | `/api/matches/:id/predictions` | Submit a prediction |
| GET | `/api/matches/:id/leaderboard` | Get leaderboard |
| POST | `/api/matches/:id/chat` | Submit a chat message |
| POST | `/api/matches/:id/ask` | Ask the match AI |
| POST | `/api/matches/:id/simulate` | Start simulation (admin only) |

### Authentication

Protected API requests use a JWT bearer token.

```http
Authorization: Bearer <JWT_TOKEN>
```

The backend verifies the token and checks the user's role before allowing protected operations.

Admin permissions must be enforced on the server, not only by hiding frontend controls.

## 7. AI Integration
The application integrates the Gemini API for AI-powered features. Since it depends on an external service, availability and response times may vary. Fallback handling is used where supported so that AI service failures do not interrupt core match functionality.

### 7.1 Ball-by-Ball Commentary

- Generates a short commentary line for each delivery.
- Uses only the delivery information and relevant match context.
- Runs asynchronously so AI response time does not delay live score updates.
- Commentary is displayed when the generated response becomes available.

### 7.2 Ask the Match

Fans can ask questions such as:

- How many runs has the team scored?
- How many wickets have fallen?
- What is the current run rate?
- How many runs did the team score in the previous over?

The backend retrieves relevant stored match data and provides it as context to Gemini.

The AI must not invent scores, statistics, or match events. If the stored data cannot answer a question, it should clearly say that the information is unavailable.

### 7.3 Chat Moderation

Before a chat message is accepted:

1. The backend checks the user's request rate.
2. The moderation service checks the message.
3. Abusive messages are rejected with HTTP status `422`.
4. Accepted messages are stored and made available to match participants.

The chat endpoint must enforce the limit of five messages per user in ten seconds.

### 7.4 AI Availability and Fallback Handling

- Live scoring and ball persistence do not depend on Gemini responses.
- AI commentary and Ask the Match may use fallback handling when the Gemini API is unavailable or its quota is exhausted.
- Chat moderation includes fallback handling when AI moderation is unavailable.
- AI-generated responses are not guaranteed when the external service is unavailable.

## 8. Security and Reliability

The following practices guide the implementation:

- Passwords are hashed using bcrypt.
- JWT tokens are verified on protected endpoints.
- Fan and admin permissions are enforced by the backend.
- Environment variables are used for secrets and API keys.
- `.env` files are excluded from Git.
- Prediction uniqueness is enforced through database constraints.
- Ball events are persisted before broadcasting.
- Reconnection uses sequence numbers to recover missed events.
- Chat requests are rate-limited.
- AI processing is kept separate from the critical live scoring flow.

## 9. Scalability and Future Improvements

The initial implementation uses a single WebSocket server.

For multiple WebSocket instances, Redis Pub/Sub can be introduced so that ball events reach connected users across different backend instances.

Other planned improvements include:

- AI-generated innings summaries with three highlights.
- Push notifications for wickets.
- Offline scorecard support through PWA functionality.
- Voice-based Ask the Match.

These are enhancements and should not be considered implemented until tested.

## 10. Architecture Decisions and Trade-offs

| Decision | Reason | Trade-off |
|---|---|---|
| React + Vite | Fast development and reusable UI components | Requires a separate backend |
| Express | Simple REST API and middleware structure | Business logic needs clear organization |
| MongoDB | Flexible storage for match events and user data | Requires careful indexing and consistency handling |
| Native WebSocket | Supports low-latency live updates | Reconnection and event replay must be implemented |
| JWT | Stateless authentication | Token expiry and storage need careful handling |
| Gemini API | AI commentary and natural-language questions | External API latency and availability |
| Single WebSocket instance initially | Simpler deployment and debugging | Multi-instance broadcasting needs additional infrastructure |

## 11. Deployment Architecture

```mermaid
flowchart TD
    A[User Browser / Mobile] --> B[Vercel - React Frontend]
    B --> C[Render - Node.js Backend]
    B <-->|WebSocket| C
    C --> D[MongoDB Atlas]
    C --> E[Gemini API]
```

The frontend is deployed on Vercel, the backend on Render, and persistent data is stored in MongoDB Atlas.

Production environment variables must be configured through the hosting providers. API keys and secrets must never be committed to the public repository.

## 12. Implementation Status

The following table reflects the current implementation status. Core modules have been developed and tested during development. Production behavior should be verified separately.

| Module | Requirement | Status |
|---|---|---|
| M1 | Authentication and roles | Implemented |
| M2 | Live ball feed and scoreboard | Implemented |
| M3 | WebSocket broadcasting and replay | Implemented |
| M4 | Predictions and leaderboard | Implemented |
| M5 | Realtime chat and moderation | Implemented with fallback handling |
| M6 | AI commentary and Ask the Match | Implemented with fallback handling |
| M7 | Responsive UI and product quality | Implemented; final production verification recommended |
| G1 | Redis Pub/Sub | Planned |
| G2 | AI innings summary | Planned |
| Bonus | Push notifications, PWA and voice AI | Planned |

Redis-based multi-instance scaling and the listed bonus features remain future improvements.
**Backend:** Node.js + Express  
**Database:** MongoDB  
**AI:** Google Gemini API
