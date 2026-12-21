# Waldo API

Express and PostgreSQL API for a Where’s Waldo game. It provides scene data and images, tracks game sessions and character guesses, and supports user accounts, stats, and a leaderboard. Prisma manages the database.

## Requirements

- Node.js (current LTS recommended)
- PostgreSQL

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` in the project root:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE?schema=public"
   JWT_SECRET="replace-with-a-long-random-secret"
   PORT=5000
   ```

   `DATABASE_URL` and `JWT_SECRET` are required. `PORT` is optional and defaults to `5000`. URL-encode special characters in database credentials and keep `.env` private.

3. Apply the Prisma schema and generate the client:

   ```bash
   npm run prisma:migrate
   npm run prisma:generate
   ```

   `prisma:migrate` runs `prisma migrate dev` and may create a development migration.

4. Seed the four included scenes and their character locations:

   ```bash
   npx prisma db seed
   ```

   The seed can be rerun; it updates the named scenes and listed target coordinates. Coordinates and hit radius are percentages of the image dimensions, measured from the top-left. The Beach/Wenda vertical coordinate is seeded as `40.4708` (the source value was interpreted as a missing decimal point).

5. Start the server:

   ```bash
   npm run dev
   ```

   Use `npm start` for a regular Node.js start.

## API

All routes are prefixed by the paths shown below. JSON request bodies use `Content-Type: application/json`. User sessions use an HTTP-only `token` cookie; browsers should send credentials on cross-origin requests. CORS currently allows `http://localhost:5173` and `http://localhost:5174`.

### Scenes and game sessions

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/games/home` | List scenes. |
| `GET` | `/api/games/scenes/:sceneId` | Get one scene with its character IDs and public character details. |
| `POST` | `/api/games/scenes/:sceneId/startGame` | Start a session for a scene. Works for guests and signed-in users. |
| `POST` | `/api/games/scenes/:sceneId/verify-guess` | Check a clicked position for a character in a session. |
| `GET` | `/api/games/gameSession/:gameSessionId/remainingTargets` | Return unfound target and character IDs for a session. |
| `POST` | `/api/games/claim` | Claim a completed guest session for the signed-in user. |

Scene IDs and game session IDs must be positive integers. A missing scene returns `404`. Scene details contain `id`, `name`, `imageUrl`, `width`, `height`, `description`, and `characters` (each with `characterId` and `character` details). Target coordinates are intentionally not included in scene detail responses.

Start a session with an empty JSON body. A guest response includes a one-time `claimToken`; retain it if the guest may later sign in and claim the completed session:

```json
{
  "gameSessionId": 12,
  "status": "IN_PROGRESS",
  "remainingCount": 4,
  "claimToken": "..."
}
```

Signed-in sessions return `claimToken: null`. To check a guess, send the character ID and clicked percentage coordinates:

```json
{
  "gameSessionId": 12,
  "character": { "characterId": 3 },
  "clickedPosition": { "x": 61.8, "y": 37.3 }
}
```

The API checks the distance to the target against that target’s radius. A successful response reports `found`, `remainingCount`, `remainingTargets`, and session `status`; when all targets are found it also includes `completedAt` and `score`. The score starts at 10,000 and drops by 10 for each elapsed second, to a minimum of 0. Incorrect guesses return `found: false` and leave the session unchanged.

Claim a completed guest session while signed in:

```json
{ "guestToken": "claim-token-from-startGame" }
```

### User and leaderboard routes

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/user/createUser` | Create an account and set the session cookie. |
| `POST` | `/api/user/loginUser` | Sign in and set the session cookie. |
| `GET` | `/api/user/stats` | Get the signed-in user’s completed-game count and high score; returns `data: null` for guests. |
| `GET` | `/api/user/ranked` | Get the top ten users by their best completed-game score. |

Create and login requests accept `{ "email": "...", "password": "..." }`. Registration uses the email as the username. Login and registration cookies expire after one day. The leaderboard is public; account stats are based on completed sessions linked to the signed-in account.

## Images

The included images under `src/public/images` are served from `/images`. Scene records use these paths in `imageUrl`, for example:

```text
http://localhost:5000/images/Wheres-Waldo-Beach-Super-High-Resolution-scaled-B27IRiag.jpg
```

## Data model

- `Scene` stores the image path, dimensions, and description.
- `Character` stores character details.
- `SceneCharacter` associates a character with a scene and stores the target coordinates and hit radius.
- `GameSession` stores a guest or user game, status, and score.
- `GameSessionCharacter` tracks which targets have been found in a session.
- `User` stores account credentials and profile data.

The server entry point is `src/index.js`; middleware and route mounting are in `src/app.js`. Prisma configuration is in `prisma.config.ts`, and the seed data is in `prisma/seed.js`.
