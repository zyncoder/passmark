# Design Document
## Zonepass — Event Accreditation Platform
**Version:** 1.0  
**Status:** Draft  
**Author:** Design / Frontend  
**Last Updated:** December 2026

---

## 1. Design Philosophy

Zonepass is a utility-first product. It exists to help people get work done quickly and accurately — not to impress them with aesthetic flourishes. The design language reflects that:

- **Clarity over decoration** — every element on screen has a job
- **Status at a glance** — application state is always visible; no hunting for information
- **Low error rate** — forms guide users, validate early, and block invalid submissions before they happen
- **Confidence on admin side** — reviewers need density; the admin UI is information-dense with clear action affordances

---

## 2. Brand Identity

### 2.1 Name and Tagline
**Zonepass** — *Credentials, without the complexity.*

### 2.2 Logo
A Z whose diagonal is a tick, with the wordmark in Onest.

### 2.3 Colour
Tokens live in `src/app/globals.css`; that file is the source of truth.

| Token | Value | Usage |
|---|---|---|
| `ink` | `#111116` | Primary buttons, selected tabs, text |
| `brand` | `#4F48BE` | Links and the active page |
| `mint` | `#4AEB8A` | The pass, and "current" markers |
| `lilac`, `sky`, `peach`, `aqua` | pastels | Tinted cards and initials. Each has a `-strong` partner for icons and bars |
| `success`, `warning`, `danger` | green, orange, red | Status only, always with a written label |
| `neutral-*` | lavender-tinted greys | Backgrounds, borders, secondary text |

`mesh-vivid` frames the app window and the pass, `mesh-soft` sits behind public pages, `mesh-guard` behind the guard app.

### 2.4 Type
Onest everywhere. Headlines use the `.display` class (600 weight, tight tracking). Body 14 to 16px, nothing below 12px.

### 2.5 Shape
Cards have a 24px radius and a soft violet shadow, no border. Buttons and tabs are pills. Inputs have a 16px radius.

---

## 3. Component Library

- **Buttons** (`ui/button`): black primary, white secondary, red danger, text-only ghost.
- **Tabs** (`ui/tabs`): white pill with the selected option in black. Shows counts above tables.
- **Tables** (`.stack-table`): header row is a rounded band. Rows become labelled records on phones. Long lists use `ui/pager`, 25 rows a page.
- **People** (`ui/person`): initials in a tint that stays the same for each name.
- **Badges** (`ui/badge`): every status and its label is defined there.
- **App frame** (`AppShell`): sidebar and account bar from 768px, tab bar below.
- **Print queue**: three columns, To print, Printing and Printed. One column at a time below 1024px. Passes waiting over a day are marked in orange.
- **Scanner** (`QrScanner`): camera view with a framed target. A light button appears on phones that support it.

---

### 3.5 Toast Notifications
- Appears bottom-right
- Auto-dismiss: 4 seconds
- Types: Success (green left border), Error (red), Info (brand blue)
- Max 3 toasts stacked

---

### 3.6 Modal / Dialog
- Overlay: `rgba(0,0,0,0.4)` backdrop
- Dialog: white, 12px radius, max-width 480px, centered
- Close: Lucide `X` icon top-right
- Used for: T&C text, confirmation prompts, delete confirmation

---

## 4. Page Designs

### 4.1 Login Page (Vendor)

**Layout:** Full-page split — left panel (brand/illustration), right panel (form). Collapses to single-column on mobile.

**Left Panel:**
- Brand color (`--color-brand`) background
- Zonepass wordmark (white)
- Tagline: "Credentials, without the complexity."
- Optional: minimal geometric illustration of an event badge

**Right Panel:**
- "Welcome back" heading
- Subtext: "Log in with the credentials sent to your email."
- Username field
- Password field (with show/hide toggle, Lucide `Eye`/`EyeOff`)
- "Forgot password?" link (right-aligned, below password)
- Login button (full-width, primary)
- Error banner below button on failed login

---

### 4.2 One-Time Registration Form

**Layout:** Single-column, max-width 680px, centered. Sticky header shows progress context: "Complete your profile to continue."

**Structure:**
```
Section 1: Organisation Details
  - Org Name (read-only chip style)
  - Address Line 1
  - Address Line 2

Section 2: Coordinator Details
  - First Name + Last Name (side by side on desktop)
  - Mobile Number
  - Landline Number
  - Email ID
  - Designation (read-only chip style)
  - ID Type (dropdown)
  - ID Card Number

Section 3: Terms and Conditions
  - Scrollable T&C text box
  - Checkbox: "I have read and agree to the Terms and Conditions"
  - Submit button (full-width)
```

