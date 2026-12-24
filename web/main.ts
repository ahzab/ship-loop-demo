import { toCsv, type Invoice } from "../src/invoice.js";
import { renderInvoice } from "./render.js";
import { sampleInvoice } from "./sample.js";

function downloadCsv(inv: Invoice): void {
  const url = URL.createObjectURL(new Blob([toCsv(inv)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${inv.number}.csv`;
  link.click();
  // Revoke later: some browsers read the blob after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

document.querySelector<HTMLElement>("#invoice")!.innerHTML = renderInvoice(sampleInvoice);

const button = document.querySelector<HTMLButtonElement>("#download-csv")!;
button.addEventListener("click", () => downloadCsv(sampleInvoice));
button.hidden = false;
