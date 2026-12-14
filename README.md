# chingchiehwang-arcade

SvelteKit frontend for the arcade: 2048, crossword, Battleship and The Mind. Uses [chingchiehwang-arcade-api](https://github.com/dock819/chingchiehwang-arcade-api) and [chingchiehwang-arcade-realtime](https://github.com/dock819/chingchiehwang-arcade-realtime).

## Run locally

Start the API and realtime service, create `.env` with `API_URL`, `REALTIME_URL` and `GITHUB_CLIENT_ID`, then:

```sh
npm install
npm run dev   # http://localhost:5173
```

## The Mind rules

2–4 players, lives = number of players, 3 levels (level *n* deals *n* cards from 1–100). Anyone plays their lowest card at any time. A card played while anyone holds a lower one costs a life and discards every lower card. No bonus lives or throwing stars.

## GitHub login

Separate OAuth apps for development (`http://localhost:5173/auth/github/callback`) and production (`https://chingchiehwang-arcade-p71m.onrender.com/auth/github/callback`).
