# Component Architecture

This document outlines the SvelteKit application structure, component hierarchy, and data flow patterns for the `my-habits` application.

---

## Directory Structure

```
src/
├── lib/
│   ├── components/
│   │   ├── habit/
│   │   │   ├── HabitCard.svelte
│   │   │   ├── HabitHeatmap.svelte
│   │   │   ├── HabitStats.svelte
│   │   │   └── HabitForm.svelte
│   │   ├── checklist/
│   │   │   ├── DailyChecklist.svelte
│   │   │   ├── DateNavigator.svelte
│   │   │   └── HabitCheckbox.svelte
│   │   ├── tags/
│   │   │   ├── TagBadge.svelte
│   │   │   ├── TagSelector.svelte
│   │   │   └── TagManager.svelte
│   │   └── ui/
│   │       ├── Button.svelte
│   │       ├── Input.svelte
│   │       ├── Modal.svelte
│   │       └── Toast.svelte
│   ├── stores/
│   │   ├── habits.ts
│   │   ├── logs.ts
│   │   ├── tags.ts
│   │   └── ui.ts
│   ├── utils/
│   │   ├── date.ts
│   │   ├── streak.ts
│   │   └── validation.ts
│   └── db/
│       ├── client.ts
│       ├── schema.ts
│       └── queries.ts
├── routes/
│   ├── +layout.svelte
│   ├── +layout.server.ts
│   ├── +page.svelte
│   ├── +page.server.ts
│   ├── checklist/
│   │   └── +page.svelte
│   ├── habits/
│   │   ├── +page.svelte
│   │   ├── [id]/
│   │   │   ├── +page.svelte
│   │   │   └── +page.server.ts
│   │   └── +page.server.ts
│   ├── settings/
│   │   ├── +page.svelte
│   │   └── +page.server.ts
│   └── api/
│       ├── habits/
│       │   ├── +server.ts
│       │   ├── [id]/
│       │   │   └── +server.ts
│       │   └── [id]/
│       │       └── tags/
│       │           └── +server.ts
│       ├── logs/
│       │   ├── +server.ts
│       │   ├── [id]/
│       │   │   └── +server.ts
│       │   ├── toggle/
│       │   │   └── +server.ts
│       │   └── bulk/
│       │       └── +server.ts
│       ├── tags/
│       │   ├── +server.ts
│       │   └── [id]/
│       │       └── +server.ts
│       ├── export/
│       │   └── +server.ts
│       └── import/
│           └── +server.ts
└── app.html
```

---

## Core Components

### Habit Components

#### `HabitCard.svelte`
**Purpose:** Display a habit summary in list view with quick stats.

**Props:**
- `habit: Habit` - The habit object
- `onEdit: (habit: Habit) => void` - Callback for edit action
- `onDelete: (habitId: number) => void` - Callback for delete action

**Features:**
- Shows habit name, tags, current streak
- Click to view detail page
- Edit/delete buttons

---

#### `HabitHeatmap.svelte`
**Purpose:** GitHub-style contribution graph showing yearly completion history.

**Props:**
- `habitId: number` - The habit ID to render heatmap for
- `year: number` - The year to display (default: current year)
- `onCellClick: (date: string) => void` - Callback when a cell is clicked

**Features:**
- 53-week grid (Sunday-Saturday columns)
- Color opacity based on completion status
- Interactive cell clicking for toggling logs
- Horizontal scroll on mobile
- Tooltip on hover showing date and status

**Data Flow:**
- Fetches logs for the habit and year via API
- Computes completion status for each day
- Renders grid with Tailwind CSS

---

#### `HabitStats.svelte`
**Purpose:** Display analytics cards for a habit.

**Props:**
- `habitId: number` - The habit ID
- `startDate?: string` - Optional start date for calculations
- `endDate?: string` - Optional end date for calculations

**Features:**
- Total completions
- Current streak
- Longest streak with date range
- Completion rate percentage

**Data Flow:**
- Fetches analytics from `/api/habits/[id]/analytics`
- Displays in card layout

---

#### `HabitForm.svelte`
**Purpose:** Form for creating or editing habits.

