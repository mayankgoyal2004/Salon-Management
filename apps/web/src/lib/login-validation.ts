export type LoginField = 'emailOrPhone' | 'password';

export type LoginErrors = Partial<Record<LoginField, string>>;

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value: string) {
  const digits = value.replace(/[\s\-()+]/g, '');
  return /^\d{8,15}$/.test(digits);
}

export function validateEmailOrPhone(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Email or phone is required';
  if (trimmed.includes('@')) {
    if (!isValidEmail(trimmed)) return 'Enter a valid email address';
    return undefined;
  }
  if (!isValidPhone(trimmed)) return 'Enter a valid phone number (8–15 digits)';
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return 'Password is required';
  if (value.length < 6) return 'Password must be at least 6 characters';
  return undefined;
}

export function validateLoginForm(values: {
  emailOrPhone: string;
  password: string;
}): LoginErrors {
  const errors: LoginErrors = {};
  const emailError = validateEmailOrPhone(values.emailOrPhone);
  const passwordError = validatePassword(values.password);
  if (emailError) errors.emailOrPhone = emailError;
  if (passwordError) errors.password = passwordError;
  return errors;
}
