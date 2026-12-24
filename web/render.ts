import { formatCents, lineTotalCents, subtotalCents, taxCents, totalCents, type Invoice } from "../src/invoice.js";

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ENTITIES[c]!);
}

function formatRate(rate: number): string {
  return new Intl.NumberFormat("en-IE", { style: "percent", maximumFractionDigits: 2 }).format(rate);
}

function summaryRow(label: string, cents: number): string {
  return `
      <tr>
        <th scope="row" colspan="3">${label}</th>
        <td>${formatCents(cents)}</td>
      </tr>`;
}

/** Invoice as an HTML fragment. All free text is escaped, so it is safe to assign to innerHTML. */
export function renderInvoice(inv: Invoice): string {
  const items = inv.items.map(
    (i) => `
      <tr>
        <th scope="row">${escapeHtml(i.description)}</th>
        <td>${i.quantity}</td>
        <td>${formatCents(i.unitCents)}</td>
        <td>${formatCents(lineTotalCents(i))}</td>
      </tr>`,
  );

  return `
  <header class="summary">
    <h1>Invoice ${escapeHtml(inv.number)}</h1>
    <p class="customer">Billed to <strong>${escapeHtml(inv.customer)}</strong></p>
    <p class="amount">Total <strong>${formatCents(totalCents(inv))}</strong></p>
  </header>
  <table>
    <caption>Line items</caption>
    <thead>
      <tr>
        <th scope="col">Description</th>
        <th scope="col">Qty</th>
        <th scope="col">Unit</th>
        <th scope="col">Amount</th>
      </tr>
    </thead>
    <tbody>${items.join("")}
    </tbody>
    <tfoot>${summaryRow("Subtotal", subtotalCents(inv))}${summaryRow(`Tax (${formatRate(inv.taxRate)})`, taxCents(inv))}${summaryRow("Total", totalCents(inv))}
    </tfoot>
  </table>`;
}
