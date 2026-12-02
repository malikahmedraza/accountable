# Spec: the Accountable MVP

This spec turns `docs/intent.md` into requirements and a design. The intent wins if the two disagree. The stack is in `docs/TECH_STACK.md`, and the look follows the `brand` skill (`.claude/skills/brand`). The design follows mockup 3, "Top nav" (`docs/mockups/3-topnav-dashboard.png` and `3-topnav-pipeline.png`). Where the mockup and this spec differ, this spec wins.

## Concerns

Things that were unclear or in tension, and the decision this spec takes. Each can be changed before building starts.

1. **Fonts need the internet.** The brand uses Google Fonts, but the app must work offline. Decision: bundle the three fonts with the app through the `@fontsource` npm packages instead of loading them from Google.
2. **Six stages, five brand colors.** The brand gives five colors in order for side-by-side items, and Raspberry also means "alert". Decision: Won is Sea Green and Lost is Raspberry, since they carry meaning. The four open stages use Slate (a Midnight tint), Cerulean, Marigold and Coral, in that order. Late deals and overdue follow-ups also use Raspberry, always with a text label ("Late", "Overdue") so they can't be confused with Lost.
3. **Sea Green and Marigold are too light for text on white.** Decision: darker text versions, Sea Green Ink `#03855F` and Marigold Ink `#9A6B00` (both about 4.6:1 contrast on white). Fills keep the brand colors with Midnight text.
4. **`docs/BRAND.md` is deleted** in the working tree. The `brand` skill is the source of truth, and the intent now points to it.
5. **Deleting a contact can remove a deal's history**, because an activity linked to both a contact and a deal goes when either is deleted. That's what the intent asks for. The delete dialog says how many activities on other records will go too, so it's never a surprise.
6. **Stage-change entries aren't one of the three activity types.** Decision: they're a fourth, system-only type (`stage_change`). They show in timelines and recent activity, can't be edited or deleted by hand, and go when their deal is deleted.
7. **"How much value reaches each stage" in the funnel.** Decision: for each open stage and Won, the funnel shows the total value of deals currently at that stage or past it. Won deals count only if they closed in the last 12 months, so the funnel matches the revenue chart. Lost deals are left out, because the funnel shows how far deals that are still alive or won have got.
8. **Probability of Won and Lost deals.** Decision: fixed at 100% and 0%. It can only be set by hand on open deals.
9. **What "today" means.** Late deals, overdue follow-ups and close dates all use the date on the user's computer, in its local time zone. Dates without times (close date, follow-up date) are stored as plain `YYYY-MM-DD` dates.
10. **Sample data goes stale.** Dates in the sample data are generated relative to the day it's seeded, so a fresh seed always has recent wins, upcoming close dates and overdue follow-ups. Data seeded months ago will look older, and `npm run seed` refreshes it.
11. **5,000 rows and table search.** Decision: each list endpoint returns all its rows and the table searches and sorts in the browser. That's well within limits at 5,000 rows and keeps every keystroke instant. Server-side paging can come later if needed.
12. **Comparing this month with last month.** Early in a month, a percentage change against a whole previous month is misleading (on 2 December it would read −67%). Decision: the dashboard shows this month's figure with last month's next to it ("November: $75,000"), not a percentage.
13. **Won and Lost columns grow forever.** Over time, every closed deal would pile up in the Won and Lost columns. Decision: they show deals closed in the last 90 days as compact rows, newest first, with a "Show all" link to the Deals table filtered to that stage. Their totals cover the deals shown.
14. **Mockup 3 adds things the intent didn't ask for:** a search box in the top bar, a "New" menu, and organization, close-date and "Late only" filters on the pipeline. They're cheap because the data is already in the browser, so they're in (R9, R67). The mockup's "Board / List" switch just links the Pipeline and Deals pages.
15. **Won and lost deals per month share the revenue chart** instead of having a chart of their own. The intent asks for a line chart and a bar chart, and the combined chart has both: bars for revenue won each month, and a line for the running total. Lost deals show as small dots under each month, and three totals below the chart give deals won, deals lost and the win rate.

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
- **R9** A top bar on every page has the navigation, a search box and a "New" menu. Typing in the search box lists matching organizations, contacts and deals by name, grouped by type; choosing one opens its page. The "New" menu adds a deal, contact or organization.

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
- **R57** The deals table can be filtered by stage and by month closed, set from the address (for example `/deals?stage=won&closed=2026-09`), so the dashboard and the pipeline's "Show all" can link to it. A visible chip shows each active filter with a way to clear it.

### Pipeline

