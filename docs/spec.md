# Spec: the Accountable MVP

This spec turns `docs/intent.md` into requirements and a design. The intent wins if the two disagree. The stack is in `docs/TECH_STACK.md`, and the look follows the `brand` skill (`.claude/skills/brand`).

## Concerns

Things that were unclear or in tension, and the decision this spec takes. Each can be changed before building starts.

1. **Fonts need the internet.** The brand uses Google Fonts, but the app must work offline. Decision: bundle the three fonts with the app through the `@fontsource` npm packages instead of loading them from Google.
2. **Six stages, five brand colors.** The brand gives five colors in order for side-by-side items, and Raspberry also means "alert". Decision: Won is Sea Green and Lost is Raspberry, since they carry meaning. The four open stages use Slate (a Midnight tint), Cerulean, Marigold and Coral, in that order. Late deals and overdue follow-ups also use Raspberry, always with a text label ("Late", "Overdue") so they can't be confused with Lost.
3. **Sea Green and Marigold are too light for text on white.** Decision: darker text versions, Sea Green Ink `#03855F` and Marigold Ink `#9A6B00` (both about 4.6:1 contrast on white). Fills keep the brand colors with Midnight text.
4. **`docs/BRAND.md` is deleted** in the working tree. The `brand` skill is the source of truth, and the intent now points to it.
5. **Deleting a contact can remove a deal's history**, because an activity linked to both a contact and a deal goes when either is deleted. That's what the intent asks for. The delete dialog says how many activities on other records will go too, so it's never a surprise.
6. **Stage-change entries aren't one of the three activity types.** Decision: they're a fourth, system-only type (`stage_change`). They show in timelines and recent activity, can't be edited or deleted by hand, and go when their deal is deleted.
7. **"How much value reaches each stage" in the funnel.** Decision: for each open stage and Won, the funnel shows the total value of deals currently at that stage or past it. Lost deals are left out, because the funnel shows how far deals that are still alive or won have got.
8. **Probability of Won and Lost deals.** Decision: fixed at 100% and 0%. It can only be set by hand on open deals.
9. **What "today" means.** Late deals, overdue follow-ups and close dates all use the date on the user's computer, in its local time zone. Dates without times (close date, follow-up date) are stored as plain `YYYY-MM-DD` dates.
10. **Sample data goes stale.** Dates in the sample data are generated relative to the day it's seeded, so a fresh seed always has recent wins, upcoming close dates and overdue follow-ups. Data seeded months ago will look older, and `npm run seed` refreshes it.
11. **5,000 rows and table search.** Decision: each list endpoint returns all its rows and the table searches and sorts in the browser. That's well within limits at 5,000 rows and keeps every keystroke instant. Server-side paging can come later if needed.

## Requirements

Numbered so tests and status updates can refer to them. "Must" items are needed for the MVP to be called done.

### General

- **R1** One command, `npm run dev`, starts the backend and frontend on Mac, Linux and Windows. The terminal prints the address to open. Opening it lands on the Dashboard.
- **R2** The app works with no internet connection, including fonts and icons.
- **R3** Every change is saved to the SQLite database straight away, and is still there after a browser refresh and after a restart.
- **R4** `npm run seed` replaces all data with fresh sample data. A new, empty database is seeded automatically on first start.
- **R5** Light mode only, designed for laptop and desktop screens 1280px wide and up. It stays usable down to 1024px.
- **R6** Every screen loads and responds within about a second with 5,000 records in each table.
- **R7** No errors or warnings in the browser console during normal use.
- **R8** Money is always shown with its currency, as `$12,500` in tables and cards and `US$` in totals where the currency isn't otherwise clear. Values are whole US dollars.

### Tables (Organizations, Contacts, Deals)

- **R10** Each table has a search box that filters rows as you type, across the visible text columns, ignoring case.
- **R11** Clicking a column heading sorts by it, clicking again reverses the order. The current sort is shown by an arrow in the heading.
- **R12** An "Add" button opens a form to create a record. Each row has Edit and Delete actions. Clicking a row opens the record's page.
- **R13** Delete always asks first, in a dialog that names the record and says what happens to linked records, with counts (for example "Acme's 4 contacts and 2 deals will be kept, with no organization").
- **R14** Forms check their input and show a message next to the field at fault. Required fields are marked.
- **R15** Tables show an empty state with an "Add" button when there are no records, and a "No matches" message when the search finds nothing.

### Records

