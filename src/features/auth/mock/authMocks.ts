// Sample patient from the app spec. Used in mock mode (USE_MOCK_AUTH).
export const MOCK_PATIENT = {
  email: "akshay.bodakhe@thinkitive.com",
  dateOfBirth: "07/31/2001", // MM/DD/YYYY, the format the date field uses
  code: "123456", // the invitation code, and also the 2FA code mock mode "emails"
} as const;

// In-memory only: "Set password" overwrites it for the rest of the session.
// The default lets a returning patient sign in without activating first.
export const mockAccount = { password: "Pass@123" };

// Stand-ins for the tokens the backend hands between steps.
export const MOCK_ACTIVATION_TOKEN = "mock-activation-token";
export const MOCK_MFA_TOKEN = "mock-mfa-token";
