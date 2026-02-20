/**
 * Input validation utilities
 * Strong password: min 8 chars, uppercase, lowercase, number, special char
 * Special char: any non-alphanumeric character (!@#$%^&* etc.)
 */
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates email format
 */
export function isValidEmail(email) {
  return EMAIL_REGEX.test(email);
}

/**
 * Validates strong password
 */
export function isValidPassword(password) {
  return PASSWORD_REGEX.test(password);
}
