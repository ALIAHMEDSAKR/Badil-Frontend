export const googleAccount = {
  email: "google@example.test",
  username: "Google Preview",
};

export function accountId(email) {
  return "account:" + email.trim().toLowerCase();
}

// Preview only. Keep comparisons in memory, outside the public account fields.
export function mockCredential(password) {
  return (candidate) => password === candidate;
}

export function loginDestination(workspace) {
  return workspace?.profile && workspace.verification === "approved"
    ? "/offers"
    : "/app/profile";
}
