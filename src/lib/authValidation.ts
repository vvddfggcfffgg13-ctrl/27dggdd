export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,30}$/;

export function validateLoginForm(email: string, password: string): string | null {
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (!password) {
    return 'يرجى إدخال كلمة المرور.';
  }
  return null;
}

export function validateSignupForm(input: {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}): string | null {
  if (input.fullName.trim().length < 2) {
    return 'يرجى إدخال الاسم الكامل (حرفان على الأقل).';
  }
  if (!USERNAME_REGEX.test(input.username.trim())) {
    return 'اسم المستخدم يجب أن يكون بين 3 و30 حرفاً باللغة الإنجليزية أو الأرقام أو (_ . -).';
  }
  if (!EMAIL_REGEX.test(input.email.trim())) {
    return 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (input.password.length < 6) {
    return 'كلمة المرور يجب أن تتكون من 6 أحرف أو أرقام على الأقل.';
  }
  if (input.password !== input.confirmPassword) {
    return 'كلمة المرور وتأكيد كلمة المرور غير متطابقتين.';
  }
  return null;
}

export function validateForgotForm(email: string): string | null {
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'يرجى إدخال البريد الإلكتروني المرتبط بحسابك.';
  }
  return null;
}
