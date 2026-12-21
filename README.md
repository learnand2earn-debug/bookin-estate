# W HOLDINGS – GALIYAT ESTATES

Luxury 3D hotel, resort, villa, and alpine chalet booking platform for **Galiyat, Khyber Pakhtunkhwa, Pakistan** (Nathia Gali, Ayubia, Changla Gali, Dunga Gali, Khaira Gali, and surrounding destinations).

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Three.js, Lucide Icons
- **Backend:** Next.js API Routes, Zod validation, `crypto.scryptSync` + HMAC-SHA256 HttpOnly cookie auth, server-side RBAC, rate limiting, server-side double-booking prevention
- **Database Ready:** Full 16-table PostgreSQL / Supabase migration in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) + automatic local Demo Mode (`data/store.json`) when database credentials are not configured

## Getting Started (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure secrets/credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Demo Mode Credentials
When `DATABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` are not set, the application runs in clearly marked **Preview / Demo Mode** with sample listings and local persistence:
- **Demo Guest:** `guest@wholdings-demo.local` / `Guest@12345`
- **Demo Admin:** `admin@wholdings-demo.local` / `Admin@12345`

## Production Deployment Checklist
1. **PostgreSQL / Supabase:** Apply `supabase/migrations/001_initial_schema.sql` to your production database and set `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
2. **Session Security:** Set a strong 64-character random `SESSION_SECRET`.
3. **Payment Gateways:** Configure `STRIPE_SECRET_KEY`, `JAZZCASH_*`, or `EASYPAISA_*` environment variables to enable live server-verified online payment methods. Unconfigured gateways stay disabled automatically.
4. **Email / SMTP:** Configure `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` for verification and booking confirmation emails.
5. **Admin Settings:** Sign in to `/admin` to update brand contact details, WhatsApp number, tax rate, policies, properties, and experiences.
6. **Build & Deploy:** Run `npm run build && npm run start` (or deploy directly to Vercel).
