# Proof of Work

Compare a job posting with public GitHub projects and authored commits. Each requirement gets source links, partial evidence, or an evidence gap. Share the report with a recruiter or save it as a PDF. The original PlacementTracker remains available in the Placement Archive.

## Run locally

Use the Node.js version supported by the installed Next.js package. Node 24 works for this project.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The matcher, reports, and Chrome extension work independently of Firebase. For the placement archive, copy `.env.local.example` to `.env.local` and fill in the existing Firebase web app settings. Enable Google authentication and authorize your app domain in Firebase. Firestore continues to use the `experiences` collection and existing access rules.

`GITHUB_TOKEN` is optional and server-only. Configure a token with access to public repositories in higher-traffic environments to increase GitHub rate limits. The matcher reads the public repository list, filters out forks and private repos, and reviews up to eight recently updated projects. It looks at repository descriptions, languages, topics, and READMEs, plus up to 15 recent commits attributed to the given account per project. It inspects changed files and excerpts for the two most recent eligible commits in each project. The scan covers default branches and uses terminology signals. A result is a source to review, and a gap means the scan found insufficient related evidence.

## Chrome extension

1. Open the app’s **Chrome extension** page and download and unzip the bundle, or use the repository’s `extension/` folder directly.
2. Open `chrome://extensions`, enable **Developer mode**, and choose **Load unpacked**. Select the folder containing `manifest.json`.
3. Open a job listing and click **Proof of Work Resume**. Enter a GitHub username or profile URL and choose **Match this job**. You can select text before opening the extension to capture just that selection.
4. For local development, expand **Web app address** in the popup and enter `http://localhost:3000`. The default is the project’s existing Vercel host.

The extension reads the active tab on request. It prefers JobPosting structured data and then checks common description containers. The web matcher offers a paste fallback. The report share link encodes the report in its URL fragment, including the displayed requirements and source links. It can be opened by anyone who receives the URL and does not require a sign-in.

The extension download in `public/proof-of-work-chrome.zip` contains the files in `extension/`. If the extension changes, rebuild the download from the extension directory’s contents. On PowerShell, run `Compress-Archive -Path extension/* -DestinationPath public/proof-of-work-chrome.zip -CompressionLevel Optimal -Force`.

## Placement Archive

- Search interview experiences by company, role, or question. Filter by branch, year, difficulty, and outcome.
- Open a company profile for round breakdowns, frequently reported questions, a preparation checklist, student tips, and individual experiences.
- Sign in with Google to share an experience with multiple rounds, questions, difficulty, outcome, and optional tips.

## Verify and build

```bash
npm run lint
npm run build
npm start
```

The app uses Next.js, React, TypeScript, and Tailwind CSS. Firebase Authentication and Cloud Firestore power the placement archive. ImageGen created the site photographs and the web and extension artwork.
