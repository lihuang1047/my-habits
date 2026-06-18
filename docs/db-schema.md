# Database Schema Design: SQLite

This document outlines the SQLite database schema for the `my-habits` application, designed for efficiency, data integrity, and support for all features defined in the PRD.

---

## 1. `habits` Table

Stores information about each habit or routine the user tracks.

| Column Name   | Data Type | Constraints                                     | Description                                                |
| :------------ | :-------- | :---------------------------------------------- | :--------------------------------------------------------- |
| `id`          | INTEGER   | PRIMARY KEY AUTOINCREMENT                       | Unique identifier for the habit                            |
| `name`        | TEXT      | NOT NULL UNIQUE                                 | Display name of the habit (e.g., "Gym", "Morning Routine") |
| `active_days` | TEXT      | NOT NULL DEFAULT '1111111'                      | 7-character binary string (Mon-Sun), e.g., '1110000' for Mon/Tue/Wed. '1' for active, '0' for inactive. |
| `archived`    | BOOLEAN   | NOT NULL DEFAULT FALSE                          | If true, habit is hidden but historical data persists      |
| `created_at`  | INTEGER   | NOT NULL DEFAULT (strftime('%s', 'now'))        | Unix timestamp of when the habit was created               |
| `updated_at`  | INTEGER   | NOT NULL DEFAULT (strftime('%s', 'now'))        | Unix timestamp of last update                              |

**Indexes:**
*   `idx_habits_name` on `name` (for fast lookup and unique constraint enforcement).
*   `idx_habits_archived` on `archived` (for filtering active habits).

---

## 2. `logs` Table

Records individual completions of habits. Each entry represents a single completion of a habit on a specific date.

| Column Name | Data Type | Constraints                                     | Description                                                |
| :---------- | :-------- | :---------------------------------------------- | :--------------------------------------------------------- |
| `id`        | INTEGER   | PRIMARY KEY AUTOINCREMENT                       | Unique identifier for the log entry                        |
| `habit_id`  | INTEGER   | NOT NULL, FOREIGN KEY REFERENCES `habits(id)` ON DELETE CASCADE | Links to the `habits` table                                |
| `log_date`  | TEXT      | NOT NULL                                        | Date of completion in YYYY-MM-DD format (e.g., '2023-10-27') |
| `created_at`| INTEGER   | NOT NULL DEFAULT (strftime('%s', 'now'))        | Unix timestamp of when the log was recorded                |

**Indexes:**
*   `idx_logs_habit_id_log_date` on `(habit_id, log_date)` (Composite index for fast lookups of habit completions on specific dates, crucial for heatmaps and preventing duplicate logs).
*   `idx_logs_log_date` on `log_date` (for efficient queries across all habits for a given date, e.g., daily checklist).

**Unique Constraint:**
*   `UNIQUE (habit_id, log_date)`: Ensures a habit can only be logged once per day.

---

## 3. `tags` Table

Stores the unique names of all tags.

| Column Name | Data Type | Constraints                                     | Description                        |
| :---------- | :-------- | :---------------------------------------------- | :--------------------------------- |
| `id`        | INTEGER   | PRIMARY KEY AUTOINCREMENT                       | Unique identifier for the tag      |
| `name`      | TEXT      | NOT NULL UNIQUE                                 | Name of the tag (e.g., "Health")   |
| `created_at`| INTEGER   | NOT NULL DEFAULT (strftime('%s', 'now'))        | Unix timestamp of creation         |
| `updated_at`| INTEGER   | NOT NULL DEFAULT (strftime('%s', 'now'))        | Unix timestamp of last update      |

**Indexes:**
*   `idx_tags_name` on `name` (for fast lookup and unique constraint enforcement).

---

## 4. `habit_tags` Table (Junction Table)

Links habits to their associated tags (many-to-many relationship).

| Column Name | Data Type | Constraints                                     | Description                        |
| :---------- | :-------- | :---------------------------------------------- | :--------------------------------- |
| `habit_id`  | INTEGER   | NOT NULL, FOREIGN KEY REFERENCES `habits(id)` ON DELETE CASCADE | Links to the `habits` table        |
| `tag_id`    | INTEGER   | NOT NULL, FOREIGN KEY REFERENCES `tags(id)` ON DELETE CASCADE   | Links to the `tags` table          |
| `created_at`| INTEGER   | NOT NULL DEFAULT (strftime('%s', 'now'))        | Unix timestamp of creation         |

**Indexes:**
*   `idx_habit_tags_habit_id` on `habit_id`.
*   `idx_habit_tags_tag_id` on `tag_id`.

**Unique Constraint:**
*   `UNIQUE (habit_id, tag_id)`: Ensures a habit can only be associated with a specific tag once.

---

### Rationale for Design Choices:

*   **`active_days` as TEXT (Binary String)**: This compact format for `active_days` makes it easy to store and parse which days a habit is scheduled. It avoids complex many-to-many relationships for simple daily scheduling, simplifying queries.
*   **`log_date` as TEXT (YYYY-MM-DD)**: Storing dates as text in `YYYY-MM-DD` format in SQLite allows for easy lexicographical sorting and filtering by date without complex date functions, which is highly efficient for range queries (e.g., getting logs for a year for the heatmap).
*   **Unix Timestamps for `created_at`/`updated_at`**: `strftime('%s', 'now')` stores timestamps as integers (seconds since epoch), which are efficient for storage and comparison.
*   **`ON DELETE CASCADE`**: When a habit or tag is deleted, all associated `logs` and `habit_tags` entries are automatically removed, preventing orphaned data.
*   **Composite Index on `logs(habit_id, log_date)`**: This is critical for the performance of the heatmap, allowing the database to quickly find all completion records for a specific habit within a date range.
*   **`UNIQUE (habit_id, log_date)` in `logs`**: Prevents accidental duplicate logging for the same habit on the same day.
