import { describe, expect, it } from "vitest";
import type { Invoice } from "../src/invoice.js";
import { renderInvoice } from "./render.js";

const inv: Invoice = {
  number: "INV-001",
  customer: "Acme",
  taxRate: 0.2,
  items: [
    { description: "Design", quantity: 3, unitCents: 12_000 },
    { description: "Hosting", quantity: 1, unitCents: 2_550 },
  ],
};

/** The text of each table row, cells separated by a pipe. */
const rows = (html: string) =>
  [...html.matchAll(/<tr>(.*?)<\/tr>/gs)].map((row) =>
    [...row[1]!.matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/gs)].map((cell) => cell[1]).join("|"),
  );

describe("renderInvoice", () => {
  it("shows each line item, the subtotal, the tax and the total", () => {
    expect(rows(renderInvoice(inv))).toEqual([
      "Description|Qty|Unit|Amount",
      "Design|3|€120.00|€360.00",
      "Hosting|1|€25.50|€25.50",
      "Subtotal|€385.50",
      "Tax (20%)|€77.10",
      "Total|€462.60",
    ]);
  });

  it("leads with the total, above the line items", () => {
    const [summary] = renderInvoice(inv).split("<table>");
    expect(summary).toContain("Total <strong>€462.60</strong>");
  });

  it("rounds line amounts like the subtotal and the CSV", () => {
    const items = [{ description: "Fabric", quantity: 0.7, unitCents: 165 }];
    const html = rows(renderInvoice({ ...inv, items }));
    expect(html).toContain("Fabric|0.7|€1.65|€1.16");
    expect(html).toContain("Subtotal|€1.16");
  });

  it("escapes item descriptions, the customer name and the invoice number", () => {
    const hostile = `<img src=x onerror="alert('1')"> & co`;
    const escaped = "&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt; &amp; co";
    const html = renderInvoice({
      ...inv,
      number: hostile,
      customer: hostile,
      items: [{ description: hostile, quantity: 1, unitCents: 100 }],
    });
    expect(html).not.toContain("<img");
    expect(html).toContain(`<h1>Invoice ${escaped}</h1>`);
    expect(html).toContain(`<strong>${escaped}</strong>`);
    expect(html).toContain(`<th scope="row">${escaped}</th>`);
  });

  it("keeps fractional tax rates in the label", () => {
    expect(renderInvoice({ ...inv, taxRate: 0.055 })).toContain("Tax (5.5%)");
  });
});
