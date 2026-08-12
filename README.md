# Hygienic Waste Management — Tender Portal

Internal role-based portal for [Hygienic Waste Management](https://www.hygienicwastemanagement.com/) that syncs **waste-management–related tenders** from [PPRA EPMS Active Tenders](https://epms.ppra.gov.pk/public/tenders/active-tenders).

## Brand colors (from company site)

| Token | Hex | Use |
| --- | --- | --- |
| Theme green | `#3A9E1E` | Primary actions, active nav |
| Dark green | `#003121` / `#022D1F` | Sidebar / hero |
| Navy | `#0E1D40` | Titles, secondary buttons |
| Mint | `#ECFEF4` | Soft surfaces |
| Text | `#101A30` | Body copy |

Fonts: **Fraunces** (display) + **Poppins** (UI) — matching the public site stack.

## Portals / roles

| Role | Portal focus |
| --- | --- |
| **ADMIN** | Full access, user management, sync, all pipelines |
| **MARKETING** | Hot leads, keyword sync, opportunity qualification |
| **OPERATIONS** | Cleaning/waste delivery view, won work |
| **FINANCE** | Bid fee / security review desk |
| **BID_TEAM** | Proposal pipeline and assignments |

## Quick start

```bash
cd hwm-tender-portal
npm install
npx prisma migrate dev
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

## PPRA sync

From Dashboard / Tenders / Marketing, click **Sync Waste Tenders**.

The sync queries PPRA with keywords such as:

`waste`, `solid waste`, `cleaning`, `disposal`, `recycling`, `sewerage`, `hygienic`, `sanitary`, `janitorial`, `housekeeping`, and related terms.

Results are de-duplicated by tender number, scored for relevance, and stored locally for filtering, assignment, notes, and pipeline tracking.

> Sync depends on PPRA EPMS being reachable from your network. Be respectful of their servers — the portal spaces keyword requests.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- NextAuth (credentials) + Prisma + SQLite
- Cheerio HTML parser for PPRA listings