- **R60** A board with six columns: New, Qualified, Proposal, Negotiation, Won, Lost.
- **R61** In the four open columns, each card shows the deal name, organization, value, close date and a probability ring. Late cards show a "Late" badge and their close date in Raspberry. Won and Lost are narrower columns of compact rows (name and value), as in Concern 13.
- **R62** Dragging a card to another column changes the deal's stage (with R23, R24, R44). Dragging within a column changes its place. A card can be dropped at any position in any column, and its position is saved, so it's in the same place after a refresh.
- **R63** The board header shows the number, total value and expected revenue of open deals, and a bar split by open stage showing each stage's share of open value. Each column header shows its own count, total value and expected revenue. All of them update as soon as a card is dropped, before the server replies. If the save fails the card goes back and a message says so.
- **R64** Each column has an "Add deal" button that opens the deal form with that stage set. The new deal goes at the top of the column.
- **R65** Clicking a card (without dragging) opens the deal's page.
- **R66** Dragging also works with the keyboard (focus a card, Space to pick up, arrows to move, Space to drop).
- **R67** Above the board: a search box, an organization filter, a close-date filter (this month, next month, this quarter, any), and a "Late only" toggle. Filters hide cards but leave the totals for the whole pipeline, with a note that a filter is on. Dragging still works while filtered. A "Board / List" switch goes to the Deals table.

### Dashboard

- **R70** A row of stage tiles, the visual of the pipeline: one tile per open stage (New, Qualified, Proposal, Negotiation) in its stage color, with its deal count, total value, expected revenue and usual probability, linked by arrows. A fifth tile shows revenue won this month, the number of deals, and last month's revenue for comparison (Concern 12). Above the tiles, one line gives the open totals: open value, expected revenue, number of open deals and how many are late.
- **R71** A combined chart of the last 12 months, ending this month: a bar for revenue won each month, and a line for the running total over the 12 months, on its own axis. The current month's bar is lighter because the month isn't over. Hovering a month shows its revenue, deals won and deals lost.
- **R72** Under each month on that chart, one small Raspberry dot per deal lost. Below the chart, three totals for the 12 months: deals won, deals lost and the win rate (won divided by won plus lost).
- **R73** A funnel of value by stage, as defined in Concern 7, from New to Won, drawn as a funnel narrowing by value, with each stage's value and deal count.
- **R74** Clicking a stage tile or funnel stage opens the Pipeline. Clicking a month on the chart opens the Deals table filtered to deals won that month.
- **R75** Follow-ups: the not-done follow-ups in three columns, Overdue (before today), This week (today to 6 days ahead) and Next week (7 to 13 days ahead), soonest first, each with a count. Each follow-up has a checkbox to mark it done, its description, its type, its contact and deal (linked), and its due date or how late it is.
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
| Charts | Recharts (`ComposedChart` for the bars and running-total line); the funnel is a small custom SVG |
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

**Type.** Instrument Sans for everything, with headings at 600 weight (page title 30px, section 15px, body 14px, labels 12px). JetBrains Mono for money, percentages, dates in tables and IDs, with tabular figures so columns line up. Instrument Serif only for one accent: the greeting line on the dashboard ("Here's how sales are going this month") in italics.

**Surfaces.** Panels are white, rounded (14px corners, cards and tiles 10 to 14px), no outlines, with a soft shadow (`0 1px 2px` and `0 4px 16px` of Midnight at 6%). No borders on a single edge and no rule under the top bar. No gradients.

**Tone.** Short labels in plain words: "Add deal", "Log activity", "Mark done". No exclamation marks. Empty states say what's missing and offer the action ("No contacts yet. Add one to get started."). Delete dialogs say exactly what will happen.

### Layout

The reference for the dashboard and pipeline is mockup 3: `docs/mockups/3-topnav-dashboard.html` and `3-topnav-pipeline.html`, with screenshots beside them.

**App shell.** A white top bar, 64px high, across the full width, with a soft shadow and no rule beneath it. On the left, the Accountable mark (a Sea Green rounded square with a Midnight "A") and wordmark. Then the navigation as pill tabs: Dashboard, Pipeline, Deals, Contacts, Organizations. The active tab is filled Midnight with white text, the others are muted text. On the right, the search box (R9) and a Sea Green "New" button with a menu. Page content sits below, up to 1520px wide and centered, with a 32px gutter. Each page starts with its title (30px) and, on the right, its main action.

**Dashboard.**

