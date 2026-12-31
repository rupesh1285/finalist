/** Signs up or logs in, keeps the token, and throws a readable error if it did not work. */
export async function authRequest(path, body) {
  let response;
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. It may be waking up, so try again in a minute.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  localStorage.setItem('token', data.token);
}
