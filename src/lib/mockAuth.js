export const googleAccount = {
  email: "google@example.test",
  username: "Google Preview",
};

// Browser-only preview tickets. The server owns issuance and expiry at integration.
export function previewToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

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
