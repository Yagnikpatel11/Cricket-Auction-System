# Cricket Auction System

A MERN stack application designed to manage cricket auctions for local tournaments. It provides a simple dashboard where an administrator can manage teams, players, and live bidding.

## Features

- **Admin Login:** Single administrator authentication using JWT.
- **Player Management:** Add players with roles, base prices, and optional photos.
- **Team Management:** Create and manage teams with purse limits, squad sizes, and team colours.
- **Live Auction:** Select random or specific players and conduct live bidding.
- **Bidding Controls:** Place bids, adjust bid steps, undo bids, and mark players as sold or unsold.
- **Auction Rules:** Server-side validation for team budgets, squad limits, and bidding restrictions.
- **Team Dashboard:** View team squads, remaining purse, and release players with automatic refunds.
- **Unsold Players:** Re-auction unsold players individually or all at once.
- **Auction Management:** Reset the auction and manage auction progress.
- **CSV Export:** Export team-wise player details, total spending, remaining purse, and unsold players.
- **Player and Team Images:** Upload player photos and team logos from your computer or use image links.
- **Additional Features:** Dark/light theme, fullscreen mode, mobile-friendly layout, optional base prices, and support for players without a specific role.

## Tech Stack

**Frontend:** React 19, CSS

**Backend:** Node.js, Express 5

**Database:** MongoDB, Mongoose

**Authentication:** JSON Web Token (JWT)

## Project Structure

```text
Cricket-Auction-System/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── seed.js
│   └── package.json
│
├── public/
│
├── src/
│   ├── comp/
│   ├── App.js
│   ├── App.css
│   ├── api.js
│   └── index.js
│
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB

### 1. Clone the Repository

```bash
git clone https://github.com/Yagnikpatel11/Cricket-Auction-System.git
cd Cricket-Auction-System
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder using the provided `backend/.env.example` as a reference.

Configure your environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cricket_auction
JWT_SECRET=your_secure_secret_key
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password
CLIENT_URL=http://localhost:3000
```

Start the backend server:

```bash
npm start
```

### 3. Frontend Setup

Open a new terminal in the project root:

```bash
npm install
```

The frontend uses `http://localhost:5000/api` by default. If required, create a root `.env` file and configure:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm start
```

### 4. Open the Application

Visit:

```text
http://localhost:3000
```

Log in using the administrator credentials configured in `backend/.env`.

## Demo Data (Optional)

To insert sample teams and players, run:

```bash
cd backend
npm run seed
```

**Note:** Running the seed command deletes existing players, teams, and auction state before inserting demo data. Use it only when you are comfortable replacing the existing data.

## Author

**Yagnik Patel**

GitHub: [Yagnikpatel11](https://github.com/Yagnikpatel11)

Project: [Cricket Auction System](https://github.com/Yagnikpatel11/Cricket-Auction-System)