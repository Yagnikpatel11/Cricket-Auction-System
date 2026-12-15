# Cricket Auction (MERN)

A free auction manager for local cricket tournaments. One admin runs the whole auction from a single screen (works great on a projector).

## Features
- Admin login (JWT)
- Add players (role, base price, optional photo) and teams (purse, squad size, colour)
- Live auction room: random or chosen player, bid buttons per team, sold / unsold, undo bid, adjustable bid step
- Rules enforced by the server: purse limit, squad limit, no double-bid by the leading team
- Teams page with remaining purse, squads, release player (refunds money) and CSV export
- Re-auction unsold players, reset whole auction
- Fullscreen mode, dark/light theme, mobile friendly
- Retry unsold players any time (one by one from the Auction room / Players page, or all at once)
- Upload player photos and team logos from your computer (or paste a link)
- Base price is optional (empty = no base price, first bid = bid step)
- Role "None" for players who are not batsman / bowler / keeper / all-rounder
- Last-team rule: when only one team has free slots, the remaining players can be given to it at base price in one click
- CSV export with a separate block per team (players, total spent, purse left) plus the unsold list

## Tech
React 19, Express 5, MongoDB + Mongoose, JWT

## Run
1. Start MongoDB.
2. Backend:  `cd backend`  then  `npm install`  then  `npm start`
   (optional demo data: `npm run seed`)
3. Frontend (new terminal, project root):  `npm install`  then  `npm start`
4. Open http://localhost:3000 and log in with the admin details in `backend/.env`
   (default: admin / admin123, change them!)

## Structure
```
backend/  models/ routes/ middleware/ server.js seed.js
src/      comp/ (login, navbar, auctionroom, players, teams ...)  App.js  api.js
```