**Props:**
- `habit?: Habit` - Optional habit for edit mode (undefined = create mode)
- `onSubmit: (data: HabitFormData) => void` - Callback on form submit
- `onCancel: () => void` - Callback on cancel

**Features:**
- Name input
- Day-of-week checkboxes (Mon-Sun)
- Tag selector with autocomplete
- Archive toggle (edit mode only)
- Form validation

---

### Checklist Components

#### `DailyChecklist.svelte`
**Purpose:** Main checklist view for a specific date.

**Props:**
- `selectedDate: Date` - The date to display checklist for
- `onDateChange: (date: Date) => void` - Callback when date changes

**Features:**
- Lists all active habits for the selected date
- Filters by `active_days` schedule
- Large touch-friendly checkboxes
- Shows completion status
- Quick toggle on click

**Data Flow:**
- Fetches habits via `/api/habits`
- Fetches logs for selected date via `/api/logs?log_date=YYYY-MM-DD`
- Merges data to show completion status
- Calls `/api/logs/toggle` on checkbox change

---

#### `DateNavigator.svelte`
**Purpose:** Date picker and navigation control.

**Props:**
- `selectedDate: Date` - Currently selected date
- `onDateChange: (date: Date) => void` - Callback when date changes

**Features:**
- Previous/next day buttons
- Today button
- Calendar date picker
- Display of selected date in readable format

---

#### `HabitCheckbox.svelte`
**Purpose:** Individual habit checkbox with label.

**Props:**
- `habit: Habit` - The habit object
- `completed: boolean` - Completion status
- `onToggle: () => void` - Callback on toggle

**Features:**
- Large touch target (min 44px)
- Visual feedback on toggle
- Habit name and tags display
- Loading state during API call

---

### Tag Components

#### `TagBadge.svelte`
**Purpose:** Display a single tag as a colored badge.

**Props:**
- `name: string` - Tag name
- `removable?: boolean` - Show remove button
- `onRemove?: () => void` - Callback on remove

**Features:**
- Consistent color based on tag name hash
- Small, rounded badge styling
- Remove button with X icon

---

#### `TagSelector.svelte`
**Purpose:** Multi-select dropdown for tags.

**Props:**
- `selectedTags: string[]` - Currently selected tag names
- `onChange: (tags: string[]) => void` - Callback on selection change
- `availableTags?: string[]` - Optional list of available tags

**Features:**
- Dropdown with search/filter
- Checkbox selection
- Create new tag option
- Display selected tags as badges

---

#### `TagManager.svelte`
**Purpose:** Full tag management interface.

**Props:**
- None (uses stores)

**Features:**
- List all tags
- Create new tag
- Delete tag
- Show tag usage count

---

### UI Components

#### `Button.svelte`
**Purpose:** Reusable button component.

**Props:**
- `type: 'button' | 'submit' | 'reset'` - Button type
- `variant: 'primary' | 'secondary' | 'danger' | 'ghost'` - Visual variant
- `size: 'sm' | 'md' | 'lg'` - Size variant
- `disabled?: boolean` - Disabled state
- `loading?: boolean` - Loading state with spinner

**Features:**
- Consistent styling across app
- Loading state support
- Disabled state handling

---

#### `Input.svelte`
**Purpose:** Reusable text input component.

**Props:**
- `type: 'text' | 'email' | 'password' | 'date'` - Input type
- `value: string` - Input value
- `onInput: (value: string) => void` - Callback on input
- `placeholder?: string` - Placeholder text
- `error?: string` - Error message
- `label?: string` - Label text

**Features:**
- Consistent styling
- Error state display
- Label support

---

#### `Modal.svelte`
**Purpose:** Modal/dialog overlay.

**Props:**
- `open: boolean` - Modal open state
- `onClose: () => void` - Callback on close
- `title: string` - Modal title

**Slots:**
- `default` - Modal content

**Features:**
- Backdrop overlay
- Close on ESC key
- Close on backdrop click
- Focus trap

---

#### `Toast.svelte`
**Purpose:** Temporary notification messages.

**Props:**
- `message: string` - Toast message
- `type: 'success' | 'error' | 'info'` - Toast type
- `duration?: number` - Auto-dismiss duration (ms)

