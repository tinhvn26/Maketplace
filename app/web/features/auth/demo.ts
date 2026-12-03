// Seeded by app/api/demo (see its README). Emails are public; the shared password stays in DEMO_PASSWORD.
export const DEMO_ACCOUNTS = {
  buyer: "buyer@demo.example.com",
  seller: "seller.fashion@demo.example.com",
  admin: "admin@demo.example.com",
} as const;

export type DemoRole = keyof typeof DEMO_ACCOUNTS;
