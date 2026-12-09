# Personal Expense Tracker

## 1. Project Overview
Personal Expense Tracker is a full-stack web application designed to help students and individuals record daily expenses, set monthly budgets, track category-wise spending, and monitor remaining balances in real time. It pairs a React.js single-page application with a Django REST Framework API and MySQL database.

---

## 2. Features
- **Authentication & Security:** User registration, login (username or email), JWT access/refresh token rotation with logout blacklisting, change password, and Forgot Password with Gmail SMTP 6-digit OTP verification.
- **Expense Management:** Create, edit, and delete expenses with confirmation modal, client-side and server-side validation, and category tagging (`Food`, `Travel`, `Shopping`, `Bills`, `Entertainment`, `Others`).
- **Search & Filtering:** Search expenses by title/description, filter by category, and filter by start/end date range.
- **Monthly Budget & Alerts:** Set/update monthly budgets per month and year, view remaining balance, and display overspending warnings when spending exceeds the budget.
- **Dashboard & Analytics:** Monthly summary cards (total spending, expense count, remaining budget, highest spending category) and interactive charts.
- **Profile & Preferences:** Update profile details/avatar and switch light/dark theme, currency formatting, and date formats.

---

## 3. Technologies Used
- **Frontend:** React 19, Vite 8, React Router 7, Axios, Recharts, Lucide React
- **Backend:** Python, Django 5.2, Django REST Framework, SimpleJWT, django-cors-headers, WhiteNoise, Gunicorn, python-decouple
- **Database:** MySQL (`mysqlclient`) — local MySQL & Aiven MySQL (SSL required)
- **Email Service:** Gmail SMTP (`smtp.gmail.com:587`, TLS)

---

## 4. Project Architecture
```text
D:\Expense_Tracker\
├── backend_expense\          # Django REST Framework backend
│   ├── amount\               # Models, serializers, views, URLs, utils, tests
│   ├── myproject\            # Project settings, root URLs, WSGI/ASGI
│   ├── manage.py
│   └── requirements.txt
└── college_budget\
    └── budget\               # React + Vite frontend
        ├── src\
        │   ├── components\   # Reusable UI, layouts, charts, modals
        │   ├── context\      # AuthContext, ExpenseContext, NotificationContext
        │   ├── network\      # Axios ApiClient, ApiServer, request builders
        │   ├── pages\        # Dashboard, Expenses, AddExpense, Budget, Auth pages
        │   ├── services\     # AuthService, ExpenseService, BudgetService
        │   ├── styles\       # Responsive CSS stylesheets
        │   └── utils\        # Validation, currency formatting, calculations
        └── package.json
```

---

## 5. Database Design
- **`auth_user` (Django User):** Stores `id`, `username`, `email`, hashed `password`, and `is_active`.
- **`amount_userprofile`:** One-to-one with `User`; stores `full_name`, `phone`, `avatar`, `updated_at`.
- **`amount_expense`:** Foreign key to `User`; stores `id`, `title`, `amount` (`Decimal(12,2)`), `category`, `date`, `description`, `created_at`.
- **`amount_monthlybudget`:** Foreign key to `User` with unique constraint on `(user, month, year)`; stores `amount` (`Decimal(12,2)`), `month`, `year`, `created_at`, `updated_at`.
- **`amount_passwordresetotp`:** Foreign key to `User`; stores hashed `otp_hash`, hashed `reset_token_hash`, `expires_at`, `reset_token_expires_at`, `is_verified`, `is_used`, `attempts`.

---

## 6. Installation and Setup Instructions

### Backend (`backend_expense`)
1. Navigate to `D:\Expense_Tracker\backend_expense`.
2. Activate the virtual environment (`env\Scripts\activate`) and install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure `.env` with database and Gmail SMTP credentials:
   ```env
   DB_NAME=budget_db
   DB_USER=root
   DB_PASSWORD=your_db_password
   DB_HOST=127.0.0.1
   DB_PORT=3306
   EMAIL_HOST_USER=crazyanil118@gmail.com
   EMAIL_HOST_PASSWORD=your_gmail_app_password
   ```
4. Apply migrations and start the server:
   ```bash
   python manage.py migrate
   python manage.py runserver
   ```

### Frontend (`college_budget/budget`)
1. Navigate to `D:\Expense_Tracker\college_budget\budget`.
2. Install packages:
   ```bash
   npm install
   ```
3. Set `VITE_API_BASE_URL` in `.env.local` (for local dev: `http://127.0.0.1:8000/api`) or `.env` (for production).
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## 7. API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check |
| `POST` | `/api/auth/signup/` | Register a new user |
| `POST` | `/api/auth/login/` | Authenticate and return JWT tokens |
| `POST` | `/api/auth/token/refresh/` | Refresh JWT access token |
| `POST` | `/api/auth/logout/` | Blacklist refresh token |
| `GET` / `PUT` | `/api/auth/profile/` | Retrieve or update user profile |
| `POST` / `PUT` | `/api/auth/change-password/` | Update authenticated user's password |
| `POST` | `/api/auth/forgot-password/` | Send 6-digit password reset OTP via Gmail |
| `POST` | `/api/auth/verify-otp/` | Verify 6-digit OTP and issue reset token |
| `POST` | `/api/auth/resend-otp/` | Resend OTP (60s cooldown enforced) |
| `POST` | `/api/auth/reset-password/` | Reset password using verified reset token |
| `GET` / `POST` | `/api/expenses/` | List (with search, category, date filters) or create expense |
| `GET` / `PUT` / `DELETE` | `/api/expenses/<id>/` | Retrieve, update, or delete expense |
| `GET` | `/api/expenses/summary/` | Monthly category totals and highest category |
| `GET` / `POST` / `PUT` | `/api/budget/` | Get, create, or update monthly budget |
| `GET` | `/api/budget/summary/` | Budget vs spending & overspending status |
| `GET` | `/api/dashboard/` | Combined monthly dashboard metrics |

