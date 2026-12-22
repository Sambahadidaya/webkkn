import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

/**
 * Generator dokumen PDF ringan berbasis `pdf-lib` (bebas binary Chromium berat).
 * @param {object} params
 * @param {string} params.title
 * @param {string[]} params.lines
 * @returns {Promise<Uint8Array>}
 */
export async function createSimpleReportPdf({ title, lines = [] }) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let y = 790;
  page.drawText(String(title || 'Laporan Kelurahan Sukaluyu'), {
    x: 48,
    y,
    size: 16,
    font: fontBold,
    color: rgb(0.06, 0.46, 0.43),
  });

  y -= 28;
  for (const line of lines) {
    if (y < 60) break;
    page.drawText(String(line), {
      x: 48,
      y,
      size: 10.5,
      font: fontRegular,
      color: rgb(0.15, 0.18, 0.24),
    });
    y -= 18;
  }

  return pdfDoc.save();
}
