/**
 * Validate habit name
 */
export function validateHabitName(name: string): { valid: boolean; error?: string } {
	if (!name || typeof name !== 'string') {
		return { valid: false, error: 'Name is required' };
	}
	if (name.trim().length === 0) {
		return { valid: false, error: 'Name cannot be empty' };
	}
	if (name.length > 100) {
		return { valid: false, error: 'Name must be less than 100 characters' };
	}
	return { valid: true };
}

/**
 * Validate active_days string
 */
export function validateActiveDays(activeDays: string): { valid: boolean; error?: string } {
	if (!activeDays || typeof activeDays !== 'string') {
		return { valid: false, error: 'Active days is required' };
	}
	if (!/^[01]{7}$/.test(activeDays)) {
		return { valid: false, error: 'Active days must be a 7-character binary string (e.g., 1111111)' };
	}
	return { valid: true };
}

/**
 * Validate tag name
 */
export function validateTagName(name: string): { valid: boolean; error?: string } {
	if (!name || typeof name !== 'string') {
		return { valid: false, error: 'Tag name is required' };
	}
	if (name.trim().length === 0) {
		return { valid: false, error: 'Tag name cannot be empty' };
	}
	if (name.length > 50) {
		return { valid: false, error: 'Tag name must be less than 50 characters' };
	}
	return { valid: true };
}

/**
 * Validate log date
 */
export function validateLogDate(date: string): { valid: boolean; error?: string } {
	if (!date || typeof date !== 'string') {
		return { valid: false, error: 'Date is required' };
	}
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
		return { valid: false, error: 'Date must be in YYYY-MM-DD format' };
	}
	const dateObj = new Date(date);
	if (isNaN(dateObj.getTime())) {
		return { valid: false, error: 'Invalid date' };
	}
	return { valid: true };
}

/**
 * Validate habit ID
 */
export function validateHabitId(id: number): { valid: boolean; error?: string } {
	if (typeof id !== 'number' || isNaN(id) || id <= 0) {
		return { valid: false, error: 'Invalid habit ID' };
	}
	return { valid: true };
}

/**
 * Validate tags array
 */
export function validateTags(tags: any[]): { valid: boolean; error?: string } {
	if (!Array.isArray(tags)) {
		return { valid: false, error: 'Tags must be an array' };
	}
	for (const tag of tags) {
		if (typeof tag !== 'string') {
			return { valid: false, error: 'All tags must be strings' };
		}
		const validation = validateTagName(tag);
		if (!validation.valid) {
			return validation;
		}
	}
	return { valid: true };
}