---

## 8. Business Logic and Calculations
- **Total Spending:** Sum of `amount` for all expenses belonging to the user in the selected `(month, year)`.
- **Remaining Budget:** `monthly_budget - total_spending`. Becomes negative when `total_spending > monthly_budget`.
- **Overspending Warning:** `budget_exceeded = has_budget and total_spending > monthly_budget`, with `exceeded_amount = total_spending - monthly_budget`.
- **Highest Spending Category:** Category with the maximum aggregated `total` for that month.

Verified scenario progression (Initial Budget = ₹5,000):

| Scenario | Total Spent | Remaining Budget | Status |
| --- | --- | --- | --- |
| Initial (Food ₹1,450, Travel ₹800, Entertainment ₹350, Bills ₹700) | ₹3,300 | ₹1,700 | Within budget (Top: Food) |
| Lunch changed from ₹250 to ₹300 | ₹3,350 | ₹1,650 | Within budget |
| Movie (₹350) deleted | ₹3,000 | ₹2,000 | Within budget |
| Additional ₹3,000 expense added | ₹6,000 | -₹1,000 | Overspending warning: ₹1,000 |

---

## 9. Assumptions
- Each user has at most one monthly budget per `(month, year)` pair.
- Expense amounts must be strictly greater than `0` with up to 2 decimal places.
- All authenticated endpoints scope data strictly to `request.user` to prevent cross-user access.
- Password reset OTPs expire after 5 minutes, allow up to 5 verification attempts, and enforce a 60-second resend cooldown.

---

## 10. Independent Thinking Questions
1. **How would you handle a user entering the same expense twice?**  
   I would allow users to record similar expenses because two genuine transactions can have the same title and amount on the same day. I could show a non-blocking duplicate warning based on matching title, amount, category, and date, rather than rejecting the submission automatically.
2. **What happens when the budget is reduced below the amount already spent?**  
   The application retains all existing expenses without deleting or modifying them, recalculates `remaining_balance` as a negative value (`monthly_budget - total_spending`), sets `budget_exceeded = True`, and displays an overspending warning for the exceeded amount.
3. **Why should OTP verification and password reset authorization happen on the server instead of trusting a frontend flag?**  
   A client-side flag can be bypassed using browser DevTools or direct API calls. Storing a hashed OTP with expiration and attempt limits in MySQL, and issuing a short-lived hashed `reset_token` upon server verification, ensures no one can reset a password without passing backend verification.
4. **How do you handle a user searching and filtering across large expense histories?**  
   Filtering (`search`, `category`, `start_date`, `end_date`) is executed via Django ORM queries on the backend before returning results, keeping frontend rendering fast and consistent with persisted database state.
5. **What happens if the Gmail SMTP server is temporarily unavailable during a password reset request?**  
   The OTP creation and email dispatch are wrapped in `transaction.atomic()`. If `smtplib.SMTPException` or a network error occurs, the database transaction rolls back so no orphan OTP record is left behind, and the API returns `503 Service Unavailable` with a clear error message.

---

## 11. Testing Results
- **Django Automated Tests (`manage.py test amount`):** 7/7 tests passed (signup/login, user data isolation, validation rules, assignment calculation scenarios, profile update, change password, and forgot-password OTP flow).
- **Live API End-to-End Verification (`http://127.0.0.1:8000/api`):** All CRUD, validation, search/filter, and assignment calculation scenarios verified with exact expected totals (`₹3,300` → `₹3,350` → `₹3,000` → `₹6,000` / `-₹1,000`).
- **Frontend Checks:** `npm run lint` passed (`0` errors) and `npm run build` succeeded cleanly.
- **Note on Live Browser Testing:** Automated Chrome browser UI testing could not connect because Chrome remote debugging (`DevToolsActivePort`) was not enabled in the environment; see [TESTING.md](file:///D:/Expense_Tracker/TESTING.md) for full details.

---

## 12. Screenshots
*(Add screenshots of the Login, Dashboard, Expenses, Budget, and Forgot Password/OTP screens here.)*

---

## 13. Deployment Links
- **Backend (Render):** `https://budget-backend-1-kgvc.onrender.com`
- **Backend Repository:** `https://github.com/Anil192210702/budget_backend`
- **Frontend Repository:** `https://github.com/Anil192210702/budget_frontend`

---

## 14. AI Tools Usage
AI coding assistance was used to implement and verify the Change Password endpoint, Gmail SMTP 6-digit OTP Forgot Password workflow, Render deployment configuration (`WhiteNoise`, `CORS`, environment variables), automated test cases, and documentation (`README.md` and `TESTING.md`). All generated code was verified with Django tests, live API checks, `oxlint`, and `vite build`.

