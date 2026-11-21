# Cadence — Personal Task Studio

A focused, real-time personal to-do workspace backed by Firebase Authentication and Cloud Firestore, enabling users to sign in with Google, capture tasks with priorities and due dates, filter their queue, toggle completion, and delete records with strict per-user data isolation.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 preferences are locked into this design. Approving this plan will trigger the interactive Firebase provisioning prompt so Cloud Firestore and Google Sign-In can be configured for your project.

- **Confirmed Decision 1 — Strict Personal Isolation**: Tasks are strictly private to the authenticated creator. No cross-user sharing, public links, or collaborative lists will be exposed; database security rules will enforce owner-only reads, queries, updates, and deletions.
- **Confirmed Decision 2 — Task Detail & Filtering**: Each task supports a title, priority level (`High`, `Medium`, `Low`), optional due date, completion toggle, and live filter views (`All`, `Active`, `Today`, `Upcoming`, `Completed`) plus priority filtering and instant search.
- **Confirmed Decision 3 — Crisp Light Productivity Studio**: Clean, high-legibility light workspace built with 1px structural hairlines, single-elevation flat surfaces, cobalt primary accents, and tabular numerals.

---

### 1. Overview & Core Concept

- **What It Does**: Provides an authenticated personal task workspace where users sign in via Google, manage their daily and upcoming tasks in real time across sessions, organize work by priority and due date, and cleanly track active versus completed items.
- **Target Audience / Persona**: Individual professionals and makers who want a fast, distraction-free, private task planner with instant cloud sync and zero clutter.
- **Key Value**: Combines low-friction task capture and scannable status views with mathematically enforced Firestore isolation so every user's task records remain strictly private.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Unauthenticated Gate**: Returning or new visitors land on a crisp, centered authentication studio introducing the workspace, security guarantees (Google Sign-In + private user isolation), and a single primary **Continue with Google** action.
  2. **Workspace Initialization & Loading**: Once signed in, the app validates Firestore connectivity and shows row-matched skeleton placeholders while attaching the owner-scoped real-time listener.
  3. **Task Capture**: From the top quick-add composer bar in the main viewport, the user types a task title, optionally selects a priority (`Low`, `Medium`, `High`) and due date, and presses `Enter` or clicks **Add Task** to persist immediately to Firestore.
  4. **Queue Filtering & Scanning**: Using the left sidebar view selectors (`All Tasks`, `Today`, `Upcoming`, `Completed`), priority filter controls, or live search input, the user narrows their queue with instant tabular counters updating in the sidebar.
  5. **Completion Toggle, Inline Edit & Deletion**: Clicking a task's checkbox toggles its completion state smoothly (`<= 200ms`); users can also edit title, priority, or due date inline, or remove a task via a clear delete action with immediate UI feedback and error recovery.
  6. **Sign Out & Session Switching**: Clicking **Sign out** in the top account zone cleanly tears down active Firestore listeners and returns to the Google Sign-In view.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Crisp light productivity studio inspired by precision editorial planners—calm, structured, and utilitarian with zero decorative clutter.
  - *Color Palette & Mood* (60-30-10 discipline):
    - **60% Neutral Canvas**: Soft off-white workspace background (`--background: #F8FAFC`) and pure white task surface (`--surface: #FFFFFF`).
    - **30% Structural Surfaces**: Subdued panel fills (`--surface-muted: #F1F5F9`), crisp 1px hairline borders (`--border: #E2E8F0`), primary ink (`--foreground: #0F172A`), and muted slate metadata (`--muted-foreground: #64748B`).
    - **10% Accent & Semantic State**: Cobalt primary action (`--primary: #2563EB`) strictly for primary CTAs and active navigation/filter states. Semantic status colors are paired with explicit text labels (never color alone): Crimson (`#DC2626`) for `High` priority or overdue dates, Amber (`#D97706`) for `Medium` priority or due today, and Emerald (`#16A34A`) for `Completed` status.
  - *Typography & Hierarchy*:
    - Display & Headings: `Plus Jakarta Sans` (SemiBold 600 / Bold 700, `text-wrap: balance`).
    - Body & Controls: `DM Sans` (Regular 400 / Medium 500, 14px–15px).
    - Counters & Dates: `JetBrains Mono` with `tabular-nums` for vertical alignment of due dates and task counts.
  - *Component Styling & Layout*:
    - Desktop workspace layout featuring a fixed `256px` left navigation sidebar (views, priority filters, live counts), a clean single-row top header (view breadcrumb/title on the left, signed-in Google avatar/name and Sign out action on the right), and a spacious main task stream (`max-w-4xl` centered container) with single-elevation 1px bordered surfaces—no nested cards-within-cards, no pill-badge clutter on task metadata (using clean inline `·` separators), and single-line buttons/tabs (`whitespace-nowrap shrink-0`).

