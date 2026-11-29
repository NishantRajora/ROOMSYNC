# RoomSync 🏠

> **Roommate discovery and rental tools**

RoomSync is a React application for roommate discovery and rental-related tools. Identity and listing verification are not available. Shared pacts, expenses, and review submissions are disabled until secure participant/author authorization is implemented. Listing and locality data may be user-submitted or illustrative and must be independently checked.

---

## 🌟 Key Features

### 🔍 1. Roommate Compatibility
* **5-Vector Compatibility Matrix:** Scores compatibility based on **Sleep Schedule** (early bird vs. night owl), **Cleanliness** (relaxed to neat freak), **Social Habits** (introvert to extrovert), **Food Preferences** (pure veg, eggetarian, non-veg, etc.), and **Budget Match**.
* **Visual Radar Charts:** Interactive Recharts radar charts for comparing profiles when candidate data is available.
* Candidate discovery shows only profiles whose owners explicitly opt in from the Profile section. It shares selected roommate details with signed-in members, never contact details. Numeric scores do not include dealbreakers and are not a guarantee of roommate compatibility.

### 🛡️ 2. Rental Agreement Screening
* **Predatory Clause Flagging:** Scans rental contracts for arbitrary rent escalations, unreasonable deposit forfeiture, unfair notice periods, or privacy intrusions.
* **Plain-English Explanations:** Explains legal jargon in simple terms.
* AI screening is optional and requires consent before contract text is sent to the configured provider. It can miss issues and is not legal advice.

### 🏡 3. User-Submitted Housing Listings
* Signed-in users can publish and remove their own listings when Supabase is configured and the security migration has been applied.
* Listing owners, properties, photos, and prices are not independently verified. Do not send money before viewing the property and confirming ownership.
* Contact and address details included in a listing are visible to signed-in users.

### 🤝 4. Shared Features Temporarily Disabled
Pact storage/signing, shared expense tracking, and review submissions remain disabled because the current database schema does not safely model pact participants, household membership, or review authorship. The migration intentionally denies access to these tables until those relationships are implemented.

### 🗺️ 5. Illustrative Locality Map
The map uses illustrative locality indicators, not live or independently verified safety reports. It should not be used as an emergency or personal-safety service.

### ⏱️ 6. Local Check-in Reminder
The visit timer is a local reminder only; it is lost if the app closes or reloads and does not automatically contact anyone or emergency services.

### 💬 7. In-App Messaging
Authenticated participants can exchange messages. Identity is not independently verified.

---

## 🚀 Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite |
| **Styling & Animation** | Tailwind CSS 4, Motion (Framer Motion), Canvas Confetti |
| **Backend & Cloud Database** | **Supabase** (Auth, PostgreSQL Database, Row-Level Security) |
| **AI & NLP Analysis** | Groq Chat Completions API (OpenAI-compatible) with built-in local rule fallback |
| **Interactive Maps** | Leaflet.js, React-Leaflet |
| **Data Visualizations** | Recharts (Radar Charts) |
| **Icons** | Lucide React |

---

## 📁 Project Folder Structure

