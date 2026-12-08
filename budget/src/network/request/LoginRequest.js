export function createLoginRequest({ identifier, username, email, password }) {
  const loginValue = (identifier ?? username ?? email ?? '').trim();
  return {
    username: loginValue,
    password: password ?? '',
  };
}
