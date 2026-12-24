export interface LineItem {
  description: string;
  quantity: number;
  /** Unit price in cents, to keep money out of floating point. */
  unitCents: number;
}

export interface Invoice {
  number: string;
  customer: string;
  items: LineItem[];
  /** Tax rate as a fraction, e.g. 0.2 for 20%. */
  taxRate: number;
}

/**
 * Line total rounded to the nearest cent. Halves round away from zero, so a refund cancels its charge.
 * toPrecision drops float noise first: 1.005 * 100 is 100.49999999999999, but means 100.5.
 */
export function lineTotalCents(item: LineItem): number {
  const exact = Number((item.quantity * item.unitCents).toPrecision(15));
  return Math.sign(exact) * Math.round(Math.abs(exact));
}

/** Sum of the rounded line totals, so the lines always add up to it. */
export function subtotalCents(inv: Invoice): number {
  return inv.items.reduce((sum, i) => sum + lineTotalCents(i), 0);
}

export function taxCents(inv: Invoice): number {
  return Math.round(subtotalCents(inv) * inv.taxRate);
}

export function totalCents(inv: Invoice): number {
  return subtotalCents(inv) + taxCents(inv);
}

export function formatCents(cents: number, currency = "EUR", locale = "en-IE"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}

/** Plain decimal with two places, e.g. 12000 -> "120.00". Integer maths only. */
function decimalCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** Quote a field per RFC 4180 when it contains a comma, quote, CR or LF. */
function csvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Prefix text a spreadsheet could run as a formula with a single quote (CSV injection). */
function neutralizeFormula(text: string): string {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

/** Invoice as RFC 4180 CSV (CRLF line breaks), ending with subtotal, tax and total rows. */
export function toCsv(inv: Invoice): string {
  const rows = [
    ["description", "quantity", "unit", "line_total"],
    ...inv.items.map((i) => [
      csvField(neutralizeFormula(i.description)),
      String(i.quantity),
      decimalCents(i.unitCents),
      decimalCents(lineTotalCents(i)),
    ]),
    ["subtotal", "", "", decimalCents(subtotalCents(inv))],
    ["tax", "", "", decimalCents(taxCents(inv))],
    ["total", "", "", decimalCents(totalCents(inv))],
  ];
  return rows.map((r) => r.join(",")).join("\r\n") + "\r\n";
}
