# Personal Expense & Subscription Tracker (MERN)

A beginner-friendly MERN application based on the supplied 9-page project guide.

## Features
- Add, view, edit and delete expenses
- Filter expenses by category
- Automatically calculate the total of the displayed expenses
- MongoDB Atlas persistence
- Responsive React interface (amounts shown in INR)

## Requirements
- Node.js LTS and npm
- MongoDB Atlas account and a database user
- VS Code

## 1. Configure MongoDB
1. In MongoDB Atlas, open your cluster and choose **Connect → Drivers → Node.js**.
2. Create a database user if Atlas asks.
3. In **Network Access**, allow your current IP address.
4. Copy the connection URI. Replace `<password>` with your database user's password. If the password contains special characters, URL-encode them.
5. Open `backend/.env.example`, copy it to a new file named `.env` in the same `backend` folder, and set `MONGO_URI`.

Example:
`MONGO_URI=mongodb+srv://expenseuser:YOUR_PASSWORD@your-cluster.mongodb.net/expenses?retryWrites=true&w=majority`

Never share your real `.env` file or commit it to Git.

## 2. Run the backend
Open a terminal in VS Code at this project folder:

```bash
cd backend
npm install
```

Create `backend/.env` from `.env.example`, then:

```bash
npm run dev
```

Expected messages:
- `MongoDB connected`
- `API server running at http://localhost:5000`

Test in a browser: `http://localhost:5000/api/health`

## 3. Run the frontend
Open a **second** VS Code terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

## Project structure
```text
expense-tracker/
├── backend/
│   ├── models/Expense.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── App.css
```

## API routes
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/expenses` | List expenses |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

The API accepts `title`, `amount`, `category`, and `date`. Categories: Food, Bills, Entertainment, Other.

## Troubleshooting
- **MongoDB connection error:** check `MONGO_URI`, database username/password, and Atlas Network Access.
- **Authentication failed:** use the Atlas database user's credentials, not your Atlas website login.
- **Frontend cannot connect:** make sure backend terminal is running on port 5000.
- **Port already in use:** close the other process or change `PORT` in `.env` and update `API_URL` in `frontend/src/App.jsx`.