```
+------------------------------------------------------------------------------+
| [A] Accountable  (Dashboard) Pipeline Deals Contacts Organizations  [Search] [+ New] |
+------------------------------------------------------------------------------+
| Dashboard                                              Wednesday, 2 December |
| Here's how sales are going this month.  (Instrument Serif)                   |
| Open pipeline US$490,500 · expected US$232,700 · 12 deals, 3 late            |
+-----------+-----------+-----------+-------------+----------------------------+
| New     > | Qualified>| Proposal >| Negotiation | Won this month             |
| $59,500   | $108,500  | $157,000  | $165,500    | US$24,500                  |
| exp $5,950| exp ...   | exp ...   | exp ...     | November: $75,000          |
+-----------+-----------+-----------+-------------+----------------------------+
| Revenue won, last 12 months                     | Sales funnel               |
| bars per month + running total line             |   \  New        /          |
| . lost-deal dots under months                   |    \ Qualified /           |
| [Deals won 22] [Deals lost 9] [Win rate 71%]    |     \ ... Won /            |
+------------------+------------------+------------------+---------------------+
| Overdue (3)      | This week (2)    | Next week (2)    | Recent activity     |
| [ ] Send quote   | [ ] Review call  | [ ] Intro call   | -> Safety training  |
|     2 days late  |     Tomorrow     |     Tue 8 Dec    |    moved to Won     |
+------------------+------------------+------------------+---------------------+
```

Stage tiles are filled with their stage color and take that color's text color (Concern 2). Value is large mono, expected revenue and usual probability are small below it. Small round arrows sit between the open tiles to show the flow. The "Won this month" tile is white, with the figure in Sea Green Ink.

The combined chart uses Sea Green bars with 5px rounded tops, and a Midnight line with white dots for the running total. The left axis is monthly revenue and the right axis the running total. A dark Midnight label marks the running total at its last point. The current month's bar is Sea Green at 45%. Lost deals are 5px Raspberry dots under the month labels. The three totals below sit in light grey (page-background) boxes.

The funnel is an SVG of stacked trapezoids, each in its stage color, narrowing by value, with the stage name and "value · count" centered on it. A short note below says Lost deals are left out and Won is the last 12 months.

Follow-up columns are white panels, each headed by a colored dot (Raspberry, Marigold, Cerulean), its name and a count. Each follow-up is a light grey rounded block, or Raspberry-tinted when overdue, with a checkbox, the description, a type icon with contact and deal, and the due date in mono ("2 days late" in dark Raspberry). Recent activity is a compact list with a small rounded-square icon in the type or stage color.

**Tables.** A white panel with a toolbar (search on the left, filters, then "Add" on the right), then the table. Row height 48px, header in 12px muted uppercase-free labels, numbers right-aligned in mono. Hovering a row shows a soft background and reveals Edit and Delete icon buttons at the end of the row. The status filter on Contacts is a segmented control with counts.

**Record pages.** A header panel with the record's name, key facts (status or stage badge, value, organization link) and Edit / Delete buttons. Below, two columns: details and linked records on the left (one third), the timeline on the right (two thirds) with "Log activity" at its top.

**Timeline.** A vertical list. Each entry has a round icon in a colored circle (Note Slate, Call Cerulean, Email Marigold, Stage change in the new stage's color), the description, the date in relative form ("3 days ago", full date on hover), and for follow-ups a checkbox with the due date. Stage changes are shown smaller and muted, with two stage badges and an arrow.

**Pipeline.**

```
+------------------------------------------------------------------------------+
| Pipeline                                  Open value · Expected revenue      |
| 12 open deals · drag a card ...           US$490,500 · US$232,700            |
| [====New====|======Qualified======|=========Proposal=========|==Negotiation==] |
+------------------------------------------------------------------------------+
| [Search deals] [Organization v] [Close date v] [Late only]      [Board|List] |
+-----------+-----------+-----------+-----------+---------+---------+
| New     3 | Qualified | Proposal  | Negotiat. | Won   4 | Lost  2 |
| Value Exp | ...       | ...       | ...       | Value   | Value   |
| [card]    | [card]    | [card]    | [card]    | row     | row     |
| + Add deal| ...       | ...       | ...       | Show all| Show all|
+-----------+-----------+-----------+-----------+---------+---------+
```

The header is one white panel: the title and subtitle on the left, the open value and expected revenue in large mono on the right, and below them a 14px bar split by open stage in stage colors, with a legend of each stage's value.

The four open columns share the width equally (at least 220px each). Won and Lost are 210px wide, have no shadow and a lighter background so they read as end states. The board scrolls sideways if the window is narrower than that. Each column is a white panel headed by a small rounded square in its stage color, its name and count, then value and expected revenue in mono (value only for Won and Lost).

Open-stage cards are light grey rounded blocks: the deal name (600 weight) and value (mono) on the first line, organization (muted) and any "Late" badge on the second, then the close date with a calendar icon, and a small probability ring in the stage color with the percentage. Won and Lost rows are white, with the name and value in a single line.

While dragging, the card turns white, tilts slightly and lifts with a stronger shadow. A light Cerulean block shows where it will land.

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
