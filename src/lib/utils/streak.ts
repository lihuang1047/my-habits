import { isDateActive, getPreviousDay, formatDate } from './date.js';

export interface StreakInfo {
	current: number;
	longest: number;
	longestStart: string;
	longestEnd: string;
}

/**
 * Calculate the current streak for a habit
 * A streak is consecutive scheduled active days completed
 */
export function calculateCurrentStreak(
	logs: string[],
	activeDays: string,
	today: string = formatDate(new Date())
): number {
	if (logs.length === 0) return 0;

	const sortedLogs = [...logs].sort().reverse();
	let streak = 0;
	let checkDate = today;

	// Check if today is completed or if we should start from yesterday
	const todayCompleted = sortedLogs.includes(today);
	if (!todayCompleted) {
		// If today is not completed but is scheduled, streak is broken
		if (isDateActive(today, activeDays)) {
			return 0;
		}
		// If today is not scheduled, start checking from yesterday
		checkDate = getPreviousDay(today);
	}

	// Count consecutive completed days
	while (true) {
		if (isDateActive(checkDate, activeDays)) {
			if (sortedLogs.includes(checkDate)) {
				streak++;
				checkDate = getPreviousDay(checkDate);
			} else {
				break;
			}
		} else {
			// Skip non-scheduled days
			checkDate = getPreviousDay(checkDate);
			// Safety check to prevent infinite loop
			if (streak > 365) break;
		}
	}

	return streak;
}

/**
 * Calculate the longest streak for a habit
 */
export function calculateLongestStreak(
	logs: string[],
	activeDays: string
): { length: number; startDate: string; endDate: string } {
	if (logs.length === 0) {
		return { length: 0, startDate: '', endDate: '' };
	}

	const sortedLogs = [...logs].sort();
	let longestStreak = 0;
	let longestStart = '';
	let longestEnd = '';
	let currentStreak = 0;
	let currentStart = '';
	let prevDate = '';

	for (const log of sortedLogs) {
		if (isDateActive(log, activeDays)) {
			if (currentStreak === 0) {
				currentStreak = 1;
				currentStart = log;
			} else {
				// Check if consecutive (considering scheduled days)
				const prev = getPreviousDay(log);
				if (prev === prevDate || !isDateActive(prev, activeDays)) {
					currentStreak++;
				} else {
					// Streak broken
					if (currentStreak > longestStreak) {
						longestStreak = currentStreak;
						longestStart = currentStart;
						longestEnd = prevDate;
					}
					currentStreak = 1;
					currentStart = log;
				}
			}
			prevDate = log;
		}
	}

	// Check final streak
	if (currentStreak > longestStreak) {
		longestStreak = currentStreak;
		longestStart = currentStart;
		longestEnd = prevDate;
	}

	return {
		length: longestStreak,
		startDate: longestStart,
		endDate: longestEnd
	};
}

/**
 * Calculate completion rate for a habit
 * Returns percentage of scheduled active days completed
 */
export function calculateCompletionRate(
	logs: string[],
	activeDays: string,
	startDate: string,
	endDate: string = formatDate(new Date())
): number {
	if (logs.length === 0) return 0;

	let scheduledDays = 0;
	let completedDays = 0;

	let currentDate = startDate;
	while (currentDate <= endDate) {
		if (isDateActive(currentDate, activeDays)) {
			scheduledDays++;
			if (logs.includes(currentDate)) {
				completedDays++;
			}
		}
		currentDate = getPreviousDay(currentDate);
	}

	if (scheduledDays === 0) return 0;
	return Math.round((completedDays / scheduledDays) * 100);
}
