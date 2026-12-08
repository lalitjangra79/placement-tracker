# PlacementTracker

A student-built placement archive: real interview experiences — rounds, questions, difficulty and outcome — from seniors, searchable and shared with juniors before their interviews.

**Live site:** https://placement-trackers.vercel.app

## Description

PlacementTracker keeps what happened, not a theory of what might happen. Every entry is a written account of a campus placement: the company, the role, branch and year, each round in order with the questions asked, how hard it felt, whether the offer came through, and any tips the candidate would pass on.

Two things make the archive useful in practice:

- **Search and filters work together.** You can search a company, role or question, then narrow by branch, year, difficulty or outcome. Results update instantly and the count tells you what is left.
- **Each company gets its own page** at `/company/<companyKey>`, built only from the experiences already submitted for that company: total experiences, how many were selected versus rejected, the difficulty split, a round-wise breakdown of Aptitude / Coding / Technical / HR with the questions people reported, a prep checklist of the most common rounds and questions mentioned more than once, all shared tips, and every individual experience. Pages with fewer than three experiences say so, rather than pretending the data is conclusive.

The project is free and non-commercial, run by students, for students.

## Features

- **Homepage search** with live result count and clear/reset
- **Filters:** branch, year, difficulty (easy / medium / hard) and outcome (selected / rejected)
- **Company pages** (`/company/<key>`):
  - total experiences, selected vs rejected, and the difficulty split
  - round-wise breakdown (Aptitude, Coding, Technical, HR) with per-round question lists and a "Reported by N people" count when several people gave the same question
  - prep checklist: round types ordered by frequency, plus questions/topics reported by more than one person
  - all tips and every individual experience, newest first
  - a note when a company has fewer than three experiences ("Based on only N experiences, add yours to improve this.")
  - loading skeletons, an empty state with a link to share, and an error state if the data cannot be loaded
- **Sharing form** with add/remove rounds, branch and year fields, difficulty, outcome and optional tips
- **Sign in with Google** so experiences carry a name (sign-in required to write)
- **Company links** from the homepage cards and the companies strip to the matching company page
- **Navbar links** that scroll to sections on the homepage (Experiences, Companies, About), with a mobile hamburger menu on small screens
- **About section** explaining the project
- Responsive layout down to phone widths

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Auth | Firebase Authentication (Google) |
| Database | Cloud Firestore |
| Hosting | Vercel |

Experiences are read straight from Firestore; there is no server-side API or database of our own. The company page fetches the whole `experiences` collection and filters it client-side, which is fine at student-scale and keeps the page simple.

## Project structure

```
app/
  page.tsx              home page: hero, explorer, call to action, About
  share/page.tsx        sharing form page
  company/[key]/page.tsx  company page (dynamic route, Suspense-wrapped params)
components/
  Navbar.tsx            navigation, including the mobile menu
  ExperienceExplorer.tsx  search, filters, result cards, companies strip
  CompanyProfile.tsx    company page content and all derived stats
  ShareForm.tsx         the sharing form
  AuthProvider.tsx      Firebase auth context
lib/
  experiences.ts        document mapping and shared types
  firebase.ts           Firebase app initialisation
```

## Data model

One collection, `experiences`. Each document holds:

| Field | Type | Notes |
| --- | --- | --- |
| `company` | string | Display name, normalised on submit |
| `companyKey` | string | Lowercased company name; documents without it still group by their `company` |
| `role` | string | |
| `branch` | string | CSE, IT, ECE, EEE, Mechanical, Civil, MBA, Other |
| `year` | string | |
| `difficulty` | string | `easy`, `medium` or `hard` |
| `outcome` | string | `selected` or `rejected` |
| `rounds` | array | `{ order, type, questions }`; `type` is Aptitude, Coding, Technical or HR |
| `tips` | string | Optional |
| `name` | string | Signed-in user's display name or email |
| `uid` | string | Author's Firebase uid |
| `createdAt` | timestamp | Used for newest-first ordering |

The form requires sign-in; it writes the current user's `uid` and display name onto each document.

## Getting started

### Prerequisites

- Node.js 18.18 or newer (Node 20 LTS recommended)
- npm (or another package manager)
- A Firebase project with Cloud Firestore enabled

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Firebase project

1. In the [Firebase console](https://console.firebase.google.com), create a project.
2. Add a web app and copy the config values.
3. Create a Cloud Firestore database in **Native mode**.
4. In **Authentication → Sign-in method**, enable **Google** and set a support email.
5. Copy the six values from **Project settings → General → Your apps** into a local env file (next step).

### 3. Add environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Then set:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

These are public client values (they ship in the bundle), so they belong in `.env.local`, not in git. Keep the real file private and never commit secrets — no service account keys or API keys with server-side privileges are needed for this app.

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000.

### 5. Build and start the production bundle

```bash
npm run build
npm start
```

### 6. Deploy (optional)

Push to Git and connect the repo on Vercel, or use the Vercel CLI from the project directory:

```bash
vercel link
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY production   # repeat for each variable
vercel --prod
```

Set the same six `NEXT_PUBLIC_FIREBASE_*` values in the Vercel project's Production environment variables; the Next.js build inlines them.

## Known limitations

- Firestore is the only source of truth, and experiences are not moderated. Reviews appear as written by whoever submitted them.
- The company page loads the whole collection to filter by company, which is fine for a growing student archive but would need a query or index for a very large one.
- A company page counts experiences per `companyKey`; spelling variants that normalise differently (for example "Google" vs "Google LLC") appear as separate companies.
- With no data yet the homepage shows an empty state rather than real counts, and company pages show an empty state with a link to share.
