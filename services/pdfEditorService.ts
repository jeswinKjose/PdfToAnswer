import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { PdfAnnotation } from '../types';

export async function saveModifiedPdf(fileUrl: string, annotations: PdfAnnotation[], fileName: string) {
  try {
    // 1. Fetch original PDF
    const existingPdfBytes = await fetch(fileUrl).then(res => res.arrayBuffer());

    // 2. Load into pdf-lib
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    
    // 3. Embed font
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // 4. Apply annotations
    const pages = pdfDoc.getPages();
    
    for (const ann of annotations) {
      // Pages are 0-indexed in pdf-lib, but we use 1-based in UI
      const pageIndex = ann.page - 1;
      if (pageIndex < 0 || pageIndex >= pages.length) continue;

      const page = pages[pageIndex];
      const { width, height } = page.getSize();

      // Convert percentage coordinates to PDF points
      // PDF coordinate system starts at Bottom-Left
      // Web coordinate system starts at Top-Left
      
      const x = (ann.x / 100) * width;
      // Flip Y axis for PDF (height - y_from_top)
      const y = height - ((ann.y / 100) * height);

      // Draw text
      // We adjust y slightly by fontSize to account for baseline difference roughly
      page.drawText(ann.text, {
        x: x,
        y: y - (ann.size * 0.8), 
        size: ann.size,
        font: helveticaFont,
        color: rgb(0, 0, 0), // Default black
      });
    }

    // 5. Save and Download
    const pdfBytes = await pdfDoc.save();
    
    // Create download link
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `edited_${fileName}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
  } catch (error) {
    console.error("Error saving PDF:", error);
    throw new Error("Failed to save changes to PDF.");
  }
}