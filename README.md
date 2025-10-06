# 🧑‍🤝‍🧑 Mini Social App

A simple social media web app built with **Express.js**, **SQLite (Sequelize)**, and **vanilla HTML/CSS/JS**.

### Features

* User signup & login (JWT auth)
* Profiles & follow system
* Posts, comments & likes

---

## 🚀 Setup

1. Clone the repo:

   ```bash
   git clone https://github.com/your-username/mini-social.git
   cd mini-social
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment:

   ```bash
   cp .env.example .env
   ```

   Then edit `.env`:

   ```
   PORT=3000
   JWT_SECRET=your_secret_key
   ```

4. Start the server:

   ```bash
   npm start
   ```

Visit 👉 `http://localhost:3000`

---

## 📂 Project Structure

```
models/       # Database models
routes/       # API routes
public/       # Frontend (HTML, CSS, JS)
```

---

## 📜 License

MIT
