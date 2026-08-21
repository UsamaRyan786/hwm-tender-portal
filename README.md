# Hygienic Waste Management — Company Portal

Internal **company management portal** for [Hygienic Waste Management](https://www.hygienicwastemanagement.com/). It syncs waste-related tenders from [PPRA EPMS Active Tenders](https://epms.ppra.gov.pk/public/tenders/active-tenders) and runs the full operating loop: discover → qualify → bid → fund → deliver → close — including **employee payroll and expenses**.

Formal project document: [`docs/HWM_Tender_Portal_Project_Document.docx`](docs/HWM_Tender_Portal_Project_Document.docx)

## Company operating flow

| Stage | Owner | What happens |
| --- | --- | --- |
| **1. Discover** | Marketing | Sync PPRA waste/cleaning tenders, score relevance |
| **2. Qualify** | Marketing + Admin | Hot leads, assign owners, mark INTERESTED |
| **3. Bid** | Bid Team | Prepare proposals, BIDDING → SUBMITTED |
| **4. Fund & Control** | Finance | Bid fees/securities, salaries, payroll, expenses |
| **5. Deliver** | Operations | Won work → projects / field delivery |
| **6. Close** | Admin | Complete projects, release securities, improve process |

## Brand colors (from company site)

| Token | Hex | Use |
| --- | --- | --- |
| Theme green | `#3A9E1E` | Primary actions, active nav |
| Dark green | `#003121` / `#022D1F` | Sidebar / hero |
| Navy | `#0E1D40` | Titles, secondary buttons |
| Mint | `#ECFEF4` | Soft surfaces |
| Text | `#101A30` | Body copy |

Fonts: **Fraunces** (display) + **Poppins** (UI).

## Roles & portals

| Role | Focus |
| --- | --- |
| **ADMIN** | Full loop, employees, finance, ops, marketing, sync |
| **MARKETING** | Discover / qualify, hot leads, opportunity pipeline |
| **BID_TEAM** | Bid preparation and pipeline work |
| **FINANCE** | Finance Hub: fees, salary register, payroll, expense approvals |
| **OPERATIONS** | Delivery desk for won / active jobs + projects |

All roles also get **Dashboard**, **Tenders**, **Projects**, and **My Expenses**.

### Auth & employees

- Public **Admin signup** at `/signup` (first admin free; later needs `ADMIN_SIGNUP_CODE`).
- **Admin** adds employees under **Employees** (role, manager, phone, starting salary).
- Welcome email: login link + temporary password → forced `/change-password`.
- **Forgot password**: email verification code → phone OTP → new password.

### Finance (employee-linked)

**Finance Hub** (`/finance` — Admin & Finance):

1. Overview — salary liability, payroll totals, pending expenses/fees  
2. Bid fees & securities — amounts + status per tender  
3. Employee salaries — basic, allowances, deductions, bank details  
4. Payroll run — generate monthly drafts → approve → mark paid  
5. Expense approvals — approve / reject / mark paid  

**My Expenses** (`/expenses` — every employee): submit claims (fuel, travel, site supplies, bid documents, etc.).

### Email & SMS (optional)

Without SMTP/Twilio, welcome emails and OTP codes print in the **server console**.

```
SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / SMTP_FROM
TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER
```

See `.env.example`.

### Tender details in-portal

Tender detail loads PPRA fields (organization, contacts, dates, financials, documents) plus pipeline, notes, assignment, and finance controls.

## Quick start

```bash
cd hwm-tender-portal
npm install
# MongoDB running; configure .env from .env.example
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@hygienicwastemanagement.com` | `admin123` |
| Marketing | `marketing@hygienicwastemanagement.com` | `market123` |
| Operations | `ops@hygienicwastemanagement.com` | `ops12345` |
| Finance | `finance@hygienicwastemanagement.com` | `finance123` |
| Bid Team | `bids@hygienicwastemanagement.com` | `bids1234` |

Seed includes demo **salary profiles** and a sample project (*Garden Town Waste Collection Pilot*).

## PPRA sync

From Dashboard / Tenders / Marketing: **Sync Waste Tenders**.

Keywords include: `waste`, `solid waste`, `cleaning`, `disposal`, `recycling`, `sewerage`, `hygienic`, `sanitary`, `janitorial`, `housekeeping`, and related terms.

Results are de-duplicated by tender number, scored, and stored for filtering, assignment, notes, and pipeline tracking.

> Be respectful of PPRA servers — the portal spaces keyword requests.

### Tender pipeline

`NEW → REVIEWING → INTERESTED → BIDDING → SUBMITTED → WON | LOST | SKIPPED`

## Database (MongoDB)

```
MONGODB_URI=mongodb://localhost:27017/hwm_tender_portal
```

Collections: `users`, `tenders`, `synclogs`, `projects`, `verificationcodes`, `payrollrecords`, `expenseclaims`

```bash
npm run db:seed
```

### Key user / finance fields

- Employee: `employmentType`, `basicSalary`, `allowances`, `deductionsFixed`, `bankName`, `bankAccountLast4`, …
- Tender finance: `bidFeeAmount`, `bidFeeStatus`, `bidSecurityAmount`, `bidSecurityStatus`, …
- Payroll: monthly records per employee (`DRAFT` → `APPROVED` → `PAID`)
- Expenses: claims with `PENDING` → `APPROVED` / `REJECTED` → `PAID`

## Main routes

| Route | Purpose |
| --- | --- |
| `/dashboard` | KPIs + company flow strip |
| `/tenders`, `/tenders/[id]` | Tender list & detail |
| `/pipeline` | Role-filtered bid board |
| `/marketing` | Discover & qualify |
| `/finance` | Finance Hub |
| `/operations` | Delivery desk |
| `/projects` | Delivery / internal projects |
| `/employees` | Org hierarchy + salary on create |
| `/expenses` | Employee expense claims |
| `/login`, `/signup`, `/forgot-password`, `/change-password` | Auth |

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- NextAuth (credentials) + Mongoose + MongoDB
- Cheerio (PPRA HTML), nodemailer (email), Twilio (optional SMS)

## Regenerate Word document

```bash
py -3 scripts/generate-project-doc.py
```

Output: `docs/HWM_Tender_Portal_Project_Document.docx`