```plaintext
ROOMSYNC/
├── .env.example              # Environment variables template
├── supabase-schema.sql       # Supabase schema and restrictive RLS policies
├── vercel.json               # SPA routing rewrite configuration for Vercel
├── vite.config.ts            # Vite build configuration (React & Tailwind plugins)
├── package.json              # Project dependencies and npm scripts
├── src/
│   ├── main.tsx              # React application entry point
│   ├── App.tsx               # Client-side router & AppShell view controller
│   ├── index.css             # Tailwind CSS 4 design tokens & base styling
│   │
│   ├── components/
│   │   ├── chat/             # FloatingChat widget & quick messaging
│   │   ├── common/           # Local check-in reminder and utility modals
│   │   ├── layout/           # AppShell, responsive sidebar & top navigation
│   │   ├── matching/         # RadarChartModal for side-by-side compatibility
│   │   └── onboarding/       # Secondary multi-step profile builder modal
│   │
│   ├── context/
│   │   └── AppContext.tsx    # Global state management & Supabase cloud sync
│   │
│   ├── data/
│   │   └── seedData.ts       # Static defaults and illustrative locality data
│   │
│   ├── lib/
│   │   ├── crypto.ts         # SHA-256 hashing for Roommate Pacts
│   │   ├── nlp.ts            # Agreement clause analysis & scam detection
│   │   ├── scoring.ts        # 5-Vector compatibility computation engine
│   │   ├── settlement.ts     # Split bill settlement & debt minimization
│   │   ├── supabase.ts       # Supabase client initialization & connection checks
│   │   └── trust.ts          # Housing listing Trust Score calculator
│   │
│   ├── pages/
│   │   ├── AgreementAnalyzerPage.tsx  # Legal lease scanner & clause grader
│   │   ├── AuthPage.tsx               # Login, Sign Up, & lifestyle onboarding
│   │   ├── BillSplitterPage.tsx       # Expense tracker & UPI settlements
│   │   ├── DiscoverPage.tsx           # Housing listings & flatmate candidate feed
│   │   ├── LandingPage.tsx            # Public homepage & hero presentation
│   │   ├── MatchesPage.tsx            # Sorted compatibility results & radar modal
│   │   ├── MessagesPage.tsx           # Conversations & direct flatmate inbox
│   │   ├── ProfilePage.tsx            # User profile editor
│   │   ├── ReviewsPage.tsx            # Review feature status (access restricted)
│   │   ├── RoommatePactPage.tsx       # Shared pact feature status
│   │   └── SafetyMapPage.tsx          # Leaflet geographic locality safety index
│   │
│   └── types/
│       └── index.ts          # TypeScript interfaces (UserProfile, Listing, Pact, etc.)
```

---

## 🛠️ Getting Started

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher recommended)
- A free **Supabase** account ([supabase.com](https://supabase.com))

### 2. Clone and Install
```bash
git clone https://github.com/NishantRajora/ROOMSYNC.git
cd ROOMSYNC
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory (refer to `.env.example`). Only `VITE_` variables are exposed to the browser:

```env
# Supabase Configuration (Find in Supabase Dashboard -> Project Settings -> API)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key

# Never put provider credentials in VITE_ variables.
```

Local Vite development uses local rule-based screening. The server-side AI endpoint is available after deployment with the server-only variables below; it sends user-submitted contract text to Groq only after the user opts in.

### 4. Supabase Database Setup
1. In your [Supabase Dashboard](https://supabase.com/dashboard), open the **SQL Editor** tab (`>_`).
2. Open [`supabase-schema.sql`](./supabase-schema.sql), copy the contents, paste into the query box, and click **Run**.
3. Keep Supabase email confirmation enabled unless your deployment has a documented reason to change it.
4. Profile discovery is private by default. Members can opt in from their Profile section; only selected non-contact details are copied to the authenticated profile directory.
5. This migration deliberately denies access to pacts, expenses, reviews, and roommates. Do not remove those restrictions until participant/author ownership columns and policies are implemented.

### 5. Run the Local Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

After signing in, app sections have direct URLs (for example, `/messages`) and browser back/forward follows tab navigation. Chat actions from roommate and listing pages open the selected conversation in the inbox.

---

## 📦 Production Build & Deployment

### Build for Production
```bash
npm run build
```
This bundles the optimized application into the `dist/` directory.

### Deploying on Vercel
1. Import your GitHub repository to [Vercel](https://vercel.com).
2. Add your environment variables under **Project Settings ➔ Environment Variables**:
   * `VITE_SUPABASE_URL`
   * `VITE_SUPABASE_ANON_KEY`
   * `SUPABASE_URL`
   * `SUPABASE_ANON_KEY`
   * `GROQ_API_KEY` (optional; server-only AI screening)
   * `GROQ_MODEL` (optional)
3. Apply and verify [`supabase-schema.sql`](./supabase-schema.sql) in the intended Supabase project before enabling authenticated features. This repository does not apply the migration automatically.
4. Single Page App (SPA) route rewrites are handled by the included [`vercel.json`](./vercel.json).
5. Click **Deploy**.

---

## 📄 License
This project is licensed under the MIT License — see the repository for details.
