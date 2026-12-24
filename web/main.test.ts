import { afterEach, describe, expect, it, vi } from "vitest";
import { toCsv } from "../src/invoice.js";
import { renderInvoice } from "./render.js";
import { sampleInvoice } from "./sample.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("invoice page", () => {
  it("renders the sample invoice and downloads the output of toCsv from the button", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    const container = { innerHTML: "" };
    const button = Object.assign(new EventTarget(), { hidden: true });
    const link = { href: "", download: "", click: vi.fn() };
    const elements: Record<string, unknown> = { "#invoice": container, "#download-csv": button };
    vi.stubGlobal("document", {
      querySelector: (selector: string) => elements[selector] ?? null,
      createElement: () => link,
    });
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:csv");
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    await import("./main.js");
    expect(container.innerHTML).toBe(renderInvoice(sampleInvoice));
    expect(button.hidden).toBe(false);
    expect(link.click).not.toHaveBeenCalled();

    button.dispatchEvent(new Event("click"));
    expect(link).toMatchObject({ href: "blob:csv", download: "INV-001.csv" });
    expect(link.click).toHaveBeenCalledOnce();
    const blob = createObjectURL.mock.calls[0]![0] as Blob;
    expect(await blob.text()).toBe(toCsv(sampleInvoice));

    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:csv");
  });
});
