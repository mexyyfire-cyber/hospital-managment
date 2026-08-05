# Meridian Health — Hospital Management System

A Next.js 14 (App Router) hospital management system with patient/doctor/admin
roles, appointment booking, medical records, prescriptions, and mock payments.

## Stack

- **Next.js 14** (App Router, Route Handlers)
- **Prisma + SQLite** (swap the `datasource` in `prisma/schema.prisma` for
  Postgres/MySQL in production — just change `provider` and `DATABASE_URL`)
- **JWT sessions** stored in an httpOnly cookie, verified in `middleware.js`
  for route protection and in `lib/auth.js` for API routes
- **Tailwind CSS** for styling

## Setup

```bash
npm install
cp .env.example .env      # already created for you, edit JWT_SECRET for prod
npx prisma db push        # creates dev.db and all tables
npm run db:seed           # creates demo admin/doctor/patient accounts
npm run dev
```

Open http://localhost:3000

### Demo accounts (password: `password123`)

| Role    | Email             |
|---------|-------------------|
| Admin   | admin@hms.com     |
| Doctor  | doctor@hms.com    |
| Patient | patient@hms.com   |

## Project structure

```
app/
  page.js                       Landing page
  login/, register/             Auth pages
  patient/dashboard/            Patient overview
  patient/appointments/         Book & manage visits, pay invoices
  patient/records/              View diagnoses & prescriptions
  doctor/dashboard/             Doctor overview
  doctor/appointments/          Confirm visits, write diagnosis + prescription
  admin/dashboard/               System stats
  admin/appointments/           Full appointment ledger
  admin/users/                  Manage staff/patient accounts & roles
  api/
    auth/{login,register,logout,me}/route.js
    appointments/route.js       GET (list, role-filtered) / POST (book)
    appointments/[id]/route.js  PATCH (status/notes) / DELETE (cancel)
    medical-records/route.js    GET / POST (doctor writes diagnosis)
    prescriptions/route.js      GET / POST (doctor writes prescription)
    payments/route.js           GET (list invoices)
    payments/[id]/route.js      PATCH (mock "pay now")
    doctors/route.js            GET (doctor directory, for booking)
    users/route.js              GET (admin: all users)
    users/[id]/route.js         PATCH (change role) / DELETE (remove user)
middleware.js                   Role-based route protection (JWT via jose)
lib/
  db.js                         Prisma client singleton
  auth.js                       Password hashing, JWT sign/verify, session read
  useSession.js                 Client hook — fetches /api/auth/me
components/
  Shell.js                      Role-aware sidebar layout for all dashboards
  ui.js                         StatusPill, formatDate, formatMoney helpers
prisma/
  schema.prisma                 Data model
  seed.js                       Demo data
```

## How the pieces connect

- **Booking** (`POST /api/appointments`) creates an `Appointment` **and** a
  linked `Payment` in one transaction-like write, using the doctor's
  `feePerVisit` as the invoice amount.
- **Completing a visit**: the doctor's inline form on `/doctor/appointments`
  calls `POST /api/medical-records` (creates the diagnosis, flips the
  appointment to `COMPLETED`) then `POST /api/prescriptions` if any medicines
  were entered. Both are `upsert`s keyed on `appointmentId`, so re-opening the
  form updates rather than duplicates.
- **Payments** are mocked: `PATCH /api/payments/[id]` just flips status to
  `PAID` with the chosen method. Swap in a real processor (Stripe, etc.) by
  calling it inside that handler before the DB write — the comment in the
  file marks exactly where.
- **Role protection** is layered: `middleware.js` blocks unauthenticated or
  wrong-role users from even loading `/patient/*`, `/doctor/*`, `/admin/*`
  pages; every API route additionally re-checks `getSession()` and ownership
  (e.g. a patient can only cancel their own appointment, a doctor can only
  write records for their own appointments) so the API is safe even if called
  directly.

## Known limitations / next steps

- Payments are mocked — no real payment gateway is wired in.
- No email/SMS notifications for appointment confirmations.
- No file uploads (e.g. lab reports, scanned documents) on medical records.
- `npm install`'s `prisma generate` step needs network access to
  `binaries.prisma.sh` to download the query engine — make sure that's
  reachable in your environment (it wasn't in the sandbox this was built in,
  so this project has been syntax-checked but not build-tested end-to-end;
  run `npm run build` locally to confirm before deploying).
- For production: move `JWT_SECRET` to a real secret manager, switch
  `DATABASE_URL` to Postgres, and consider NextAuth if you need OAuth/social
  login later.
