# maJIStic 2K26

**Live site:** [https://majistic-2k26.vercel.app](https://majistic-2k26-admin.vercel.app)

Official website for **maJIStic 2K26** — the Annual Cultural Fest of **JIS College of Engineering (JISCE), Kalyani** — happening on **10 & 11 April 2026**. Covers event discovery, artist showcases, registration, ticketing, merchandise, and a real-time status tracker.......

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Local Development Setup](#local-development-setup)
3. [Environment Variables](#environment-variables)
4. [Google OAuth Setup](#google-oauth-setup)
5. [Project Structure](#project-structure)
6. [Pages Overview](#pages-overview)
7. [Authentication System](#authentication-system)
8. [Registration & Payment Flow](#registration--payment-flow)
9. [Email System (AWS SES)](#email-system-aws-ses)
10. [Color Palette](#color-palette)
11. [Typography](#typography)
12. [Design System](#design-system)
13. [Framer Motion Patterns](#framer-motion-patterns)
14. [Key Components](#key-components)
15. [Adding a New Page](#adding-a-new-page)
16. [Deployment (Vercel)](#deployment-vercel)
17. [Code Conventions](#code-conventions)

---

## Tech Stack

| Layer          | Library / Version          | Purpose                                          |
| -------------- | -------------------------- | ------------------------------------------------ |
| Framework      | Next.js 15 (App Router)    | SSR, routing, API routes                         |
| UI Library     | React 19                   | Component model                                  |
| Language       | TypeScript 5               | Type safety throughout                           |
| Styling        | Tailwind CSS v4            | Utility-first CSS with custom tokens             |
| Animations     | Framer Motion 12           | Page transitions and scroll animations           |
| Authentication | NextAuth v4                | Google OAuth, JWT sessions                       |
| Database       | PostgreSQL + Prisma ORM    | Registrations, merch orders, check-ins           |
| Payments       | Razorpay                   | Registration & merchandise checkout              |
| Email          | AWS SES + React Email      | Transactional emails with QR ticket attachments  |
| QR Codes       | qrcode                     | Generate QR tickets for event check-in           |
| Notifications  | Sonner 2                   | Toast notifications                              |
| Icons          | Lucide React               | Consistent icon set                              |
| Carousel       | Embla Carousel 8           | Gallery and artist carousels                     |
| UI Primitives  | Radix UI                   | Accessible dialog, tabs, accordion               |
| Fonts          | Google Fonts via next/font | Baloo 2, Caveat, DM Sans                         |

---

## Local Development Setup

**Prerequisites:** Node.js 20+, npm, PostgreSQL database

```bash
# 1. Clone the repo
git clone https://github.com/maJIStic-jisce/majistic-2k26.git
cd majistic-2k26

# 2. Install dependencies
npm install

# 3. Create your local environment file (see next section)
cp .env.local.example .env.local   # or create it manually

# 4. Push the Prisma schema to your database
npx prisma db push

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Other useful commands:**

```bash
npm run build       # production build (run this before deploying)
npm run start       # serve the production build locally
npm run lint        # ESLint check
npx tsc --noEmit    # TypeScript type check without emitting files
npx prisma studio   # open Prisma Studio GUI to inspect your database
```

---

## Environment Variables

Create a `.env.local` file in the project root (never commit this file — it is in `.gitignore`).

```env
# ── NextAuth ──────────────────────────────────────────────────────────────
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
NEXTAUTH_SECRET=your-random-32-byte-base64-secret

# Local dev: http://localhost:3000
# Production: https://majistic-2k26.vercel.app  (set this in Vercel dashboard)
NEXTAUTH_URL=http://localhost:3000

# ── Google OAuth ──────────────────────────────────────────────────────────
# Get from: https://console.cloud.google.com → APIs & Services → Credentials
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# ── Database (PostgreSQL) ─────────────────────────────────────────────────
# Prisma connection string — local or Neon / Supabase / Railway for production
DATABASE_URL=postgresql://user:password@localhost:5432/majistic

# ── Razorpay ──────────────────────────────────────────────────────────────
# Get from: https://dashboard.razorpay.com → Settings → API Keys
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-razorpay-secret

# ── AWS SES (Email) ───────────────────────────────────────────────────────
# IAM user with ses:SendEmail and ses:SendRawEmail permissions
AWS_SES_REGION=ap-south-1
AWS_SES_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SES_SECRET_ACCESS_KEY=your-aws-secret-access-key
SES_FROM_EMAIL=noreply@yourdomain.com

# ── Cloudflare Turnstile (Bot protection) ─────────────────────────────────
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your-turnstile-site-key
TURNSTILE_SECRET_KEY=your-turnstile-secret-key
```

**Generating `NEXTAUTH_SECRET`** (run once, paste the output):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> **Vercel deployment:** Add all variables in **Vercel → Project → Settings → Environment Variables**. Set `NEXTAUTH_URL` to `https://majistic-2k26.vercel.app`. After adding or changing any variable, trigger a **Redeploy** from the Vercel dashboard.

---

## Google OAuth Setup

Google OAuth must be configured for both local development and production.

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project (if you haven't already)
3. Navigate to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client ID** → Web application
5. Under **Authorized JavaScript origins**, add:
   ```
   http://localhost:3000
   https://majistic-2k26.vercel.app
   ```
6. Under **Authorized redirect URIs**, add:
   ```
   http://localhost:3000/api/auth/callback/google
   https://majistic-2k26.vercel.app/api/auth/callback/google
   ```
7. Copy the **Client ID** and **Client Secret** into your `.env.local` and Vercel environment variables.

> Both the JavaScript origin **and** the redirect URI must be present — missing the origin is a common cause of production auth errors even when the redirect URI is correctly set.

---

## Project Structure

```
majistic-2k26/
├── public/
│   ├── favicon.ico
│   ├── t-shirt.png              
│   └── images/
│       ├── artists/             
│       └── events/             
│
├── prisma/
│   └── schema.prisma            
│
├── src/
│   ├── app/                     
│   │   ├── layout.tsx           
│   │   ├── globals.css          
│   │   ├── page.tsx             
│   │   ├── about/page.tsx
│   │   ├── archive/page.tsx
│   │   ├── committee/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── events/page.tsx      
│   │   ├── merch/page.tsx      
│   │   ├── status/page.tsx     
│   │   ├── tickets/page.tsx    
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── registration/route.ts    
│   │       ├── status/route.ts          
│   │       ├── payment/
│   │       │   ├── create-order/route.ts  
│   │       │   └── verify/route.ts       
│   │       ├── merch/order/route.ts       
│   │       ├── ticket/route.ts           
│   │       ├── checkin/route.ts           
│   │       └── verify-turnstile/route.ts  
│   │
│   ├── components/
│   │   ├── home/               # Sections only used on the home page
│   │   │   ├── HeroSection.tsx
│   │   │   ├── EventsSection.tsx
│   │   │   ├── ArtistsSection.tsx
│   │   │   ├── GallerySection.tsx
│   │   │   ├── ScheduleSection.tsx
│   │   │   └── SponsorsSection.tsx
│   │   ├── layout/             
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── about/
│   │   │   ├── CountUpStat.tsx
│   │   │   └── MotionHighlightCard.tsx
│   │   ├── providers/
│   │   │   └── SessionProvider.tsx
│   │   ├── shared/
│   │   │   └── SectionHeader.tsx
│   │   └── ui/
│   │       ├── AuthModal.tsx
│   │       ├── AuthCallbackToast.tsx
│   │       ├── Button.tsx
│   │       ├── CustomCursor.tsx
│   │       ├── Marquee.tsx
│   │       └── ScrollReveal.tsx
│   │
│   ├── emails/                  # React Email templates
│   │   ├── RegistrationEmail.tsx
│   │   └── TicketEmail.tsx
│   │
│   └── lib/
│       ├── auth.ts              # NextAuth options
│       ├── prisma.ts            # Prisma client singleton
│       ├── ses.ts               # AWS SES email helpers
│       ├── ticket.ts            # QR generation + ticket email logic
│       ├── utils.ts             # cn() helper
│       └── data/                # Static content — never hardcode in components
│           ├── artists.ts
│           ├── committee.ts
│           ├── events.ts
│           ├── merchandise.ts
│           ├── schedule.ts
│           └── sponsors.ts
│
├── admin/                       # Separate Next.js app for organiser admin panel
│   └── app/
│       ├── registrations/page.tsx
│       ├── tickets/page.tsx
│       ├── merch/page.tsx
│       └── settings/page.tsx
│
├── .env.local                   # Local secrets — never commit
├── next.config.ts
├── vercel.json
├── tsconfig.json
└── postcss.config.mjs
```

---

## Pages Overview

| Route        | File                        | Description                                              |
| ------------ | --------------------------- | -------------------------------------------------------- |
| `/`          | `app/page.tsx`              | Home: Hero, Events, Artists, Gallery, Schedule, Sponsors |
| `/about`     | `app/about/page.tsx`        | Fest overview, stats, college info                       |
| `/events`    | `app/events/page.tsx`       | Full events listing                                      |
| `/tickets`   | `app/tickets/page.tsx`      | Ticket purchase with Razorpay — auth-gated               |
| `/merch`     | `app/merch/page.tsx`        | Merchandise shop with Razorpay checkout — auth-gated     |
| `/status`    | `app/status/page.tsx`       | Registration & payment journey tracker — auth-gated      |
| `/committee` | `app/committee/page.tsx`    | Organizing committee members                             |
| `/archive`   | `app/archive/page.tsx`      | Previous editions gallery                                |
| `/contact`   | `app/contact/page.tsx`      | Contact details and map                                  |
| `/privacy`   | `app/privacy/page.tsx`      | Privacy policy                                           |
| `/terms`     | `app/terms/page.tsx`        | Terms and conditions                                     |

---

## Authentication System

The site uses **NextAuth v4 with Google OAuth only**. No passwords.

### How it works

1. User clicks "Sign In" on any auth-gated page → `AuthModal` opens
2. User clicks "Continue with Google" → redirected to Google
3. After Google consent, redirected back to `/api/auth/callback/google`
4. NextAuth creates a **JWT session** (no database required)
5. `AuthCallbackToast` reads the URL params and shows a success/error toast
6. Auth-gated pages read `sessionStorage` flags to auto-advance the flow

### Auth-gated pages pattern

All three transactional pages (`/register`, `/tickets`, `/merch`) follow the same flow:

```tsx
// 1. User selects something (event / plan / item)
sessionStorage.setItem("selected_key", JSON.stringify(value));
sessionStorage.setItem("advance_after_auth", "1");

// 2. If not signed in → show AuthModal
if (!session?.user) {
  setShowAuth(true);
  return;
}

// 3. Page mounts → check flags → auto advance
useEffect(() => {
  if (session?.user && sessionStorage.getItem("advance_after_auth") === "1") {
    sessionStorage.removeItem("advance_after_auth");
    // restore selection and move to checkout step
  }
}, [session]);
```

### Locked fields from Google account

When a user is signed in via Google, the `name` and `email` fields in checkout forms are **automatically pre-filled and locked** to prevent accidental edits:

```tsx
{ key: "name",  ..., locked: !!session?.user },
{ key: "email", ..., locked: !!session?.user },
{ key: "phone", ..., locked: false },   // always editable

// In the JSX:
readOnly={locked}
onChange={locked ? undefined : (e) => setForm(...)}
className={cn(
  "w-full border-2 rounded-xl ...",
  locked
    ? "bg-navy/5 border-navy/10 text-navy/60 cursor-default select-all"
    : "bg-cream border-navy/20 focus:border-lime"
)}
```

### Key auth files

| File                                           | Purpose                                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/lib/auth.ts`                              | NextAuth options: Google provider, JWT strategy, secure cookies in production |
| `src/app/api/auth/[...nextauth]/route.ts`      | NextAuth API route handler                                                    |
| `src/components/ui/AuthModal.tsx`              | Sign-in modal with loading state and Gmail tip                                |
| `src/components/ui/AuthCallbackToast.tsx`      | Reads `?authSuccess=1` / `?authError=...` after OAuth redirect                |
| `src/components/providers/SessionProvider.tsx` | Wraps app in `<SessionProvider>` for `useSession()` access                    |

---

## Color Palette

Defined in `src/app/globals.css` under `@theme` (Tailwind v4 design tokens). Use the token names directly as Tailwind utility classes.

| Token       | Hex       | Role                                       |
| ----------- | --------- | ------------------------------------------ |
| `cream`     | `#F5F0E8` | Site background, cards, light sections     |
| `navy`      | `#1A1A2E` | Primary text, borders, buttons, logo bg    |
| `charcoal`  | `#2D2D2D` | Body text                                  |
| `lime`      | `#FF6B2B` | Primary accent — CTAs, highlights, shadows |
| `lime-dark` | `#E85218` | Hover state for the lime accent            |
| `electric`  | `#FFD700` | Secondary accent — gold/yellow highlights  |
| `yellow`    | `#FFD700` | Alias for electric                         |
| `orange`    | `#FF8C42` | Tertiary warm accent                       |
| `pink`      | `#FF3CAC` | Vivid accent — gradients, artist cards     |
| `blue`      | `#3B82F6` | Info and link accents                      |

> Note: The token named `lime` is burnt orange (`#FF6B2B`), not green. This name is intentional and consistent throughout the codebase — do not rename it.

Usage examples:

```tsx
<div className="bg-cream text-navy border-2 border-navy">
<div className="bg-lime text-white hover:bg-lime-dark">
<div className="text-electric font-bold">
```

---

## Typography

Three font families loaded via `next/font/google` in `layout.tsx`. CSS variables are injected on the `<html>` element.

| Font Family | CSS Variable     | Tailwind Utility | Used For                              |
| ----------- | ---------------- | ---------------- | ------------------------------------- |
| Baloo 2     | `--font-baloo`   | `font-display`   | Headings, section titles, nav links   |
| Caveat      | `--font-caveat`  | `font-script`    | Logo wordmark, decorative script text |
| DM Sans     | `--font-dm-sans` | `font-body`      | Body copy, paragraphs, labels         |

Examples:

```tsx
<h2 className="font-display font-extrabold text-4xl text-navy">Section Title</h2>

<span style={{ fontFamily: "var(--font-caveat)", fontSize: "2.8rem", fontWeight: 700 }}>
  maJIStic
</span>

<p className="font-body text-charcoal leading-relaxed">Description text.</p>
```

---

## Design System

### CSS Utility Classes (globals.css)

**Cards**

```css
.festival-card
```

White background, 2px navy border, 6px hard navy shadow. Hover state lifts with an orange shadow.

**Text Effects**

| Class                 | Effect                                                |
| --------------------- | ----------------------------------------------------- |
| `.text-gradient-lime` | Orange-to-yellow gradient fill                        |
| `.text-gradient-fire` | Yellow → orange → pink gradient fill                  |
| `.text-stroke`        | Transparent fill with 2px navy outline                |
| `.text-stroke-white`  | Transparent fill with 2px white outline               |
| `.text-sticker`       | Navy fill, thick white outline — stamp/sticker effect |
| `.underline-scribble` | Solid orange bar underline positioned below element   |

**Navigation**

```css
.nav-link
```

Adds an animated orange underline that expands from left on hover.

**Tag / Badge**

```css
.tag-pill
```

Uppercase pill shape with border. Color it with Tailwind: `text-lime border-lime`.

**Animations**

| Class                | Effect                                 |
| -------------------- | -------------------------------------- |
| `.animate-marquee`   | Continuous left-scrolling marquee loop |
| `.animate-float`     | Gentle vertical float (4s loop)        |
| `.animate-spin-slow` | Slow 12s continuous rotation           |
| `.scrollbar-hide`    | Hide scrollbar for carousel containers |

---

### Hard Shadow Convention

The site uses a flat brutalist hard-shadow style consistently across cards, buttons and embeds.

```
Default:      border-2 border-navy  shadow-[6px_6px_0px_#1A1A2E]
Accent:       border-2 border-navy  shadow-[8px_8px_0_#FF6B2B]
Hover lift:   hover:shadow-[10px_10px_0_#FF6B2B]  hover:translate-x-[-2px] hover:translate-y-[-2px]
```

Always pair a hard shadow with a matching solid border.

---

## Framer Motion Patterns

All components using Framer Motion must have `"use client"` as the first line.

**ScrollReveal wrapper** — simplest option for fade-up on scroll:

```tsx
import { ScrollReveal } from "@/components/ui/ScrollReveal";

<ScrollReveal delay={0.15}>
  <SectionHeader ... />
</ScrollReveal>
```

**Direct whileInView** — use when you need more control:

```tsx
<motion.div
  initial={{ opacity: 0, y: 40 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-60px" }}
  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
>
```

**Staggered children** — use `custom={i}` with variants:

```tsx
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

<motion.div
  custom={i}
  variants={fadeUp}
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true }}
>
```

**Standard easing curve** used throughout the site:

```ts
ease: [0.22, 1, 0.36, 1];
```

---

## SectionHeader Component

Use for every section heading to keep typography consistent across pages.

```tsx
import { SectionHeader } from "@/components/shared/SectionHeader";

<SectionHeader
  eyebrow="Glimpses" // small all-caps label above the title
  title="Previous Years'" // main heading rendered in navy
  titleHighlight="Memories" // word(s) within the title shown in accent color
  subtitle="Optional subtext." // rendered in charcoal below the title
/>;
```

---

## Adding a New Page

1. Create `src/app/<route>/page.tsx` and export a default component.
2. Add the route to `navLinks` in `src/components/layout/Navbar.tsx`.
3. Navbar and Footer are global — **do not** add them inside page files.
4. Wrap content sections in `<ScrollReveal>` for consistent entrance animations.
5. If the page needs auth, follow the auth-gated pages pattern described above.

---

## Adding Gallery Images

The gallery uses color gradient placeholders. To swap in real images:

1. Add photos to `public/gallery/`.
2. In `GallerySection.tsx`, replace the gradient `div` for a card with:

```tsx
import Image from "next/image";

<Image
  src="/gallery/photo-1.jpg"
  alt="Group Photo 2025"
  fill
  className="object-cover"
/>;
```

Keep varying the `w` and `h` values across rows to maintain the size-varied layout.

---

## Deployment (Vercel)

The site is deployed at [https://majistic-2k26.vercel.app](https://majistic-2k26.vercel.app).

### First-time deploy

1. Push the repository to GitHub.
2. Import at [vercel.com/new](https://vercel.com/new) — Next.js auto-detected.
3. Before deploying, add all environment variables (see below).
4. Click **Deploy**.

### Environment variables in Vercel

Go to **Vercel → Project → Settings → Environment Variables** and set:

| Variable               | Value                                                      |
| ---------------------- | ---------------------------------------------------------- |
| `NEXTAUTH_SECRET`      | Random 32-byte base64 string (generate from command below) |
| `NEXTAUTH_URL`         | `https://majistic-2k26.vercel.app`                         |
| `GOOGLE_CLIENT_ID`     | From Google Cloud Console                                  |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console                                  |

```bash
# Generate NEXTAUTH_SECRET (run locally, paste output into Vercel)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> After adding or changing any environment variable in Vercel, go to **Deployments → ⋯ → Redeploy** to apply changes. Vercel does **not** automatically apply new env vars to existing deployments.

### Build configuration (vercel.json)

Already configured in `vercel.json`:

- `npm run build` → `.next` output
- Long-lived cache headers for all static assets
- Security headers (`X-Frame-Options`, `X-Content-Type-Options`, etc.)

---

## Code Conventions

- **`"use client"` directive** — Required as the very first line in any file that uses `useState`, `useEffect`, Framer Motion, event handlers, or any browser API. Default to Server Components for static/layout files.

- **`cn()` for class names** — Always use `cn()` from `@/lib/utils` for conditional or merged Tailwind classes:

  ```tsx
  import { cn } from "@/lib/utils";
  <div className={cn("base-class", condition && "extra-class")} />;
  ```

- **Static data in `lib/data/`** — Never hardcode arrays of events, artists, sponsors, committee members, etc. inside component files. All such data lives in `src/lib/data/`.

- **Custom cursor** — The native OS cursor is hidden on `pointer: fine` devices (mouse/trackpad) via CSS in `globals.css`. The `<CustomCursor>` component renders a macOS-style animated SVG cursor. Touch/mobile devices always see the native cursor.

- **Hex values in inline styles** — When you must use `style={{ color: "..." }}`, use hex values from the palette table — not arbitrary values. Prefer Tailwind utilities over inline styles wherever possible.

- **Hard shadow convention** — Use the brutalist flat shadow pattern consistently:

  ```
  Default:    border-2 border-navy  shadow-[6px_6px_0px_#1A1A2E]
  Accent:     border-2 border-navy  shadow-[8px_8px_0_#FF6B2B]
  Hover lift: hover:shadow-[10px_10px_0_#FF6B2B] hover:-translate-x-0.5 hover:-translate-y-0.5
  ```

- **`.festival-card`** — The primary card class. Use it for all full-card containers: white background, 2px navy border, 6px hard navy shadow.

- **TypeScript** — Avoid `any`. Use proper types or `Record<string, string>` over index signatures where needed.
