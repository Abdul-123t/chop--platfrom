export function confirmSignOut(onLogout: () => void): void {
  if (window.confirm('Sign out of CHOP Admin?')) onLogout();
}
