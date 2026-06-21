# ProConnect Nepal

A verified professional services marketplace — find and book doctors, lawyers, civil
engineers, tutors, IT experts, electricians, plumbers, accountants and more, all in one
place.

This is a full MERN stack app (MongoDB, Express, React, Node) with JWT auth, file uploads
for profile photos/certificates, and a small admin dashboard to keep the platform trustworthy.

---

## 1. Folder structure

```
proconnect-nepal/
├── backend/
│   ├── config/
│   │   └── db.js                  # mongoose connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── professionalController.js
│   │   ├── bookingController.js
│   │   ├── reviewController.js
│   │   ├── categoryController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                # protect + authorize (role-based)
│   │   ├── upload.js               # multer config for photos/certificates
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── ProfessionalProfile.js
│   │   ├── Booking.js
│   │   ├── Review.js
│   │   ├── Category.js
│   │   └── VerificationRequest.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── professionalRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── categoryRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── catchAsync.js
│   ├── seed/
│   │   └── seedData.js            # demo data script
│   ├── uploads/                   # uploaded photos/certificates land here
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/            # Navbar, Footer, ProfessionalCard, etc.
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/                 # one file per page (see list below)
    │   ├── services/
    │   │   └── api.js             # axios instance
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    └── package.json
```

**Pages included:** Landing, Login, Register, ProfessionalListing, ProfessionalProfilePage,
BookingPage, UserDashboard, ProfessionalDashboard, AdminDashboard, About, Contact, NotFound.

---

## 2. Tech stack

- **Frontend:** React 18 (Vite), Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (jsonwebtoken) + bcryptjs for password hashing
- **File uploads:** Multer (profile photos + certificates, stored on disk under `/uploads`)
- **Payments:** Placeholder only — bookings store a `payment.status` field (`unpaid` /
  `paid` / `refunded`) and a `payment.method` (cash/esewa/khalti/card), but no real gateway
  is wired up. Swap in eSewa/Khalti's actual SDK later without changing the schema.

---

## 3. Environment variables

### backend/.env
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/proconnect-nepal
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

The frontend doesn't need its own `.env` for local development — `vite.config.js` already
proxies `/api` and `/uploads` to `http://localhost:5000`. If you deploy the backend
somewhere else, update that proxy or add a `VITE_API_URL` and adjust `src/services/api.js`
accordingly.

---

## 4. Installation & running locally

You'll need Node.js (v18+) and a MongoDB instance running (local install or a free Atlas
cluster).

```bash
# 1. Clone/unzip the project, then set up the backend
cd backend
cp .env.example .env        # edit MONGO_URI and JWT_SECRET if needed
npm install
npm run seed                # loads demo categories, users, professionals, bookings
npm run dev                 # starts the API on http://localhost:5000

# 2. In a second terminal, set up the frontend
cd frontend
npm install
npm run dev                 # starts the app on http://localhost:5173
```

Open `http://localhost:5173` in your browser. The frontend talks to the backend
automatically through the Vite proxy.

For production, run `npm run build` in `frontend/` (outputs to `frontend/dist`) and serve
that with any static host, while running `npm start` in `backend/` behind a process manager
like PM2.

---

## 5. Demo accounts (after running `npm run seed`)

All demo accounts use the password: **password123**

| Role         | Email                          | Notes                                   |
|--------------|---------------------------------|------------------------------------------|
| Admin        | admin@proconnectnepal.com        | Full access to the admin dashboard       |
| Normal user  | sita@example.com                 | Has one completed booking + review       |
| Professional | ramesh.doctor@example.com        | Already verified, visible in search      |
| Professional | suresh.it@example.com            | Pending verification — good for testing the admin approval flow |
| + 4 more professionals (lawyer, civil engineer, tutor, electrician) — all verified |

The seed script prints these credentials again at the end, in case you lose this README.

---

## 6. A few implementation notes

- Passwords are hashed with bcrypt before being saved — nothing is ever stored in plain text.
- Only `verified` professionals show up in public search results or can accept bookings.
  Uploading a new certificate resets a professional back to `pending` so admins re-check it.
- Reviews are tied to a specific completed `Booking`, so people can't leave a review without
  actually having booked that professional.
- The booking page reads the professional's weekly `availability` to generate real
  30-minute time slots for whichever date the user picks — it won't let someone pick a
  Saturday if the professional only works Sun–Fri, for example.
- Role-based access is enforced both in the UI (`ProtectedRoute`) and on the backend
  (`authorize()` middleware) — never trust the frontend alone for this kind of thing.

---

## 7. Known limitations (intentionally left simple)

- Chat between user and professional is not a full real-time system — for a student project
  scope, this can be added later with Socket.io; for now phone/email contact details are
  shown on accepted bookings.
- Payment is a placeholder, as requested — there's no real eSewa/Khalti integration yet.
- File uploads are stored on local disk, not S3 — fine for development, but you'd want
  cloud storage before deploying somewhere like Render/Vercel with an ephemeral filesystem.