- **Interactive Feedback & Motion**:
  - Smooth `150ms–200ms` compositor-only transitions (`transform`, `opacity`) for completion checkmarks, row entry/exit, and filter state changes, honoring `prefers-reduced-motion`.
  - Complete state coverage: row-matched loading skeletons, tailored empty states per view (e.g., `"No tasks scheduled for today"` with a quick-focus CTA to the composer), inline validation feedback, and resilient error banner + React Error Boundary for Firestore permission or network errors.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Client-Side Firebase SDK with Hardened Firestore Rules**
  - *Chosen Approach*: Direct React integration with Firebase Auth (Google Sign-In via `signInWithPopup`) and Cloud Firestore (`onSnapshot` real-time queries), guarded by strict `firestore.rules`.
  - *Why*: Delivers instant real-time updates, zero custom backend boilerplate for CRUD, and cryptographic enforcement of per-user isolation at the database layer.
  - *Alternatives Considered*: Custom Express REST API with Admin SDK—avoided because Google-hosted Starter Tier projects restrict IAM-dependent Admin SDK operations and add unnecessary latency over Firestore's native real-time sync.

- **Decision 2 — Flat Owner-Scoped `tasks` Collection vs. User Subcollections**
  - *Chosen Approach*: Top-level `/tasks/{taskId}` documents containing an immutable `ownerId` field validated against `request.auth.uid`, queried with `where('ownerId', '==', user.uid)`.
  - *Why*: Keeps the data schema flat and clean while exercising both document-level `get` isolation and query-level `allow list` enforcement (`resource.data.ownerId == request.auth.uid`) in Firestore Security Rules.
  - *Alternatives Considered*: `/users/{userId}/tasks/{taskId}` subcollections—equally private, though a flat collection with explicit `ownerId` checks and field validation makes rule-level query enforcement explicit and verifiable.

- **Decision 3 — Client-Side Date & Search Filtering Over Compound Firestore Indexes**
  - *Chosen Approach*: Query all tasks owned by the signed-in user once via a single `ownerId == uid` real-time listener (ordered or sorted consistently), and perform `Today`, `Upcoming`, `Priority`, and keyword filtering instantaneously on the client.
  - *Why*: Eliminates missing-composite-index errors across arbitrary filter combinations while providing zero-latency switching between views.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        Browser Application                             │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ ErrorBoundary & Firebase Context Provider                        │  │
│  │  • Initializes Firebase App, Auth, & Firestore (named DB ID)     │  │
│  │  • Runs startup connection check (getDocFromServer)              │  │
│  │  • Tracks auth readiness & verified Google user state            │  │
│  └───────────────┬─────────────────────────────────┬────────────────┘  │
│                  │ Unauthenticated                 │ Authenticated     │
│                  ▼                                 ▼                   │
│  ┌───────────────────────────┐   ┌──────────────────────────────────┐  │
│  │ SignInView                │   │ WorkspaceShell                   │  │
│  │  • Google Sign-In Popup   │   │  ├─ SidebarNav (Views & Counts)  │  │
│  │  • Auth Error Feedback    │   │  ├─ TopHeader (Breadcrumb, User) │  │
│  └───────────────────────────┘   │  └─ TaskWorkspace                │  │
│                                  │      ├─ TaskComposer (Create)    │  │
│                                  │      ├─ FilterToolbar (Search)   │  │
│                                  │      └─ TaskList / TaskRow       │  │
│                                  │         (Toggle, Edit, Delete)   │  │
│                                  └─────────────────┬────────────────┘  │
└────────────────────────────────────────────────────┼───────────────────┘
                                                     │ HTTPS / gRPC
                                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       Firebase Cloud Backend                           │