---

### 4.3 Vendor Dashboard

**Layout:** Left sidebar navigation (240px) + main content area.

**Sidebar:**
- Zonepass wordmark at top
- Nav items with Lucide icons:
  - `LayoutDashboard` — Dashboard (active)
  - `FileText` — Accreditation Form
  - `FolderOpen` — My Applications
  - `User` — Profile
  - `LogOut` — Logout
- Org name + designation at bottom of sidebar

**Main Content:**

Top row — Quota card:
```
┌─────────────────────────────────────────┐
│  Applications Remaining                 │
│  ████████░░  3 of 5 used               │
└─────────────────────────────────────────┘
```

Stats row (3 cards):
```
┌──────────┐  ┌──────────┐  ┌──────────┐
│ Submitted│  │  Saved   │  │Not Filled│
│    3     │  │    1     │  │    1     │
└──────────┘  └──────────┘  └──────────┘
```

Applications table:
```
| # | Applicant Name | Status      | Last Updated | Actions |
|---|----------------|-------------|--------------|---------|
| 1 | Ravi Kumar     | Approved    | 12 May 2026  | [View]  |
| 2 | Anita Sharma   | Submitted   | 13 May 2026  | [Edit]  |
| 3 | —              | Draft       | 14 May 2026  | [Edit]  |
```

"New Application" CTA button: top-right of table. Disabled with tooltip if quota exhausted.

---

### 4.4 Accreditation Form

**Layout:** Single-column, max-width 720px, centered. Sticky bottom bar with Save + Submit controls.

**Structure:**
```
Header: "New Accreditation Application" + application # (auto-generated)

Section 1 — Personal Information
  First Name | Last Name
  Designation
  Mobile | Email

Section 2 — Identification
  ID Type (dropdown)
  ID Card Number

Section 3 — Access Zones
  Checkbox list of zones (defined by admin per event)

Section 4 — Photo
  Upload zone (drag or click)
  Preview + remove option
  Size guidance text: "JPG or PNG, 50 KB – 2 MB"

Section 5 — Terms and Conditions
  Checkbox (required before Submit)

Sticky bottom bar:
  [Save Draft]  [Submit Application →]
```

---

### 4.5 Admin Dashboard

**Layout:** Top navigation bar + full-width content. Admin UI prioritizes density.

**Top Nav:**
- Zonepass logo (left)
- Nav links: Dashboard | Users | Applications | Reports
- Admin name + logout (right)

**Dashboard Content:**

Summary cards (5 across):
```
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│  Users  │ │  Total  │ │ Pending │ │Approved │ │Rejected │
│   24    │ │   87    │ │   12    │ │   63    │ │   12    │
└─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘
```

Recent Applications table (last 10):
```
| Applicant     | Organisation | Submitted    | Status       | Action       |
|---------------|--------------|--------------|--------------|--------------|
| Ravi Kumar    | TechExpo Inc | 14 May 2026  | Submitted    | [Review]     |
| Anita Sharma  | MediaHouse   | 13 May 2026  | Approved     | [View]       |
```

---

### 4.6 Application Detail (Admin)

**Layout:** Two-column (application data left, decision panel right).

**Left — Application Data:**
- Applicant photo (if uploaded)
- All filled form fields displayed in read-only label-value rows
- Zone access requested (chips)

**Right — Decision Panel (sticky):**
```
┌──────────────────────────────┐
│  Application #A0042          │
│  Status: [Submitted]         │
│                              │
│  Remarks:                    │
│  ┌────────────────────────┐  │
│  │ (text area)            │  │
│  └────────────────────────┘  │
│                              │
│  [Approve]  [Reject]         │
│  [Mark Under Review]         │
└──────────────────────────────┘
```

Approve = green primary button. Reject = danger button. Remarks required on reject (field highlights red if empty on click).

---

## 5. Responsive Design

| Breakpoint | Width | Behaviour |
|---|---|---|
| Mobile | < 640px | Single column, sidebar becomes bottom tab bar |
| Tablet | 640–1024px | Sidebar collapses to icon-only (48px) |
| Desktop | > 1024px | Full sidebar (240px), multi-column layouts |

Admin UI is desktop-first (reviewers work on desktop). Vendor UI is mobile-friendly (applicants may fill forms on phone).

---

## 6. Interaction Patterns

### 6.1 Form Validation
- Validate on blur (not on change) to avoid noise
- Show inline error below the field (not in a banner)
- On submit, scroll to first errored field

