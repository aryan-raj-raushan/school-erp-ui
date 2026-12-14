import { waitForPaint } from "@/lib/card-export";

/**
 * Prints the mounted <PrintSheet> once its images have loaded, and resolves
 * when the print dialog closes. Browsers use the page title as the default
 * "Save as PDF" file name, so it is swapped for the duration of the print.
 */
export async function printSheet(fileName: string): Promise<void> {
  await waitForPaint();
  const images = document.querySelectorAll<HTMLImageElement>("[data-print-sheet] img");
  await Promise.all(Array.from(images, (image) => image.decode().catch(() => undefined)));

  const pageTitle = document.title;
  const closed = new Promise<void>((resolve) => {
    window.addEventListener("afterprint", () => resolve(), { once: true });
  });
  document.title = fileName;
  window.print();
  await closed;
  document.title = pageTitle;
}
