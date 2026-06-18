# Implementation Roadmap

This document outlines the phased implementation plan for the `my-habits` application, prioritizing core functionality and building incrementally toward the full feature set.

---

## Phase 0: Project Setup

### Goals
- Initialize SvelteKit project with TypeScript
- Set up development environment
- Configure build tools and dependencies

### Tasks
- [ ] Initialize SvelteKit project: `npm create svelte@latest my-habits`
- [ ] Select options: TypeScript, ESLint, Prettier, TailwindCSS
- [ ] Install additional dependencies:
  - `better-sqlite3` or `@prisma/client` + `prisma`
  - `date-fns` or similar date utility library
- [ ] Configure TailwindCSS with custom theme (light mode, zinc/slate colors)
- [ ] Set up project structure (create directories per component architecture)
- [ ] Configure environment variables (TZ, PORT, DATABASE_PATH)
- [ ] Set up Git repository and .gitignore

### Deliverables
- Working SvelteKit dev server
- TailwindCSS configured and working
- Project structure in place
- Basic +page.svelte rendering

---

## Phase 1: Database Layer

### Goals
- Set up SQLite database
- Implement database schema
- Create database query functions
- Write basic database tests

### Tasks
- [ ] Create database initialization script
- [ ] Implement schema (habits, logs, tags, habit_tags tables)
- [ ] Create database client (`src/lib/db/client.ts`)
- [ ] Implement query functions (`src/lib/db/queries.ts`):
  - `getHabits()`, `createHabit()`, `updateHabit()`, `deleteHabit()`
  - `getLogs()`, `createLog()`, `deleteLog()`
  - `getTags()`, `createTag()`, `deleteTag()`
  - `getHabitTags()`, `addHabitTag()`, `removeHabitTag()`
- [ ] Add indexes as specified in schema
- [ ] Write unit tests for query functions
- [ ] Test database persistence across restarts

### Deliverables
- Working SQLite database with all tables
- Query functions for all CRUD operations
- Basic test coverage for database operations

---

## Phase 2: Core API Endpoints

### Goals
- Implement REST API endpoints for habits and logs
- Add request validation
- Implement error handling

### Tasks
- [ ] Create API route structure (`src/routes/api/`)
- [ ] Implement habit endpoints:
  - `GET /api/habits` - List habits
  - `POST /api/habits` - Create habit
  - `PUT /api/habits/[id]` - Update habit
  - `DELETE /api/habits/[id]` - Delete habit
- [ ] Implement log endpoints:
  - `GET /api/logs` - List logs
  - `POST /api/logs` - Create log
  - `DELETE /api/logs/[id]` - Delete log
  - `PUT /api/logs/toggle` - Toggle log
- [ ] Implement tag endpoints:
  - `GET /api/tags` - List tags
  - `POST /api/tags` - Create tag
  - `DELETE /api/tags/[id]` - Delete tag
- [ ] Implement habit-tags association endpoints:
  - `POST /api/habits/[id]/tags` - Add tag to habit
  - `DELETE /api/habits/[id]/tags/[tagId]` - Remove tag from habit
- [ ] Add input validation for all endpoints
- [ ] Add error handling with consistent error responses
- [ ] Test all endpoints with curl/Postman

### Deliverables
- Working API endpoints for all core operations
- Input validation and error handling
- API documentation verified against implementation

---

## Phase 3: Basic UI Components

### Goals
- Create reusable UI components
- Implement basic layout
- Set up Svelte stores for state management

### Tasks
- [ ] Create base UI components (`src/lib/components/ui/`):
  - `Button.svelte`
  - `Input.svelte`
  - `Modal.svelte`
  - `Toast.svelte`
- [ ] Implement Svelte stores (`src/lib/stores/`):
  - `habits.ts` - Habit state
  - `logs.ts` - Log state
  - `tags.ts` - Tag state
  - `ui.ts` - UI state (selected date, toasts, modals)
- [ ] Create utility functions (`src/lib/utils/`):
  - `date.ts` - Date formatting and manipulation
  - `validation.ts` - Input validation
- [ ] Implement root layout (`src/routes/+layout.svelte`):
  - Mobile bottom navigation
  - Desktop dual-pane layout
- [ ] Add responsive breakpoints
- [ ] Test responsive behavior

