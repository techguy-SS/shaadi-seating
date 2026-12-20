# Shaadi Seating

A wedding seating web app. Guests look up their table by typing their name, and hosts manage the seating plan from a password-protected admin panel.

Built for **Winter Hacks 2026** (problem: *Shaadi Seating Solver*): seat 400 guests at a winter wedding, keep grandparents away from the draught, leave space for wheelchairs, keep two uncles at separate tables, and handle last-minute RSVPs.

Built with React, TypeScript and Vite on AWS: **Amplify** (hosting), **Cognito** (host login), **API Gateway**, **Lambda**, **DynamoDB** and **SNS**.

**Live demo:** https://main.deknmyyod0suu.amplifyapp.com/

## How it runs on AWS

```
Guest / Host browser (React app on AWS Amplify)
        |
        |  Host requests carry a Cognito ID token
        v
API Gateway (HTTP API, JWT authorizer = Cognito)
   GET  /seat    public: a guest looks up their own seat (no phone numbers returned)
   GET  /plan    host only: load the saved plan
   PUT  /plan    host only: save the plan
   POST /notify  host only: send seat details by SMS
        |
        v
Lambda (seatingApi)  --->  DynamoDB (the seating plan)
        |
        +-------------->  SNS (SMS to each family's head)
```

| Service | What it does here |
| --- | --- |
| AWS Amplify | Hosts the website and redeploys on every push to GitHub |
| Amazon Cognito | Host sign-in. Self sign-up is off, so only an account created by the owner can log in |
| Amazon API Gateway | Public guest lookup, and host-only routes protected by a Cognito JWT authorizer |
| AWS Lambda | The backend: saves and loads the plan, serves guest lookups, sends notifications |
| Amazon DynamoDB | Stores the seating plan, so a guest on any phone sees the same answer |
| Amazon SNS | Sends each family their table and seat numbers by SMS |

The Lambda source is in [`backend/seatingApi.mjs`](backend/seatingApi.mjs).

## Features

**For guests**
- Search by name or family name to find your table and seat numbers
- See your table highlighted on a map of the hall
- Hindi and English welcome text with a wedding-themed design

**For hosts (admin panel)**
- Sign in securely with AWS Cognito (first login prompts you to set a new password)
- Upload a guest list as a CSV and have families seated automatically
- Download a sample CSV to see the expected format
- Handle late arrivals and changes: add a family, edit headcount, or cancel
- View the hall layout, seat stats, and who is at each table
- Send each family their seat details by SMS (AWS SNS), with a test-SMS option first
- Every change is saved to the cloud automatically

## How seating works

Families are placed automatically by priority, using these rules:

- **Table size:** 10 seats per table. A wheelchair user takes one extra seat.
- **Wheelchair access:** families with wheelchair users go only to accessible tables.
- **Seniors:** families with seniors are never placed at draughty tables (the coldest few).
- **Keep apart:** a family can list others to be seated at a different table. The rule works in both directions.
- **Warmth:** the warmest table that fits is chosen first (table 1 is the warmest).
- **Late arrivals:** some whole tables are held back for late guests, and late families are placed there first.

Families that need wheelchair access, have seniors, or have keep-apart rules are seated first.

## Guest list CSV format

```csv
family,people,seniors,wheelchairs,phone,keep_apart
Sharma,4,1,0,5550000001,
Verma,2,0,0,5550000002,Gupta
Gupta,3,1,1,5550000003,Verma
```

| Column | Meaning |
| --- | --- |
| `family` | Family name (must be unique) |
| `people` | Total number of people (1 or more) |
| `seniors` | How many are seniors |
| `wheelchairs` | How many use wheelchairs |
| `phone` | 10-digit Indian number (becomes `+91…`) or a full number with country code |
| `keep_apart` | Families to seat elsewhere, separated by `;` |

The upload reports any problem rows (missing names, duplicates, bad phone numbers, families too big for one table, unknown keep-apart names).

## Tech stack

- React 19 + TypeScript
- Vite
- AWS Amplify, Cognito, API Gateway, Lambda, DynamoDB, SNS
- Oxlint

## Getting started

You need Node.js and npm.

```bash
git clone https://github.com/techguy-SS/shaadi-seating.git
cd shaadi-seating
npm install
npm run dev
```

Then open the local URL that Vite prints (usually http://localhost:5173).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

## Configuration

**Venue settings** are in `src/config.ts`:

```ts
export const TABLES = 40;      // maximum number of tables
export const LATE_SEATS = 20;  // seats held for late arrivals (whole tables)
```

**AWS settings** are in two files:

- `src/aws.ts`: your Cognito User Pool ID and App Client ID
- `src/api.ts`: your API Gateway invoke URL (`API_URL`)

To use your own AWS account, replace these values with your own. The Cognito user pool should have MFA turned off, since the login screen does not support extra sign-in steps.

## Backend API

The frontend expects an API Gateway with these routes:

| Route | Access | Purpose |
| --- | --- | --- |
| `GET /seat?name=` | Public | Guest seat lookup |
| `GET /plan` | Host (Cognito token) | Load the saved seating plan |
| `PUT /plan` | Host (Cognito token) | Save the seating plan |
| `POST /notify` | Host (Cognito token) | Send test or real SMS messages via SNS |

Host routes receive the signed-in host's Cognito ID token as a `Bearer` token.

If `API_URL` is left as a placeholder, the app falls back to searching the plan in memory, which is handy for local testing.

## Project structure

```
src/
  App.tsx          Main app: guest search, admin switch, saving
  HostPanel.tsx    Admin panel: CSV upload, late arrivals, SMS
  Hall.tsx         Hall layout and table map
  Login.tsx        Cognito sign-in form
  seat.ts          Seating rules, allocation and CSV parsing
  rows.ts          Seat range helpers
  api.ts           API Gateway calls
  aws.ts           Amplify/Cognito setup
  config.ts        Venue settings
  theme.ts         Styles
  ornaments.tsx    Decorative SVG elements
```

## Known limitations

- The seating algorithm runs in the browser. Lambda stores the plan, serves guest lookups and sends the messages, but it does not allocate seats.
- There is one saved plan and one host account. If two hosts edit at once, the last save wins.
- SMS delivery to Indian numbers depends on the AWS SNS sandbox and carrier rules (sender-ID registration is needed for reliable delivery), so a test message may not always arrive.
- Seat numbers at a table can shift when a family shrinks or cancels, so affected families may need a new message.
- The Lambda runs under a broad execution role for the hackathon. A production version would use a narrow role limited to the one table and SNS publishing.
- All guest data in the demo is fake.

## AI tools used

Claude (Anthropic) was used as an AI coding assistant for parts of the code, the visual design and debugging. I reviewed, tested and deployed the result myself.
