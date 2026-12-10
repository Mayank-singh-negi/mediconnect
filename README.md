# MediConnect

The repository contains three apps: the NestJS API at the repository root, the patient/doctor site in `mediconnect/`, and the separately deployable admin panel in `admin-panel/`.

## Backend

For Docker Compose, copy `.env.example` to `.env`, set the required database password and random JWT/bootstrap secrets, then start the services:

```bash
docker compose up --build
```

For local development without Docker, install dependencies and start the API. It defaults to SQLite; set `DB_HOST` and the other database variables to use PostgreSQL. Redis is optional unless `USE_REDIS=true`.

```bash
npm install
npm run start:dev
```

Set `BREVO_API_KEY` and `BREVO_SENDER_EMAIL` to a Brevo API key and verified sender address to enable patient email OTP signup and login. Patient accounts are created only after OTP verification; direct `POST /auth/register` registration and patient password login are disabled. Doctor accounts are provisioned by an admin. Admin OTP is limited to `ADMIN_LOGIN_EMAIL`; the first successful OTP verification creates that admin account if needed. The one-time `POST /auth/bootstrap-admin` flow is also restricted by `ADMIN_BOOTSTRAP_TOKEN`.

## Frontends

Each Vite app is installed and built from its own directory. Set `VITE_API_URL` to the backend URL when deploying; configure `CORS_ORIGINS` on the backend with the frontend origins.

```bash
cd mediconnect
npm install
npm run start
npm run build
```

```bash
cd admin-panel
npm install
npm run dev
npm run build
```

Use `mediconnect/` and `admin-panel/` as the respective Vercel project roots. Admin dashboard data/actions are still mock-driven; the admin OTP login is connected to the backend.

Run the backend health smoke test with `npm run smoke` while the API is running. A patient can upload their own record without a `patientId`; doctor uploads require an authorized patient ID.

Uploaded files are stored in `uploads/` and are processed by an in-process worker that runs OCR/tagging/embedding stubs.