### 6.2 Save Confirmation
- Toast: "Draft saved" (bottom-right, 4s, green)
- No page navigation; user stays on the form

### 6.3 Submit Confirmation
- Modal:
  ```
  ✓ Application Submitted
  Reference ID: A0042
  
  [Fill Another Application]  [Back to Dashboard]
  ```

### 6.4 Admin Decision Confirmation
- Inline success state on the decision panel: status badge updates in place
- Toast: "Application approved. Vendor has been notified."

### 6.5 Empty States
- No applications yet: illustration + "No applications yet. Start by filling your first form." + CTA
- Admin no-results on filter: "No applications match your filters." + Clear filters link

---

## 7. Accessibility

- All interactive elements keyboard-navigable (tab order logical)
- Focus ring visible on all focusable elements (`outline: 2px solid --color-brand`)
- Form labels associated with inputs (`htmlFor` / `aria-label`)
- Error messages linked to fields via `aria-describedby`
- Status badges include screen-reader text (not just color)
- Color contrast: all text/background pairs meet WCAG AA (4.5:1)

---

## 8. Loading States

- **Page load:** Skeleton screens (not spinners) for dashboard stats and tables
- **Button actions:** Spinner replaces button label; button disabled during request
- **File upload:** Progress bar inside upload zone (0–100%)
- **Navigation:** Next.js route transitions handled natively; no custom loader needed

---

## 9. Error States

| Scenario | UX Response |
|---|---|
| Login failure | Inline error below password: "Incorrect username or password." |
| Network error on submit | Toast: "Something went wrong. Please try again." |
| Photo too large | Inline error below upload zone: "File must be under 2 MB." |
| Quota exhausted | "New Application" CTA disabled; tooltip: "You have used all your application slots." |
| Session expired | Redirect to login with query param `?reason=session_expired`; banner on login page |
| 404 | Minimal 404 page: wordmark + "Page not found." + "Go to Dashboard" link |

---

## 10. Print Layout (Submitted Application)

Used for the "View/Print" option post-submission.

- No navigation, no sidebar — clean document layout
- Zonepass logo + Event name at top
- Application Reference ID and submission date
- All applicant fields in a two-column grid
- Photo displayed in top-right
- Status badge
- Footer: "Generated by Zonepass — (your domain)"
- `@media print` CSS hides all non-content elements

---

## 11. Figma Structure (Recommended)

```
Zonepass Design
├── 🎨 Foundations
│   ├── Colors
│   ├── Typography
│   └── Spacing / Grid
├── 🧩 Components
│   ├── Buttons
│   ├── Inputs
│   ├── Badges
│   ├── Cards
│   ├── Modals
│   └── Toasts
├── 📄 Vendor Flows
│   ├── Login
│   ├── Registration
│   ├── Dashboard
│   ├── Accreditation Form
│   └── Edit Form
└── 🔧 Admin Flows
    ├── Login
    ├── Dashboard
    ├── User Management
    ├── Application Review
    └── Reports
```

## Public pages

The landing page, product pages and guides use the same colours, type and shapes as the app.

- **Signature:** the pass on its lanyard next to the guard's phone. The phone uses the app's own words, so change both together.
- **Motion:** Framer Motion for the swinging pass and the price, CSS for lines and the scan answer. All of it stops when the visitor prefers reduced motion.
- **Screenshots:** the landing page shows the real app with sample data, from `public/screens`. Retake them when those screens change. Phones use `ui/android.tsx`.
- **Outside components:** `ui/android.tsx`, `ui/animated-beam.tsx`, `ui/tilt-card.tsx` and the header highlight are adapted from MIT projects found through Craftwork. Keep their licence comments. This repository is public, so don't add components under the Craftwork License ("Blank by Craftwork"): it doesn't allow sharing their source.
- **Hover and press:** buttons change background over 200 ms and shrink to 96% while pressed.
- **Main action:** every "Get a quote" button leads to the form at the end of the landing page. Requests are saved in `passmark_enquiries` and read at `/admin/enquiries`.
- **Claims:** describe only what the app does today. No invented customers, reviews or numbers. Prices live in `src/lib/pricing.ts`.
- **Share image:** `public/og.png` shows the pass, so remake it if the pass changes.
- **Sample photo:** `public/sample-holder.webp` is a stock portrait (Unsplash photo 1607746882042-944635dfe10e, Unsplash License). The name and job beside it are invented. Don't use it as a customer or in a testimonial.
