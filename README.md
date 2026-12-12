# Duo Expense

A shared expense tracker built for two people. Each person logs their own spending, sees the other's, and the app keeps a running "who owes whom" balance. It installs on a phone like a native app.

**Live app:** https://expense-tracker-duo.vercel.app

> Sign-ups are disabled on the live project because it is a private two-person app. To try it yourself, follow the setup steps below to run your own copy.

## Features

- **Email and password login** with a separate identity for each person
- **Add, edit and delete expenses** with amount, date, category, note and who paid
- **Shared and personal expenses.** Everyone sees everything, but only the creator can edit or delete an entry
- **Custom splits** such as 70/30, 100/0 or equal, with a live hint showing who owes what
- **Live balance card** showing who owes whom
- **Settle up** with full or partial payments and a settlement history
- **Filters** by month, category, payer, and shared vs personal
- **Insights tab** with totals, a per-category breakdown, a category donut chart and a six-month trend chart
- **Installable PWA** that opens full-screen from the home screen
- **Mobile-first design** with automatic light and dark mode

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite |
| Backend, database and auth | Supabase (PostgreSQL, Row Level Security) |
| Charts | Recharts |
| PWA | vite-plugin-pwa |
| Hosting | Vercel |

## How it works

- **Authentication:** Supabase Auth handles signup and login. The session is kept in the browser and the UI reacts to auth state changes.
- **Data model:** three tables, `profiles`, `expenses` and `settlements`, defined in [`supabase/schema.sql`](supabase/schema.sql). A database trigger creates a profile whenever someone signs up.
- **Security:** Row Level Security is enabled on every table. Signed-in users can read all rows, but can only insert, update or delete rows they created. The user identity comes from the auth token (`auth.uid()`), so it cannot be spoofed from the client.
- **Balance:** never stored. It is derived from expenses and settlements on every render, so it cannot drift out of sync. The logic is a pure function in [`src/balance.js`](src/balance.js).
- **Money:** stored as `numeric(12,2)` to avoid floating-point errors.

## Project structure

```
src/
  App.jsx            Auth gate: shows login or the dashboard
  Auth.jsx           Login and signup form
  Dashboard.jsx      Loads data, owns filters and tab state
  BalanceCard.jsx    Who owes whom
  SettleUp.jsx       Record a payment between the two users
  ExpenseForm.jsx    Add and edit form (bottom sheet)
  ExpenseList.jsx    List of expenses
  Filters.jsx        Month, category, payer and type filters
  Summary.jsx        Totals and category breakdown
  Charts.jsx         Donut and trend charts
  balance.js         Balance calculation
  supabaseClient.js  Supabase client
supabase/
  schema.sql         Tables, trigger and RLS policies
```

## Run it locally

**Prerequisites:** Node.js 20 or newer and a free [Supabase](https://supabase.com) account.

1. **Clone and install**

   ```bash
   git clone https://github.com/kamlesh3006/expense-tracker.git
   cd expense-tracker
   npm install
   ```

2. **Create a Supabase project**, then open **SQL Editor**, paste the contents of `supabase/schema.sql` and run it.

3. **Add your keys.** Copy `.env.example` to `.env` and fill in the values from **Project Settings → API Keys**:

   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

4. **In Supabase**, go to **Authentication → Sign In / Providers → Email** and turn off "Confirm email" while developing.

5. **Start the app**

   ```bash
   npm run dev
   ```

   Open http://localhost:5173, create two accounts (one for each person), and start adding expenses.

6. **Lock it down.** Once both accounts exist, turn off **Allow new users to sign up** in Supabase. The policies assume only two users exist.

## Deploy

1. Push the repo to GitHub and import it in [Vercel](https://vercel.com).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.
3. Deploy. Every push to `main` redeploys automatically.

## Security notes

- Never commit `.env`. It is listed in `.gitignore`; only `.env.example` is committed.
- The publishable/anon key is safe to expose in a browser app **only because Row Level Security is enabled**. Never use the `service_role` key or the database password in this project.

## Roadmap

- [ ] Live updates with Supabase Realtime
- [ ] Recurring expenses (rent, Wi-Fi)
- [ ] CSV export
- [ ] Per-category monthly budgets
- [ ] Offline entry with background sync

## What I learned

- Designing a relational schema and securing it with Row Level Security
- Building a React app with hooks, lifted state and derived data
- Working in a two-person team using branches and pull requests
- Shipping an installable PWA with continuous deployment on Vercel

## License

MIT