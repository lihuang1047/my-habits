# API Route Specifications

This document defines all API endpoints for the `my-habits` SvelteKit application. All endpoints return JSON and use standard HTTP status codes.

---

## Base URL
`/api`

---

## Authentication
Since this is a single-user application, authentication is optional but recommended for deployment. If implemented, use a simple API key or basic auth header:
```
Authorization: Bearer <API_KEY>
```

---

## Error Response Format
All endpoints return errors in the following format:
```json
{
  "error": "Error message description",
  "code": "ERROR_CODE"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (invalid input)
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

---

## Habits Endpoints

### GET /api/habits
List all habits with optional filtering.

**Query Parameters:**
- `archived` (optional, boolean): If `true`, includes archived habits. Default: `false`
- `tag` (optional, string): Filter habits by tag name

**Response (200):**
```json
{
  "habits": [
    {
      "id": 1,
      "name": "Morning Exercise",
      "active_days": "1111111",
      "archived": false,
      "created_at": 1704067200,
      "updated_at": 1704067200,
      "tags": ["Health", "Fitness"]
    }
  ]
}
```

---

### POST /api/habits
Create a new habit.

**Request Body:**
```json
{
  "name": "Morning Exercise",
  "active_days": "1111111",
  "tags": ["Health", "Fitness"]
}
```

**Fields:**
- `name` (string, required): Habit name (max 100 chars)
- `active_days` (string, required): 7-character binary string (Mon-Sun), e.g., `"1111111"` for daily
- `tags` (array of strings, optional): Array of tag names

**Response (201):**
```json
{
  "id": 1,
  "name": "Morning Exercise",
  "active_days": "1111111",
  "archived": false,
  "created_at": 1704067200,
  "updated_at": 1704067200,
  "tags": ["Health", "Fitness"]
}
```

**Error (409):** Habit name already exists

---

### PUT /api/habits/[id]
Update an existing habit.

**Request Body:**
```json
{
  "name": "Morning Exercise",
  "active_days": "1111100",
  "archived": false,
  "tags": ["Health"]
}
```

**Fields:**
- `name` (string, optional): New habit name
- `active_days` (string, optional): New active days schedule
- `archived` (boolean, optional): Archive status
- `tags` (array of strings, optional): Replace all tags with this array

**Response (200):**
```json
{
  "id": 1,
  "name": "Morning Exercise",
  "active_days": "1111100",
  "archived": false,
  "created_at": 1704067200,
  "updated_at": 1704153600,
  "tags": ["Health"]
}
```

**Error (404):** Habit not found

---

### DELETE /api/habits/[id]
Delete a habit and all its associated logs.

**Response (204):** No content

**Error (404):** Habit not found

---

## Logs Endpoints

### GET /api/logs
Get logs for a specific habit or date range.

**Query Parameters:**
- `habit_id` (optional, integer): Filter by habit ID
- `start_date` (optional, string): Start date in YYYY-MM-DD format
- `end_date` (optional, string): End date in YYYY-MM-DD format

**Response (200):**
```json
{
  "logs": [
    {
      "id": 1,
      "habit_id": 1,
      "log_date": "2024-01-01",
      "created_at": 1704067200
    }
  ]
}
```

---

### POST /api/logs
Create a log entry (mark habit as complete for a date).

**Request Body:**
```json
{
  "habit_id": 1,
  "log_date": "2024-01-01"
}
```

**Fields:**
- `habit_id` (integer, required): ID of the habit
- `log_date` (string, required): Date in YYYY-MM-DD format

**Response (201):**
```json
{
  "id": 1,
  "habit_id": 1,
  "log_date": "2024-01-01",
  "created_at": 1704067200
}
```

**Error (409):** Log already exists for this habit and date

---

### DELETE /api/logs/[id]
Delete a log entry.

**Response (204):** No content

**Error (404):** Log not found

---

### PUT /api/logs/toggle
Toggle a log entry for a habit on a specific date. Creates if doesn't exist, deletes if it does.

**Request Body:**
```json
{
  "habit_id": 1,
  "log_date": "2024-01-01"
}
```

**Fields:**
- `habit_id` (integer, required): ID of the habit
- `log_date` (string, required): Date in YYYY-MM-DD format

**Response (200):**
```json
{
  "action": "created" | "deleted",
  "log": {
    "id": 1,
    "habit_id": 1,
    "log_date": "2024-01-01",
    "created_at": 1704067200
  }
}
```

If deleted, `log` will be `null`.

---

## Tags Endpoints

### GET /api/tags
List all tags.

**Response (200):**
```json
{
  "tags": [
    {
      "id": 1,
      "name": "Health",
      "created_at": 1704067200
    }
  ]
}
```

---

### POST /api/tags
Create a new tag.

**Request Body:**
```json
{
  "name": "Health"
}
```

**Fields:**
- `name` (string, required): Tag name (max 50 chars)

**Response (201):**
```json
{
  "id": 1,
  "name": "Health",
  "created_at": 1704067200
}
```

**Error (409):** Tag name already exists

---

### DELETE /api/tags/[id]
Delete a tag and remove it from all habits.

**Response (204):** No content

**Error (404):** Tag not found

---

## Habit-Tags Association Endpoints

### POST /api/habits/[id]/tags
Add a tag to a habit.

**Request Body:**
```json
{
  "tag_name": "Health"
}
```

**Fields:**
- `tag_name` (string, required): Name of the tag to add (creates if doesn't exist)

**Response (200):**
```json
{
  "habit_id": 1,
  "tag_id": 1,
  "tag_name": "Health"
}
```

**Error (404):** Habit not found

---

### DELETE /api/habits/[id]/tags/[tagId]
Remove a tag from a habit.

**Response (204):** No content

**Error (404):** Habit or tag not found

---

## Analytics Endpoints

### GET /api/habits/[id]/analytics
Get analytics for a specific habit.

**Query Parameters:**
- `start_date` (optional, string): Start date for calculations (default: habit creation date)
- `end_date` (optional, string): End date for calculations (default: today)

**Response (200):**
```json
{
  "habit_id": 1,
  "total_completions": 45,
  "current_streak": 7,
  "longest_streak": {
    "length": 21,
    "start_date": "2024-01-01",
    "end_date": "2024-01-21"
  },
  "completion_rate": 0.85,
  "scheduled_days": 50,
  "completed_days": 45
}
```

**Fields:**
- `total_completions` (integer): Total number of logged completions
- `current_streak` (integer): Current consecutive completed days
- `longest_streak` (object): Longest streak achieved with date range
- `completion_rate` (float): Percentage of scheduled days completed (0.0 to 1.0)
- `scheduled_days` (integer): Total scheduled days in the date range
- `completed_days` (integer): Total completed days in the date range

**Error (404):** Habit not found

---

## Bulk Operations

### POST /api/logs/bulk
Create or delete multiple log entries in a single request.

**Request Body:**
```json
{
  "logs": [
    {
      "habit_id": 1,
      "log_date": "2024-01-01",
      "action": "create" | "delete"
    },
    {
      "habit_id": 1,
      "log_date": "2024-01-02",
      "action": "create"
    }
  ]
}
```

**Fields:**
- `logs` (array, required): Array of log operations
  - `habit_id` (integer, required): ID of the habit
  - `log_date` (string, required): Date in YYYY-MM-DD format
  - `action` (string, required): Either "create" or "delete"

**Response (200):**
```json
{
  "created": 2,
  "deleted": 0,
  "errors": []
}
```

If any operations fail, they will be listed in the `errors` array with details.

---

## Data Export

### GET /api/export
Export all data as JSON for backup purposes.

**Response (200):**
```json
{
  "habits": [...],
  "logs": [...],
  "tags": [...],
  "exported_at": "2024-01-01T00:00:00Z"
}
```

---

### POST /api/import
Import data from a JSON export file.

**Request Body:**
```json
{
  "habits": [...],
  "logs": [...],
  "tags": [...]
}
```

**Response (200):**
```json
{
  "habits_imported": 10,
  "logs_imported": 150,
  "tags_imported": 5,
  "errors": []
}
```

**Warning:** This operation may overwrite existing data. Use with caution.