**Features:**
- Auto-dismiss after duration
- Manual dismiss button
- Stack multiple toasts

---

## Svelte Stores

### `habits.ts`
**Purpose:** Global state for habits.

**Stores:**
- `habits: Writable<Habit[]>` - All habits
- `activeHabits: Derived<Habit[]>` - Filtered non-archived habits
- `archivedHabits: Derived<Habit[]>` - Filtered archived habits

**Actions:**
- `loadHabits()` - Fetch habits from API
- `createHabit(data: HabitFormData)` - Create new habit
- `updateHabit(id: number, data: Partial<Habit>)` - Update habit
- `deleteHabit(id: number)` - Delete habit
- `archiveHabit(id: number, archived: boolean)` - Toggle archive status

---

### `logs.ts`
**Purpose:** Global state for completion logs.

**Stores:**
- `logs: Writable<Log[]>` - All logs
- `logsByHabit: Derived<Map<number, Log[]>>` - Logs grouped by habit ID
- `logsByDate: Derived<Map<string, Log[]>>` - Logs grouped by date

**Actions:**
- `loadLogs(params?: LogQuery)` - Fetch logs from API
- `toggleLog(habitId: number, date: string)` - Toggle log for habit/date
- `createLog(data: LogData)` - Create log entry
- `deleteLog(id: number)` - Delete log entry
- `bulkToggle(operations: BulkLogOperation[])` - Batch toggle operations

---

### `tags.ts`
**Purpose:** Global state for tags.

**Stores:**
- `tags: Writable<Tag[]>` - All tags

**Actions:**
- `loadTags()` - Fetch tags from API
- `createTag(name: string)` - Create new tag
- `deleteTag(id: number)` - Delete tag

---

### `ui.ts`
**Purpose:** UI state management.

**Stores:**
- `selectedDate: Writable<Date>` - Currently selected date
- `selectedHabitId: Writable<number | null>` - Currently selected habit
- `toastQueue: Writable<Toast[]>` - Toast notification queue
- `modalOpen: Writable<boolean>` - Modal open state

**Actions:**
- `showToast(message: string, type: ToastType)` - Add toast to queue
- `openModal()` - Open modal
- `closeModal()` - Close modal

---

## Utility Functions

### `date.ts`
**Purpose:** Date manipulation and formatting utilities.

**Functions:**
- `formatDate(date: Date): string` - Format as YYYY-MM-DD
- `parseDate(dateStr: string): Date` - Parse YYYY-MM-DD to Date
- `getStartOfWeek(date: Date): Date` - Get Sunday of week
- `getEndOfWeek(date: Date): Date` - Get Saturday of week
- `getWeekOfYear(date: Date): number` - Get week number (0-52)
- `isDateInSchedule(date: Date, activeDays: string): boolean` - Check if date matches active days
- `getDaysInYear(year: number): Date[]` - Get all dates in a year

---

### `streak.ts`
**Purpose:** Streak calculation utilities.

**Functions:**
- `calculateCurrentStreak(logs: Log[], habit: Habit, today: Date): number` - Calculate current streak
- `calculateLongestStreak(logs: Log[], habit: Habit): { length: number, start: string, end: string }` - Find longest streak
- `calculateCompletionRate(logs: Log[], habit: Habit, startDate: Date, endDate: Date): number` - Calculate completion rate (0-1)

---

### `validation.ts`
**Purpose:** Input validation utilities.

**Functions:**
- `validateHabitName(name: string): { valid: boolean, error?: string }` - Validate habit name
- `validateActiveDays(activeDays: string): { valid: boolean, error?: string }` - Validate active days format
- `validateTagName(name: string): { valid: boolean, error?: string }` - Validate tag name
- `validateDate(dateStr: string): { valid: boolean, error?: string }` - Validate YYYY-MM-DD format

---

## Database Layer

### `client.ts`
**Purpose:** SQLite database client initialization.

**Functions:**
- `getDb(): Database` - Get or create database connection
- `initDb(): void` - Initialize database schema

---

### `schema.ts`
**Purpose:** Database schema definitions (if using Prisma or similar ORM).

