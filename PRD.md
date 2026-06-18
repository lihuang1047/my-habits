# Product Requirements Document (PRD): my-habits

## 1. Overview & Objectives
`my-habits` is a lightweight, single-user, self-hosted habit tracking web application. The goal of the application is to help a single user track daily routines and recurring habits, visualize consistency over time, and analyze performance streaks without external dependencies, public cloud accounts, or complex multi-tenant overhead.

### Key Success Criteria:
*   Extremely lightweight and fast (under 100ms load time on local LAN).
*   Simple, keyboard/touch-friendly daily logging.
*   Beautiful, Github-style heatmap visualization.
*   Seamless deployment on Unraid OS via Docker.
*   Easy data portability and backups (SQLite).

---

## 2. User Personas & Roles
*   **The Sole User**: Wants a clean, frictionless interface to check off completed tasks daily, back-fill historic logs from a physical notebook, and feel motivated by streak statistics and visual heatmap grids.

---

## 3. Functional Requirements

### 3.1. Habit Management
*   **Create Habit**: Create a tracked activity with the following parameters:
    *   `Name` (e.g., "Practice Singing")
    *   `Schedule`: Select active days of the week (e.g., Daily, or Mon/Wed/Fri, or Weekends).
    *   `Tags`: Optional string tags/labels for grouping/categorization (e.g., `Music`, `Health`).
    *   `Archived`: A boolean flag to hide habits no longer tracked without losing historical data.
*   **Edit Habit**: Modify name, schedule, or tags of an existing habit.
*   **Delete Habit**: Permanently delete a habit and all of its historical logs (with a confirmation warning).

### 3.2. Logging & Daily Dashboard
*   **Daily Checklist**: Displays all active habits for the selected calendar day.
*   **Quick Toggle**: Clicking a checkbox marks the habit as "Completed" or "Pending" for today.
*   **Date Navigation**: A simple date selector allows navigating to yesterday or any past date to toggle logs.

### 3.3. Historic Log Back-filling & Heatmap
*   **Yearly Contribution Grid**: A GitHub-style 53-week heatmap for each habit.
    *   Columns are weeks (Sunday to Saturday), rows are days of the week.
    *   Color opacity represents completion status (completed = solid color, pending/active = empty, scheduled off = muted empty/grey).
*   **Interactive Toggling**: Clicking any cell in the heatmap toggles that date's completion status immediately. This allows rapid historical data entry from physical notebooks.

### 3.4. Analytics & Insights
For each habit, the application must compute and display:
*   **Total Completions**: Total count of logged completions since inception.
*   **Current Streak**: Consecutive scheduled active days completed up to today (or yesterday, if today's scheduled habit is not yet done).
*   **Longest Streak**: The maximum streak length achieved and the date range during which it occurred.
*   **Completion Rate**: Percentage of scheduled active days completed (e.g., completed / total scheduled days).

---

## 4. Technical Architecture & Constraints

### 4.1. Tech Stack
*   **Framework**: SvelteKit (for fast page loading, reactivity, and built-in server-side endpoints).
*   **Database**: SQLite via Prisma or `better-sqlite3`. SQLite keeps data local, persistent, and highly portable.
*   **Styling**: TailwindCSS (light mode by default, modern, minimalist typography).
*   **Docker Container**: A single multi-stage Docker build that compiles the frontend, packages the Node runtime, and exposes port `3000`.

### 4.2. Data Persistence
*   SQLite database file must be stored in a configurable volume (e.g., `/data/db.sqlite`).
*   This directory should be mapped in Docker to a host path (e.g., `/mnt/user/appdata/my-habits`) so the database survives container restarts and is easily backed up by Unraid’s Appdata Backup plugin.

### 4.3. Docker Config & Unraid Parameters
*   The container must support:
    *   `TZ`: Timezone environment variable (crucial for correct calendar date offsets on the server).
    *   `PORT`: Exposed port (default `3000`).
    *   `/data`: Volume mount point for persistence.

---

## 5. User Interface (UX) Design Concept

### 5.1. Theme & Aesthetic
*   **Default Theme**: Light Mode (minimalist, clean, and modern).
    *   Primary Background: Clean off-white/light-gray (e.g., Tailwind's `zinc-50` or `slate-50`).
    *   Text: High-contrast charcoal/dark slate for readability.
    *   Heatmap Elements: Shades of fresh emerald green or soft teal/indigo representing completion density, with very light gray for uncompleted/unscheduled days.

### 5.2. Responsive Layout Strategy
*   **Mobile Screens (Default Viewport)**:
    *   **Bottom Navigation Bar**: Three persistent icons/tabs:
        1.  **Checklist**: Full-width checklist of active habits for the selected date. Features large touch targets for easy toggling.
        2.  **Habits & Analytics**: A clean list showing each habit and its current streak. Tapping any habit opens a dedicated detail screen showing its Github-style heatmap (horizontally scrollable on narrow screens) and analytics cards.
        3.  **Settings**: Create, edit, tag, or archive habits.
*   **Desktop/Tablet Screens**:
    *   **Dual-Pane Dashboard**:
        *   **Left Pane (30%)**: The daily checklist and calendar navigator.
        *   **Right Pane (70%)**: The currently selected habit's full metrics panel, containing the expansive yearly heatmap, statistics cards, and editing/tagging options.