### Deliverables
- Reusable UI component library
- Working Svelte stores
- Responsive layout structure
- Utility functions for dates and validation

---

## Phase 4: Habit Management UI

### Goals
- Implement habit creation and editing
- Display habit list with basic stats
- Implement tag management

### Tasks
- [ ] Create `HabitForm.svelte` component
  - Name input
  - Day-of-week checkboxes
  - Tag selector
  - Form validation
- [ ] Create `HabitCard.svelte` component
  - Display habit name and tags
  - Show current streak
  - Edit/delete buttons
- [ ] Create `TagBadge.svelte` component
- [ ] Create `TagSelector.svelte` component
  - Multi-select dropdown
  - Search/filter
  - Create new tag option
- [ ] Create habits list page (`src/routes/habits/+page.svelte`)
- [ ] Create settings page (`src/routes/settings/+page.svelte`)
  - Habit creation form
  - Tag management
- [ ] Connect forms to API endpoints
- [ ] Add success/error toasts
- [ ] Test habit CRUD operations

### Deliverables
- Working habit creation and editing
- Habit list display
- Tag management UI
- Connected to API with proper error handling

---

## Phase 5: Daily Checklist

### Goals
- Implement daily checklist interface
- Add date navigation
- Enable quick log toggling

### Tasks
- [ ] Create `DateNavigator.svelte` component
  - Previous/next day buttons
  - Today button
  - Date picker
- [ ] Create `HabitCheckbox.svelte` component
  - Large touch target
  - Visual feedback
  - Loading state
- [ ] Create `DailyChecklist.svelte` component
  - Filter habits by active_days
  - Show completion status
  - Toggle on click
- [ ] Create checklist page (`src/routes/checklist/+page.svelte`)
- [ ] Implement date filtering logic in `date.ts`
- [ ] Connect to `/api/logs/toggle` endpoint
- [ ] Add optimistic UI updates
- [ ] Test checklist functionality

### Deliverables
- Working daily checklist
- Date navigation
- Quick log toggling with optimistic updates

---

## Phase 6: Habit Heatmap

### Goals
- Implement GitHub-style contribution heatmap
- Add interactive cell clicking
- Support horizontal scroll on mobile

### Tasks
- [ ] Create `HabitHeatmap.svelte` component
  - 53-week grid layout
  - Color opacity based on completion
  - Tooltip on hover
  - Horizontal scroll on mobile
- [ ] Implement heatmap data calculation
  - Fetch logs for habit and year
  - Map dates to grid cells
  - Determine cell colors
- [ ] Add cell click handler for toggling logs
- [ ] Create habit detail page (`src/routes/habits/[id]/+page.svelte`)
- [ ] Integrate heatmap with habit detail view
- [ ] Test heatmap rendering and interaction
- [ ] Optimize for performance (lazy loading if needed)

### Deliverables
- Working GitHub-style heatmap
- Interactive cell clicking
- Responsive design for mobile

---

## Phase 7: Analytics

### Goals
- Implement analytics calculations
- Display stats cards
- Add analytics API endpoint

### Tasks
- [ ] Implement streak calculation logic (`src/lib/utils/streak.ts`):
  - `calculateCurrentStreak()`
  - `calculateLongestStreak()`
  - `calculateCompletionRate()`
- [ ] Create `HabitStats.svelte` component
  - Total completions
  - Current streak
  - Longest streak with date range
  - Completion rate
- [ ] Implement analytics API endpoint:
  - `GET /api/habits/[id]/analytics`
- [ ] Integrate stats into habit detail page
- [ ] Test calculations against manual verification
- [ ] Add date range filtering for analytics

### Deliverables
- Working analytics calculations
- Stats display component
- Analytics API endpoint

---

## Phase 8: Bulk Operations & Data Portability

### Goals
- Implement bulk log operations
- Add data export/import
- Support historical data back-filling

### Tasks
- [ ] Implement bulk toggle API endpoint:
  - `POST /api/logs/bulk`
- [ ] Add bulk toggle to heatmap (shift-click for range selection)
- [ ] Implement export API endpoint:
  - `GET /api/export`
- [ ] Implement import API endpoint:
  - `POST /api/import`
- [ ] Add export/import buttons to settings page
- [ ] Add file upload for import
- [ ] Test data round-trip (export → import)
- [ ] Add confirmation dialogs for destructive operations