**Exports:**
- Table schemas matching `db-schema.md`
- Type definitions for TypeScript

---

### `queries.ts`
**Purpose:** Database query functions.

**Functions:**
- `getHabits(filters?: HabitFilters): Habit[]` - Query habits
- `getHabitById(id: number): Habit | null` - Get single habit
- `createHabit(data: HabitData): Habit` - Insert habit
- `updateHabit(id: number, data: Partial<HabitData>): Habit` - Update habit
- `deleteHabit(id: number): void` - Delete habit
- `getLogs(filters?: LogFilters): Log[]` - Query logs
- `createLog(data: LogData): Log` - Insert log
- `deleteLog(id: number): void` - Delete log
- `getTags(): Tag[]` - Query tags
- `createTag(name: string): Tag` - Insert tag
- `deleteTag(id: number): void` - Delete tag
- `getHabitTags(habitId: number): Tag[]` - Get tags for habit
- `addHabitTag(habitId: number, tagId: number): void` - Add tag to habit
- `removeHabitTag(habitId: number, tagId: number): void` - Remove tag from habit

---

## Route Structure

### `/` (Home)
**File:** `routes/+page.svelte`
**Purpose:** Redirect to checklist page (default view)

---

### `/checklist`
**File:** `routes/checklist/+page.svelte`
**Purpose:** Daily checklist view with date navigator

**Components:**
- `DateNavigator`
- `DailyChecklist`

**Data Loading:**
- Load habits on page load
- Load logs for selected date

---

### `/habits`
**File:** `routes/habits/+page.svelte`
**Purpose:** List view of all habits with quick stats

**Components:**
- `HabitCard` (repeated for each habit)
- Floating action button to create new habit

**Data Loading:**
- Load all habits on page load

---

### `/habits/[id]`
**File:** `routes/habits/[id]/+page.svelte`
**Purpose:** Detail view for a single habit with heatmap and analytics

**Components:**
- `HabitHeatmap`
- `HabitStats`
- `HabitForm` (edit mode)

**Data Loading:**
- Load habit by ID
- Load logs for habit
- Load analytics for habit

---

### `/settings`
**File:** `routes/settings/+page.svelte`
**Purpose:** Settings and habit management

**Components:**
- `HabitForm` (create mode)
- `TagManager`
- Data export/import buttons

**Data Loading:**
- Load all habits
- Load all tags

---

## Data Flow Patterns

### Server-Side Data Loading
Use SvelteKit's `+page.server.ts` or `+layout.server.ts` for initial data loads:
- Load data in `load()` function
- Pass to page as props
- Use for SEO-critical or initial render data

### Client-Side State Management
Use Svelte stores for interactive data:
- Initial load from server
- Updates via API calls
- Store updates trigger UI reactivity
- Optimistic UI updates where appropriate

### Form Handling
- Use SvelteKit form actions for server-side form processing
- Use client-side validation before submission
- Show loading states during API calls
- Display success/error toasts

### Error Handling
- Try/catch around API calls
- Display error toasts for user feedback
- Log errors to console for debugging
- Graceful fallbacks for failed data loads

---

## Responsive Design Strategy

### Mobile (< 768px)
- Bottom navigation bar with 3 tabs
- Single-column layouts
- Horizontal scroll for heatmaps
- Touch-friendly targets (min 44px)

### Tablet (768px - 1024px)
- Side navigation or top navigation
- Two-column layouts where appropriate
- Full-width heatmaps

### Desktop (> 1024px)
- Dual-pane dashboard layout
- Left pane: checklist and date navigator
- Right pane: selected habit details
- Full-width heatmaps

---

## Performance Considerations

### Code Splitting
- Lazy load habit detail components
- Dynamic imports for heavy components (heatmaps)

### Data Caching
- Cache habit data in stores
- Invalidate cache on mutations
- Use SWR pattern for revalidation

### Database Optimization
- Use indexed queries as defined in schema
- Batch operations where possible
- Connection pooling for SQLite

### Bundle Size
- Tree-shake unused components
- Minimize external dependencies
- Use Svelte's built-in optimizations