- **R20 Organization**: name (required, unique ignoring case), website, industry (chosen from a fixed list, or Other), notes.
- **R21 Contact**: first name (required), last name, email (valid format if given), phone, job title, organization (optional), status: Lead, Qualified or Customer (required, default Lead).
- **R22 Deal**: name (required), organization (required), main contact (optional, and if set must belong to the deal's organization or have none), stage (required, default New), value in US dollars (required, whole number, 0 or more), probability of close (0 to 100), close date (required).
- **R23** Default probabilities: New 10%, Qualified 25%, Proposal 50%, Negotiation 75%, Won 100%, Lost 0%. A new deal takes its stage's probability. When a deal's stage changes, by drag or by form, it takes the new stage's probability, replacing any value set by hand. A probability can be set by hand only on open deals.
- **R24** When a deal moves to Won or Lost, its close date becomes today. It can be edited afterwards. Moving a deal from Won or Lost back to an open stage leaves the close date as it is.
- **R25** A deal is late when its stage is open (not Won or Lost) and its close date is before today.
- **R26 Activity**: type (Note, Call or Email), contact, deal, or both (at least one), description (required), when it happened (date and time, default now), follow-up date (optional), done (only when there's a follow-up date).

### Deleting

- **R30** Deleting an organization keeps its contacts and deals, with no organization. Because a deal needs an organization, those deals show "No organization" and must be given one the next time they're edited.
- **R31** Deleting a contact deletes its activities, including ones also linked to a deal. Deals with that main contact keep going with none.
- **R32** Deleting a deal deletes its activities, including ones also linked to a contact, and its stage-change entries.
- **R33** Deleting an activity asks first. Stage-change entries can't be deleted by hand.

### Timelines and activities

- **R40** Contact and deal pages have a timeline of their activities and (for deals) stage changes, newest first. An activity linked to both shows on both.
- **R41** An organization's page shows a combined timeline of the activities on its contacts and deals, newest first, each entry saying which contact or deal it's on.
- **R42** From a contact or deal page, "Log activity" opens a form with that record already filled in. The other link can be added (for example the deal, when logging from a contact).
- **R43** Activities can be edited and deleted from any timeline they show on.
- **R44** Every stage change adds an entry "Moved from Proposal to Negotiation" to the deal's timeline and the dashboard's recent activity, dated when it happened.
- **R45** A follow-up can be marked done, or not done, from the dashboard or from any timeline. A done follow-up leaves the dashboard's task list.

### Contacts

- **R50** The contacts table has a status filter: All, Lead, Qualified, Customer, with a count on each. It combines with the search.
- **R51** A contact's page shows its details, its organization (linked), its deals as main contact, and its timeline.

### Deals

- **R55** The deals table shows name, organization, main contact, stage, value, probability, expected revenue and close date. Late deals show a "Late" badge and their close date in Raspberry.
- **R56** A deal's page shows its details, its organization and main contact (linked), expected revenue, and its timeline. The stage can be changed from the page.

### Pipeline

- **R60** A board with six columns: New, Qualified, Proposal, Negotiation, Won, Lost.
- **R61** Each card shows the deal name, organization, value, close date and probability. Late cards show a "Late" badge.
- **R62** Dragging a card to another column changes the deal's stage (with R23, R24, R44). Dragging within a column changes its place. A card can be dropped at any position in any column, and its position is saved, so it's in the same place after a refresh.
- **R63** The board header shows the number, total value and expected revenue of open deals. Each column header shows its own count, total value and expected revenue. All of them update as soon as a card is dropped, before the server replies. If the save fails the card goes back and a message says so.
- **R64** Each column has an "Add deal" button that opens the deal form with that stage set. The new deal goes at the top of the column.
- **R65** Clicking a card (without dragging) opens the deal's page.
- **R66** Dragging also works with the keyboard (focus a card, Space to pick up, arrows to move, Space to drop).

### Dashboard

- **R70** Four headline figures for the current month and overall: revenue won this month (with the change from last month), deals won this month, open pipeline value, and open expected revenue.
- **R71** A line chart of revenue won per month over the last 12 months, ending this month.
- **R72** A bar chart of deals won and lost per month over the same 12 months.
- **R73** A funnel of value by stage, as defined in Concern 7, from New to Won.
- **R74** A pipeline summary: one bar split by open stage, showing each stage's share of open value.
- **R75** Follow-ups: the not-done follow-ups, split into Overdue (before today) and Upcoming (today and the next 14 days), soonest first, each with a checkbox to mark it done and a link to its contact or deal.
- **R76** Recent activity: the latest 10 activities and stage changes across everything, each linked to its record.
- **R77** All figures come from the current data and reflect any change (a deal won, a follow-up added) the next time the dashboard is shown.

### Sample data

- **R80** About 15 organizations across at least 6 industries, 40 contacts at all three statuses (some with no organization), and 30 deals: at least 2 at each open stage, about 10 won and 4 lost spread over the past 12 months, several due to close in the next 3 months, and 3 or 4 late.
- **R81** About 80 activities across contacts and deals, of all three types, including stage-change entries consistent with each deal's stage, 3 or 4 overdue follow-ups, 4 or 5 due in the next two weeks, and some done.
- **R82** Names, companies and amounts look realistic and plausible together (a deal's value suits its company's size). No real companies or people.

## Design

### Architecture

```
browser  --HTTP/JSON-->  FastAPI (backend/)  --SQLAlchemy Core-->  SQLite file (data/accountable.db)
React + Vite (frontend/)
```

- `npm run dev` uses `concurrently` to run `uv run uvicorn` (port 8000) and Vite (port 5173). Vite proxies `/api` to the backend, so the browser only talks to one address.
- The database path comes from an environment variable (`ACCOUNTABLE_DB`), defaulting to `data/accountable.db`. Tests point it at their own file.
- On startup the backend creates the tables if missing and seeds the sample data if the database is new.
- `npm run seed` runs `uv run python -m backend.seed --reset`, which drops and recreates the tables and loads fresh sample data.

### Libraries

| Need | Library |
| --- | --- |
| Routing | React Router |
| Server data and caching | TanStack Query |
| Tables | TanStack Table |
| Charts | Recharts |
| Drag and drop | dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`) |
| Forms and validation | React Hook Form with Zod |
| Dialogs, menus, popovers | Radix UI primitives |
| Icons | Lucide React |
| Dates | date-fns |
| Fonts | `@fontsource/instrument-sans`, `@fontsource/instrument-serif`, `@fontsource/jetbrains-mono` |
| Run both servers | concurrently |
| Backend | FastAPI, SQLAlchemy Core, Pydantic, uvicorn |

Styling is plain CSS modules with design tokens as CSS variables, so the brand is set in one file.

### Data model

All tables have an integer `id` and `created_at` / `updated_at` timestamps (UTC).

**organizations**
| Column | Type | Notes |
| --- | --- | --- |
| name | text | required, unique ignoring case |
| website | text | nullable |
| industry | text | nullable |
| notes | text | nullable |

**contacts**
| Column | Type | Notes |
| --- | --- | --- |
| first_name | text | required |
| last_name | text | nullable |
| email | text | nullable |
| phone | text | nullable |
| job_title | text | nullable |
| organization_id | int | FK, nullable, ON DELETE SET NULL |
| status | text | `lead`, `qualified`, `customer` |

**deals**
| Column | Type | Notes |
| --- | --- | --- |
| name | text | required |
| organization_id | int | FK, nullable in the database (only after an org delete), required by the API; ON DELETE SET NULL |
| contact_id | int | FK, nullable, ON DELETE SET NULL |
| stage | text | `new`, `qualified`, `proposal`, `negotiation`, `won`, `lost` |
| value | int | whole US dollars, 0 or more |
| probability | int | 0 to 100 |
| close_date | date | expected or actual |
| position | real | order within its stage column, lower is higher up |

**activities**
| Column | Type | Notes |
| --- | --- | --- |
| type | text | `note`, `call`, `email`, `stage_change` |
| contact_id | int | FK, nullable, ON DELETE CASCADE |
| deal_id | int | FK, nullable, ON DELETE CASCADE |
| description | text | required; for stage changes, "Moved from Proposal to Negotiation" |
| occurred_at | datetime | when it happened |
| follow_up_date | date | nullable |
| follow_up_done | bool | default false |

A check constraint makes sure at least one of `contact_id` and `deal_id` is set. SQLite foreign keys are turned on for every connection (`PRAGMA foreign_keys = ON`), so the cascades work.

**Card order.** `position` is a fractional number. Dropping a card between two others gives it the midpoint of their positions; dropping at the top or bottom uses the neighbor's position minus or plus 1. If two neighbors get closer than 1e-6, the backend renumbers that column 1, 2, 3, and so on. This makes each move a single-row update.

### API

All under `/api`, JSON in and out. Errors return `{"detail": "..."}` with a 4xx code; validation errors say which field.

| Method and path | Purpose |
| --- | --- |
| `GET /organizations` | All organizations, with contact and deal counts |
| `POST /organizations` | Create |
| `GET /organizations/{id}` | One, with its contacts, deals and combined timeline |
| `PATCH /organizations/{id}` | Update |
| `GET /organizations/{id}/delete-impact` | Counts of linked records, for the delete dialog |
| `DELETE /organizations/{id}` | Delete |
| `GET /contacts?status=` | All contacts, with organization name |
| `POST`, `GET /{id}`, `PATCH /{id}`, `DELETE /{id}`, `GET /{id}/delete-impact` | As above; `GET /{id}` includes organization, deals and timeline |
| `GET /deals` | All deals, with organization and contact names, expected revenue and `is_late` |
| `POST`, `GET /{id}`, `PATCH /{id}`, `DELETE /{id}`, `GET /{id}/delete-impact` | As above |
| `POST /deals/{id}/move` | Body `{stage, before_id, after_id}`; sets stage and position, applies R23, R24, R44 |
| `GET /activities?contact_id=&deal_id=` | Activities for a record, newest first |
| `POST /activities`, `PATCH /activities/{id}`, `DELETE /activities/{id}` | Create, update (including marking done), delete; stage changes can't be changed |
| `GET /dashboard?today=YYYY-MM-DD` | Every figure on the dashboard in one response |
| `GET /stages` | Stage names, order and default probabilities |

Stage rules (probability, close date, stage-change entry) live in one backend function used by both `PATCH /deals/{id}` and `POST /deals/{id}/move`, so the form and the board behave the same.

The frontend sends `today` from the browser's local date (Concern 9). Everything else about dates is computed on the backend with it.

### Frontend structure

```
frontend/src/
  main.tsx, App.tsx          routes, query client, fonts
  styles/tokens.css           brand colors, type, spacing, radii, shadows
  api/                        typed fetch functions and TanStack Query hooks
  components/                 AppShell, DataTable, Dialog, ConfirmDelete, Badge, Money,
                              StageBadge, StatusBadge, Timeline, ActivityForm, EmptyState
  features/dashboard/         Dashboard page and chart cards
  features/organizations/     list page, detail page, form
  features/contacts/          list page, detail page, form
  features/deals/             list page, detail page, form
  features/pipeline/          Board, Column, DealCard
```

Routes: `/` Dashboard, `/organizations`, `/organizations/:id`, `/contacts`, `/contacts/:id`, `/deals`, `/deals/:id`, `/pipeline`.

After any change, the related queries are invalidated so every screen shows fresh data. The pipeline move updates the cache first (optimistic) and rolls back on failure.

### Visual design

**Tokens** (in `tokens.css`):

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#F0F4F5` | page background |
| `--panel` | `#FFFFFF` | panels, cards, tables |
| `--ink` | `#073B4C` Midnight | text, headings, icons |
| `--ink-muted` | Midnight at 65% | secondary text, labels |
| `--line` | Midnight at 8% | table row dividers, input borders |
| `--sea-green` | `#06D6A0` | primary buttons, Won, positive figures (fill) |
| `--sea-green-ink` | `#03855F` | Sea Green as text |
| `--marigold` | `#FFC145` | Proposal, secondary series |
| `--marigold-ink` | `#9A6B00` | Marigold as text |
| `--coral` | `#F78C6B` | Negotiation, third series |
| `--cerulean` | `#118AB2` | Qualified, links, information, focus ring |
| `--raspberry` | `#EF476F` | Lost, Late, Overdue, delete buttons |
| `--slate` | `#6A8A94` (Midnight tint) | New stage |

Stage colors: New Slate, Qualified Cerulean, Proposal Marigold, Negotiation Coral, Won Sea Green, Lost Raspberry. Sea Green, Marigold and Coral take Midnight text; Cerulean, Raspberry and Slate take white text.

Contact status colors: Lead Marigold, Qualified Cerulean, Customer Sea Green.

**Type.** Instrument Sans for everything, with headings at 600 weight (page title 28px, section 18px, body 14px, labels 12px). JetBrains Mono for money, percentages, dates in tables and IDs, with tabular figures so columns line up. Instrument Serif only for one accent: the greeting line on the dashboard ("Here's how sales are going this month") in italics.

**Surfaces.** Panels are white, rounded (12px corners, cards 10px), no outlines, with a soft shadow (`0 1px 2px` and `0 4px 16px` of Midnight at 6%). No borders on a single edge and no rule under the page header. Gradients only for the area under the revenue line, fading Sea Green to transparent.

**Tone.** Short labels in plain words: "Add deal", "Log activity", "Mark done". No exclamation marks. Empty states say what's missing and offer the action ("No contacts yet. Add one to get started."). Delete dialogs say exactly what will happen.

### Layout

**App shell.** A fixed left sidebar, 232px, white panel: the Accountable wordmark at the top, then Dashboard, Pipeline, Deals, Contacts, Organizations, each with a Lucide icon. The active item has a soft Sea Green fill with Midnight text. The main area has the page title and the page's main action on the right, then the content, with a 32px gutter.

**Dashboard.**

```
+---------------------------------------------------------------+
| Dashboard                              Wednesday, 2 December    |
| Here's how sales are going this month.  (Instrument Serif)     |
+--------------+--------------+--------------+------------------+
| Revenue won  | Deals won    | Open pipeline| Expected revenue |
| $84,000 +12% | 3            | $412,500     | $171,300         |
+--------------+--------------+--------------+------------------+
| Revenue won, last 12 months (line)    | Pipeline by stage     |
|                                       | (funnel, New -> Won)  |
+---------------------------------------+-----------------------+
| Won and lost per month (bars)         | Open value by stage   |
|                                       | (one split bar)       |
+---------------------------------------+-----------------------+
| Follow-ups  [Overdue 3] [Upcoming 5]  | Recent activity       |
| [ ] Call Dana re: renewal   2 days late| Moved Acme to Won ... |
+---------------------------------------+-----------------------+
```

The four figures are cards with a large mono number and a small label. The revenue change shows in Sea Green Ink when up and Raspberry when down, with an arrow. The line chart uses Sea Green with a soft fill and dots on hover with a tooltip ("March 2026, $62,000"). The bars are Sea Green (won) and Raspberry at 70% (lost), side by side. The funnel is horizontal bars narrowing from New to Won, each in its stage color with its value and deal count. Overdue follow-ups show "2 days late" in Raspberry.

**Tables.** A white panel with a toolbar (search on the left, filters, then "Add" on the right), then the table. Row height 48px, header in 12px muted uppercase-free labels, numbers right-aligned in mono. Hovering a row shows a soft background and reveals Edit and Delete icon buttons at the end of the row. The status filter on Contacts is a segmented control with counts.

**Record pages.** A header panel with the record's name, key facts (status or stage badge, value, organization link) and Edit / Delete buttons. Below, two columns: details and linked records on the left (one third), the timeline on the right (two thirds) with "Log activity" at its top.

**Timeline.** A vertical list. Each entry has a round icon in a colored circle (Note Slate, Call Cerulean, Email Marigold, Stage change in the new stage's color), the description, the date in relative form ("3 days ago", full date on hover), and for follow-ups a checkbox with the due date. Stage changes are shown smaller and muted, with two stage badges and an arrow.

**Pipeline.** Full-width board, columns 280px wide, scrolling sideways if the window is narrow. Board header: three figures (open deals, open value, expected revenue). Each column: a stage-colored dot and name, count, total value and expected revenue, then cards, then "Add deal". Won and Lost columns have a light tint of their color behind them so they read as end states. Cards are white with the deal name (600 weight), organization (muted), value in mono, close date and a small probability pill. A late card shows a Raspberry "Late" badge. While dragging, the card lifts with a stronger shadow and a placeholder shows where it will land.

**Forms.** Open in a centered dialog (560px), labels above fields, required fields marked, Save (Sea Green) and Cancel. Organization and contact pickers are searchable comboboxes. Choosing a deal's organization limits the main contact picker to that organization's contacts.

**Feedback.** A small toast at the bottom right confirms saves and deletes ("Deal deleted") and reports errors. Loading shows skeleton blocks in the shape of the content, not spinners.

**Accessibility.** Text meets 4.5:1 contrast. All actions work with the keyboard, focus shows as a Cerulean ring, and dialogs trap focus. Color is never the only signal: Late, Overdue and stage badges always have text.

## Testing

Each success criterion in the intent is covered by tests:

| Intent criterion | Tests |
| --- | --- |
| 1. Starts with one command, lands on dashboard with data | e2e: start, open `/`, see figures and charts |
| 2. Add, search, sort, edit, delete; persists; reset | e2e per table; e2e reload checks; pytest for seed reset and delete rules (R30 to R33) |
| 3. Status filter; linked records | e2e contacts filter; e2e record pages |
| 4. Drag changes stage, probability, position; totals; add in column; late | e2e drag between and within columns with reload; pytest for stage rules and positions; Vitest for column totals |
| 5. Timelines, stage-change entries, follow-ups | e2e log activity on contact and deal; pytest for stage-change entries |
| 6. Dashboard figures match data | pytest computing expected figures from known data; e2e mark a deal won and see the figures change |
| 7. Look and brand | manual review against this spec |
| 8. Used end to end in a real browser, no console errors | manual walkthrough; e2e fails on any console error |

The e2e tests start the app on their own ports with their own database, and seed it before each test file.
