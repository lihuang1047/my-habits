import { format, parseISO, startOfWeek, endOfWeek, addDays, subDays, isToday, isYesterday } from 'date-fns';

/**
 * Format a date string to a readable format
 */
export function formatDate(date: string | Date, formatStr: string = 'yyyy-MM-dd'): string {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return format(dateObj, formatStr);
}

/**
 * Get the start of the week (Sunday) for a given date
 */
export function getWeekStart(date: string | Date = new Date()): Date {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return startOfWeek(dateObj, { weekStartsOn: 0 });
}

/**
 * Get the end of the week (Saturday) for a given date
 */
export function getWeekEnd(date: string | Date = new Date()): Date {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return endOfWeek(dateObj, { weekStartsOn: 0 });
}

/**
 * Get all dates in a week
 */
export function getWeekDates(date: string | Date = new Date()): string[] {
	const weekStart = getWeekStart(date);
	const dates: string[] = [];
	for (let i = 0; i < 7; i++) {
		dates.push(format(addDays(weekStart, i), 'yyyy-MM-dd'));
	}
	return dates;
}

/**
 * Check if a date is today
 */
export function isDateToday(date: string | Date): boolean {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return isToday(dateObj);
}

/**
 * Check if a date is yesterday
 */
export function isDateYesterday(date: string | Date): boolean {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return isYesterday(dateObj);
}

/**
 * Get the day of the week (0-6, Sunday-Saturday)
 */
export function getDayOfWeek(date: string | Date): number {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return dateObj.getDay();
}

/**
 * Check if a date is active for a habit based on active_days string
 * active_days is a 7-character binary string (Mon-Sun), e.g., '1110000' for Mon/Tue/Wed
 */
export function isDateActive(date: string | Date, activeDays: string): boolean {
	const dayOfWeek = getDayOfWeek(date);
	// Map dayOfWeek (0=Sunday) to active_days index (0=Monday)
	// active_days: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
	const index = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
	return activeDays[index] === '1';
}

/**
 * Get the previous day's date string
 */
export function getPreviousDay(date: string | Date = new Date()): string {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return format(subDays(dateObj, 1), 'yyyy-MM-dd');
}

/**
 * Get the next day's date string
 */
export function getNextDay(date: string | Date = new Date()): string {
	const dateObj = typeof date === 'string' ? parseISO(date) : date;
	return format(addDays(dateObj, 1), 'yyyy-MM-dd');
}
