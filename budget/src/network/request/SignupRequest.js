export function createSignupRequest({
  username,
  email,
  phone,
  fullName,
  password,
  confirm_password,
  confirmPassword,
}) {
  return {
    username: (username || '').trim(),
    email: (email || '').trim().toLowerCase(),
    phone: (phone || '').trim(),
    full_name: (fullName || username || '').trim(),
    password: password ?? '',
    confirm_password: confirm_password ?? confirmPassword ?? '',
  };
}
