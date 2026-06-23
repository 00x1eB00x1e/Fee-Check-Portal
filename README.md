# FeeCheck Portal

A mobile-first fee management demo for tuition centers. Parents check their child's pending fees by phone number; admins manage student records and log payments — no Excel back-and-forth required.

---

## How the demo works

All data is stored in the browser's `localStorage`. Eight sample students with different payment statuses are pre-loaded. Any changes you make (add students, record payments) persist until you clear browser storage.

**Demo admin credentials:** any username and password will work.

---

## Parent flow — Checking fees

1. Open the app (default landing page).
2. Enter the registered **parent phone number** (e.g. `03001234567`).
3. Tap **Check Fees**.
4. The app displays:
   - Student name, grade, and parent name
   - Monthly fee, amount paid, and pending balance
   - Last payment date
   - Payment status badge: **Paid**, **Partially Paid**, or **Pending**
5. A note reminds parents to contact the admin for payment confirmation.

Sample phone numbers you can try:
| Phone | Student | Status |
|---|---|---|
| 03001234567 | Ahmed Ali | Paid |
| 03111234567 | Sara Khan | Partially Paid |
| 03211234567 | Hassan Raza | Pending |
| 03331234567 | Fatima Zahra | Paid |

---

## Admin flow — Managing students and fees

1. Click **Admin Login** in the top navigation.
2. Enter any username and password, then click **Sign In**.
3. You land on the **Admin Dashboard**, which shows:
   - Summary stats (total students, paid, partial, pending, total collected, total outstanding)
   - A searchable, filterable table of all students

### Adding a student
- Click **+ Add Student**.
- Fill in the form: student name, parent name, phone number, grade, monthly fee, and optional notes.
- Click **Add Student** to save.

### Editing a student
- Click the ✏️ icon on any table row.
- Update any field and click **Save Changes**.

### Recording a payment
- Click **💳 Record Payment** in the dashboard header, or click the 💳 icon on a specific student's row.
- Select the student (pre-selected if opened from a row).
- Enter the payment amount (capped at the pending balance). A shortcut button fills the full amount.
- Choose payment method: **Cash** or **Bank Transfer**.
- Select the payment date.
- Click **Save Payment**.
- The student's paid amount and status update immediately.

### Deleting a student
- Click the 🗑️ icon on a row. A confirmation dialog appears before deletion.

### Search and filter
- Use the search bar to find students by name or phone number.
- Use the filter tabs (All / Paid / Partially Paid / Pending) to narrow the list.

---

## Code structure

```
src/
├── context/AppContext.jsx   # Global state (students, payments, actions)
├── data/sampleData.js       # Dummy students and payments
├── pages/
│   ├── ParentCheckPage.jsx  # Public fee lookup
│   ├── AdminLogin.jsx       # Admin sign-in
│   └── AdminDashboard.jsx   # Full admin view
├── components/
│   ├── AddStudentModal.jsx  # Add / edit student form
│   └── RecordPaymentModal.jsx # Payment recording form
├── App.jsx                  # App shell + navigation state
└── index.css                # All styles (CSS variables, mobile-first)
```

The state layer (`AppContext`) is intentionally thin and side-effect-free — every action maps to a single state update. Swapping `localStorage` for real API calls means replacing the `dispatch` side-effects in `AppContext.jsx` with `fetch` / `axios` calls, with no changes needed in the UI components.

---

## What to add for production

| Feature | Notes |
|---|---|
| **Real authentication** | JWT-based admin login; role-based access if multiple admins needed |
| **Database backend** | Store students and payments in PostgreSQL / MySQL; expose a REST or GraphQL API |
| **Excel / CSV import** | Let admin upload the current spreadsheet to bulk-import students (`xlsx` or `csv-parse` libraries) |
| **Monthly fee reset** | Cron job that resets `paidAmount` to 0 at the start of each month (keeping payment history) |
| **Payment receipt upload** | Allow admin to attach a receipt image or PDF to each payment record |
| **SMS / WhatsApp reminders** | Send automated reminders to parents with pending fees via Twilio or a local SMS gateway |
| **Payment history** | Show per-student payment history log in a modal |
| **Multi-month tracking** | Track fees across months, not just the current billing cycle |
| **Parent account / OTP login** | Replace phone-only lookup with OTP verification for security |
| **PDF fee slips** | Generate a printable/downloadable fee slip for each payment |
| **Analytics** | Monthly collection rate, trend charts, overdue aging report |

---

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

To reset demo data, open DevTools → Application → Local Storage → clear `fc_students` and `fc_payments`.
