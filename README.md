# 💰 Spendo — Salary-Based Expense Manager

A full-stack smart expense tracking app that analyzes your spending **based on your salary** and gives real-time insights, alerts, and budget recommendations.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Styling | Custom CSS (dark theme) |
| HTTP | Axios |
| Toast | react-hot-toast |

---

## 📁 Project Structure

```
salary-expense-manager/
├── backend/
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, GetMe
│   │   ├── expenseController.js    # CRUD + Summary
│   │   ├── insightController.js    # Smart analysis engine
│   │   └── profileController.js   # Profile update
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT protect middleware
│   ├── models/
│   │   ├── User.js                 # User schema (with salary)
│   │   └── Expense.js              # Expense schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── expenseRoutes.js
│   │   ├── insightRoutes.js
│   │   └── profileRoutes.js
│   ├── server.js                   # Express entry point
│   ├── .env.example                # Sample environment file
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.js      # Global auth state
    │   ├── components/
    │   │   └── Layout.js           # Sidebar + navigation
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js        # Overview + charts
    │   │   ├── Expenses.js         # List, filter, edit, delete
    │   │   ├── AddExpense.js       # Add new expense
    │   │   ├── Insights.js         # Smart analysis
    │   │   └── Profile.js          # Edit profile + salary
    │   ├── utils/
    │   │   └── api.js              # Axios + all API calls
    │   ├── styles/
    │   │   └── index.css           # Global dark theme styles
    │   ├── App.js
    │   └── index.js
    └── package.json
```

---

## 📡 API Routes

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Profile
| Method | Route | Description |
|---|---|---|
| GET | `/api/profile` | Get profile |
| PUT | `/api/profile` | Update name/salary |
| PUT | `/api/profile/password` | Change password |

### Expenses
| Method | Route | Description |
|---|---|---|
| GET | `/api/expenses` | List expenses (with filters) |
| POST | `/api/expenses` | Add expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/summary` | Monthly summary + trends |

### Insights
| Method | Route | Description |
|---|---|---|
| GET | `/api/insights` | Smart salary-based insights |

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v16+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone / Download the Project

```bash
# If using git
git clone <your-repo-url>
cd salary-expense-manager
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create your .env file from the example
cp .env.example .env
```

Edit `.env`:
```env
MONGO_URI=mongodb://localhost:27017/salary_expense_manager
JWT_SECRET=your_super_secret_key_here_make_it_long
PORT=5000
JWT_EXPIRE=7d
```

> 💡 For MongoDB Atlas: Replace MONGO_URI with your connection string from atlas.mongodb.com

```bash
# Start the backend server
npm run dev      # Development (with nodemon)
# OR
npm start        # Production
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
# Start the frontend
npm start
```

Frontend runs at: `http://localhost:3000`

---

## ✨ Features

### 🔐 Authentication
- Secure JWT-based login/registration
- Password hashing with bcrypt
- Auto token attachment via Axios interceptors
- Auto-logout on token expiry

### 📊 Dashboard
- Monthly salary vs. expenses overview
- Real-time spending percentage
- Savings calculation
- Pie chart: category-wise expenses
- Bar chart: 6-month spending trend
- Budget alerts banner

### 💳 Expense Management
- Add with category, amount, date, description
- Filter by month, year, category
- Edit and delete with confirmation
- Pagination for large datasets

### 🔍 Smart Insights (Salary-Based)
- **Alert system**: 🚨 Overspending → ⚠️ Warning → ✅ Good
- **50-30-20 Rule**: Needs/Wants/Savings comparison
- Category-wise % of salary
- Next month expense prediction
- Personalized recommendations

### 👤 Profile
- Update name and salary
- Change password
- Currency selection

---

## 🎨 Design Features
- Dark navy theme with green accents
- Responsive (mobile sidebar with hamburger)
- Smooth loading skeletons
- Toast notifications
- Fade-in animations
- Category color coding

---

## 🔒 Security Notes
- JWT tokens stored in localStorage
- bcrypt password hashing (salt rounds: 12)
- Protected API routes via middleware
- Input validation using express-validator
- User isolation (can only access own data)

---

## 💡 Future Enhancements
- Export to PDF/CSV
- Email notifications
- Google OAuth login
- Recurring expense auto-tracking
- Budget goal setting per category
- Dark/Light theme toggle
