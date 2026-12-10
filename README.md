# SHIVASHA

**Shivasha is a Software Company. Shivasha Global is a seven-app ecosystem—not one app.** It consists of Shivasha Social, Business, Marketing, Edutech, Finance & Enterprise, AI & Wellness, and Spiritual. The seven independent apps share Shivasha Global Core for identity, security, approved APIs and the Shivasha SQL data platform. The four Purusharthas (Dharma, Artha, Kaam and Moksh) and 12 Jyotish houses remain product-navigation and discovery concepts within the wider ecosystem; they do not reduce the seven apps to one application. See the [Seven-App Master Architecture](./docs/SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md) for the canonical app and 47-entry module map. This repository contains an existing legacy social application and is not the complete seven-app platform.

**Product plans:** [Global Super App Master Plan](./docs/SHIVASHA_GLOBAL_SUPER_APP_PLAN.md) · [Education & Affiliate Marketplace](./docs/SHIVASHA_EDUCATION_AFFILIATE_MARKETPLACE.md)

**Legacy implementation note:** [Self-hosting guide](./docs/SELF_HOSTING.md) documents the existing frontend/API/MongoDB setup. This is legacy/current-state code, not the approved target data platform; the seven-app architecture requires Shivasha-controlled infrastructure and Shivasha SQL. [Cinematic render worker guide](./docs/CINEMATIC_RENDER_WORKER.md) — optional FFmpeg video grading worker.

The existing React-based social community app and Node.js/Express API are legacy assets to audit and preserve during the transition. Existing MongoDB persistence must not be mistaken for the approved Shivasha SQL target.

## Links

- **Live frontend:** https://devops-saurabhpandey.github.io/shivasha/
- **Repository:** https://github.com/devops-saurabhpandey/shivasha
- **Frontend documentation:** [FRONTEND.md](./FRONTEND.md)
- **Backend source:** [server/](./server/)
- **GitHub Actions deployments:** https://github.com/devops-saurabhpandey/shivasha/actions

## Technology Stack

- Frontend: React 19, Vite 7, CSS
- API: Node.js, Express
- Database: MongoDB/Mongoose
- Authentication: JSON Web Tokens (JWT)
- Real-time features: Socket.IO
- Frontend hosting: GitHub Pages or self-hosted Nginx container

## Features in the current codebase

- Login and registration UI
- Social feed, post creation, likes, comments, replies and reposts
- User profiles, discovery, search and follow actions
- Saved posts, hashtags and notifications
- Direct messaging and real-time presence/typing integration
- User report/moderation UI
- Unified Content Studio prototype with filters for long videos, Reels/Shorts, articles, images, courses, live-event formats and business product videos
- Learning Academy: instructor course submissions, admin review, published catalogue, free enrollment, lesson progress and completion certificate IDs
- Verified course sales ledger: admin-attested sale records, instructor revenue shares, optional INR affiliate commission, platform remainder, instructor earnings dashboard and refund/chargeback reversal with enrollment access revocation\n- Learning commerce groundwork: provider-neutral paid-course orders, admin manual payment reconciliation, student refund requests, moderated course reviews and instructor/affiliate payout preview. No payment gateway, automatic webhook settlement or payout transfer is active\n- Personalized Learning Academy discovery: authenticated recommendations based on selected category, level, language and active learning history; own courses and already-enrolled courses are excluded. This is transparent rule-based ranking and does not call an external AI provider\n- Affiliate campaign assistant: Hindi/English WhatsApp, Facebook and YouTube draft copy for published courses, with partner referral URL and mandatory affiliate disclosure. Drafts require manual review and are never auto-published; deterministic templates do not call an external AI provider
- Affiliate Partner Centre: free partner enrollment, referral links, click/enquiry tracking and admin-reviewed commission records; payouts and payment gateway checkout are not enabled
- Four-Purushartha category dashboards with 12-house subcategories
- Authenticated content publishing for articles, images, videos, Reels, courses, live-event listings and business videos
- Database-backed content feed, category/house/type/search filters, own-content view and owner-only deletion
- Cloudinary-backed image/video uploads (configure backend credentials to enable media hosting)

Features that use data or authentication require the backend service and database to be configured and running. Content publishing requires MongoDB; image/video uploads additionally require Cloudinary credentials on the backend. Uploaded media is limited to 50 MB per file.

## Frontend Quick Start

Requirements: Node.js and npm.

```bash
git clone https://github.com/devops-saurabhpandey/shivasha.git
cd shivasha
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

The generated static site is placed in `dist/`.

## Backend Quick Start

```bash
cd server
npm install
npm start
```

Configure the backend environment variables before starting it:

- `MONGODB_URI` — MongoDB Atlas connection string or a reachable MongoDB server
- `JWT_SECRET` — long, random private secret
- `FRONTEND_URL` — allowed frontend origin
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — required for persistent image/video uploads

See [server/.env.example](./server/.env.example) for the variable names. Create a private local `.env` file; do not commit secrets.

## Deployment Notes

GitHub Pages serves the frontend from the `/shivasha/` path. The frontend build uses the `VITE_API_URL` GitHub Actions repository variable to choose the deployed backend URL. Set it to the public HTTPS URL of the backend service, without a trailing slash, and rerun the deployment workflow.

A successful frontend build/deployment does not by itself verify backend availability, MongoDB connectivity, login, uploads, or messaging. Test those separately after backend deployment.

## Security

- Never commit database credentials, JWT secrets, or other private keys.
- Do not put private secrets in frontend environment variables; frontend variables are included in the browser build.
- Validate permissions and user input on the backend for all privileged actions.