│                                                                        │
│  ┌─────────────────────────────┐   ┌────────────────────────────────┐  │
│  │ Firebase Authentication     │   │ Cloud Firestore                │  │
│  │  • Google OAuth Provider    │   │  • /tasks/{taskId}             │  │
│  │  • Verified Email Token     │   │  • Hardened Security Rules:    │  │
│  └─────────────────────────────┘   │    ownerId == request.auth.uid │  │
│                                    │    + strict schema & key gates │  │
│                                    └────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Entity `Task`** (stored at `/tasks/{taskId}`, documented in `firebase-blueprint.json`):
    - `ownerId` (`string`, immutable, must equal `request.auth.uid`)
    - `title` (`string`, trimmed, `1..200` characters)
    - `completed` (`boolean`, defaults to `false`, toggleable by owner)
    - `priority` (`"low" | "medium" | "high"`, defaults to `"medium"`)
    - `dueDate` (`string | null`, ISO `YYYY-MM-DD` format validated by regex or `null` when unset)
    - `createdAt` (`timestamp`, immutable, validated against `request.time` on creation)
    - `updatedAt` (`timestamp`, validated against `request.time` on creation and every update)
  - **Client UI State**:
    - `activeView`: `'all' | 'today' | 'upcoming' | 'completed'`
    - `priorityFilter`: `'all' | 'high' | 'medium' | 'low'`
    - `searchQuery`: string for instant title filtering
    - `editingTaskId`: currently edited task row ID (or `null`)

- **Interactive Component & State Mapping**:
  - **SignInView**: Clicking **Continue with Google** invokes `signInWithPopup(auth, googleProvider)`; popup closure or auth errors surface inline without crashing.
  - **TaskComposer**: Validates non-empty title (`<= 200` chars), sanitizes whitespace, attaches `ownerId`, `serverTimestamp()` for `createdAt`/`updatedAt`, and submits via `addDoc` wrapped in `handleFirestoreError`. Clears input on success and surfaces inline errors on failure.
  - **TaskRow (Toggle / Edit / Delete)**:
    - *Toggle*: Optimistically triggers `updateDoc` updating only `completed` and `updatedAt: serverTimestamp()`.
    - *Edit*: Allows inline update of `title`, `priority`, `dueDate`, and `updatedAt: serverTimestamp()`, validating boundaries before write.
    - *Delete*: Calls `deleteDoc` on the owned document, wrapped in `handleFirestoreError`.
  - **SidebarNav & FilterToolbar**: Computes view counts (`All`, `Today`, `Upcoming`, `Completed`) from the live Firestore snapshot array using `tabular-nums`, switching views and search results immediately.

- **Security Rules & Error Handling Strategy**:
  - **Firestore Security Rules (`firestore.rules`)**:
    - Default-deny catch-all (`match /{document=**} { allow read, write: if false; }`).
    - Explicit `request.auth != null && request.auth.token.email_verified == true` requirement.
    - Path ID validation (`isValidId(taskId)`), strict key allowlisting (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update), immutable `ownerId` and `createdAt`, and server timestamp verification (`request.time`).
    - Owner isolation on `get`, `list`, `create`, `update`, and `delete` (`resource.data.ownerId == request.auth.uid` on reads/deletes/updates; `request.resource.data.ownerId == request.auth.uid` on creates).
    - Validated with `@firebase/eslint-plugin-security-rules` and a payload-based security test suite before deploying rules via `DeployRules`.
  - **Structured Error Handling**: All Firestore reads, writes, deletes, and `onSnapshot` error callbacks route through `handleFirestoreError(error, operationType, path)` emitting structured `FirestoreErrorInfo` JSON context, paired with a React `ErrorBoundary` and user-friendly recovery UI.
