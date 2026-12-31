export function getLoginUrl(returnTo?: string): string {
  const path = returnTo ?? `${window.location.pathname}${window.location.search}`;
  const params = new URLSearchParams({ origin: window.location.origin, returnTo: path });
  return `/api/oauth/start?${params.toString()}`;
}

export function startLogin(returnTo?: string) {
  window.location.href = getLoginUrl(returnTo);
}

export function logoutUrl(): string {
  return '/api/oauth/logout';
}

export function loginErrorMessage(code: string | null): string | null {
  if (!code) return null;
  switch (code) {
    case 'oauth_unavailable':
      return 'Sign-in is not configured yet. Please try again later.';
    case 'state_mismatch':
    case 'bad_state':
      return 'The sign-in attempt expired. Please try again.';
    default:
      return 'Sign-in failed. Please try again.';
  }
}

export function isUnauthorizedError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    (error as { data?: { code?: string } }).data?.code === 'UNAUTHORIZED'
  );
}
