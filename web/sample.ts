import type { Invoice } from "../src/invoice.js";

export const sampleInvoice: Invoice = {
  number: "INV-001",
  customer: "Acme & Sons",
  taxRate: 0.2,
  items: [
    { description: "Design, round 2", quantity: 3, unitCents: 12_000 },
    { description: "Hosting (monthly)", quantity: 1, unitCents: 2_550 },
    { description: "Support hours", quantity: 5, unitCents: 6_495 },
  ],
};