### Deliverables
- Bulk log operations
- Data export/import functionality
- Historical data back-filling support

---

## Phase 9: Polish & Optimization

### Goals
- Improve UX and performance
- Add loading states
- Implement error boundaries
- Optimize bundle size

### Tasks
- [ ] Add loading states to all async operations
- [ ] Implement error boundaries
- [ ] Add skeleton loaders
- [ ] Optimize images and assets
- [ ] Implement code splitting for heavy components
- [ ] Add service worker for offline support (optional)
- [ ] Review and optimize TailwindCSS usage
- [ ] Add keyboard shortcuts
- [ ] Improve accessibility (ARIA labels, focus management)
- [ ] Performance audit with Lighthouse

### Deliverables
- Polished, performant application
- Good UX with loading states
- Accessibility improvements

---

## Phase 10: Docker & Deployment

### Goals
- Create Docker image
- Configure for Unraid deployment
- Test deployment

### Tasks
- [ ] Create multi-stage Dockerfile
  - Build stage: compile SvelteKit
  - Runtime stage: minimal Node.js image
- [ ] Create docker-compose.yml for local testing
- [ ] Configure environment variables in Docker
  - TZ (timezone)
  - PORT
  - DATABASE_PATH
- [ ] Set up volume mount for /data
- [ ] Test Docker build locally
- [ ] Test docker-compose up
- [ ] Verify database persistence across container restarts
- [ ] Update Unraid deployment guide with actual image name
- [ ] Test deployment on Unraid (if available)

### Deliverables
- Working Docker image
- Docker Compose configuration
- Verified deployment on Unraid

---

## Phase 11: Testing & Documentation

### Goals
- Add comprehensive tests
- Complete documentation
- Prepare for production use

### Tasks
- [ ] Write unit tests for utility functions
- [ ] Write integration tests for API endpoints
- [ ] Write component tests for critical UI components
- [ ] Add end-to-end tests with Playwright (optional)
- [ ] Update README with final setup instructions
- [ ] Verify all documentation is accurate
- [ ] Add contributing guidelines (if open-sourcing)
- [ ] Create backup/restore documentation
- [ ] Add troubleshooting section to docs

### Deliverables
- Test coverage for critical paths
- Complete and accurate documentation
- Production-ready application

---

## Optional Future Enhancements

These are not part of the core MVP but could be added later:

- [ ] Dark mode theme
- [ ] Data visualization charts (weekly/monthly trends)
- [ ] Habit reminders/notifications
- [ ] Habit templates
- [ ] Notes per log entry
- [ ] Habit categories/groups
- [ ] Export to CSV/PDF
- [ ] Multi-language support
- [ ] PWA installation support
- [ ] WebAuthn for authentication
- [ ] Habit streak challenges/gamification

---

## Estimated Timeline

Assuming a single developer working part-time:

- **Phase 0-2**: 1-2 weeks (Setup, Database, API)
- **Phase 3-5**: 2-3 weeks (UI Components, Habit Management, Checklist)
- **Phase 6-7**: 1-2 weeks (Heatmap, Analytics)
- **Phase 8-9**: 1-2 weeks (Bulk Operations, Polish)
- **Phase 10-11**: 1 week (Docker, Testing, Docs)

**Total Estimated Time**: 6-10 weeks for MVP

---

## Dependencies Between Phases

- Phase 1 (Database) must be complete before Phase 2 (API)
- Phase 2 (API) must be complete before Phase 4-7 (UI features)
- Phase 3 (UI Components) should be done before Phase 4-7
- Phase 6 (Heatmap) depends on Phase 5 (Checklist) for log data
- Phase 7 (Analytics) can be done in parallel with Phase 6
- Phase 8 (Bulk Operations) depends on Phase 6 (Heatmap)
- Phase 10 (Docker) can be done at any time after Phase 2
- Phase 11 (Testing) should be done throughout, with final push at end

---

## Success Criteria for MVP

The application is considered MVP-complete when:

1. User can create, edit, and delete habits
2. User can mark habits as complete for any date
3. User can view GitHub-style heatmap for each habit
4. User can see basic analytics (streaks, completion rate)
5. Application runs in Docker on Unraid
6. Data persists across container restarts
7. Application is responsive on mobile and desktop
8. Core user flows are tested and working
