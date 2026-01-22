import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { preloadFonts } from './fontLoader';
import { fixResumeExportStyles } from './pdfExportFixer';

/**
 * Alternative PDF generator using html2canvas for better style preservation
 */
export const generatePdfWithHtml2Canvas = async (element: HTMLElement, filename: string): Promise<void> => {
  try {
    console.log('Starting PDF generation with html2canvas...');
    
    // Ensure all fonts are loaded
    await preloadFonts();
    console.log('Fonts loaded successfully');

    // Create high-quality canvas with reduced scale to prevent memory issues
    console.log('Creating canvas...');
    const canvas = await html2canvas(element, {
      scale: 2, // Reduced from 3 to 2 for better performance
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: true, // Enable logging for debugging
      width: element.offsetWidth,
      height: element.offsetHeight,
      onclone: (clonedDoc) => {
        console.log('Cloning document for canvas...');
        
        // APPLY CSS FIXES FOR PDF EXPORT
        console.log('Applying PDF export style fixes...');
        fixResumeExportStyles(clonedDoc);

        // Ensure fonts are applied in cloned document
        const style = clonedDoc.createElement('style');
        style.textContent = `
          @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Inter:wght@400;500;600;700;800&family=Lato:ital,wght@0,400;0,700;1,400&family=Lora:wght@700&display=swap');
          * { font-family: inherit !important; }
        `;
        clonedDoc.head.appendChild(style);
      }
    });
    
    console.log(`Canvas created: ${canvas.width}x${canvas.height}`);

    // Use standard US Letter size (8.5" x 11")
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'letter' // Standard 8.5" x 11" (612 x 792 pts)
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 612 pts
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 792 pts
    
    // Calculate dimensions
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    // Use minimal margins (10pt each side) to maximize page usage
    const marginX = 10;
    const marginY = 10;
    const availableWidth = pdfWidth - (marginX * 2);
    const availableHeight = pdfHeight - (marginY * 2);
    
    // Calculate scale to fill the page as much as possible
    const scaleFactorWidth = availableWidth / imgWidth;
    const scaleFactorHeight = availableHeight / imgHeight;
    
    // Use the larger scale factor that still fits on the page
    const scaleFactor = Math.min(scaleFactorWidth, scaleFactorHeight);
    
    const finalWidth = imgWidth * scaleFactor;
    const finalHeight = imgHeight * scaleFactor;
    
    // Center the content on the page
    const x = (pdfWidth - finalWidth) / 2;
    const y = (pdfHeight - finalHeight) / 2;

    console.log(`PDF dimensions: ${finalWidth}x${finalHeight}, scale: ${scaleFactor.toFixed(3)}`);

    // Always try to fit on one page first by scaling aggressively
    if (scaleFactor >= 0.3) { // Even allow smaller scale if needed (30%)
      console.log('Adding single page to PDF...');
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
    } else {
      console.log('Content too large, using multiple pages...');
      // If content is too large even with scaling, use multiple pages
      const actualScale = availableWidth / imgWidth; // Scale to full width
      const scaledWidth = imgWidth * actualScale;
      const heightPerPage = pdfHeight - (marginY * 2);
      const numPages = Math.ceil((imgHeight * actualScale) / heightPerPage);
      
      console.log(`Creating ${numPages} pages...`);
      
      for (let pageNum = 0; pageNum < numPages; pageNum++) {
        if (pageNum > 0) {
          pdf.addPage();
        }
        
        const sourceY = (pageNum * heightPerPage) / actualScale;
        const sourceHeight = Math.min(heightPerPage / actualScale, imgHeight - sourceY);
        const destHeight = sourceHeight * actualScale;
        
        if (sourceHeight > 0) {
          // Create a cropped canvas for this page
          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = imgWidth;
          pageCanvas.height = sourceHeight;
          const pageCtx = pageCanvas.getContext('2d')!;
          
          pageCtx.drawImage(
            canvas,
            0, sourceY, imgWidth, sourceHeight,
            0, 0, imgWidth, sourceHeight
          );
          
          const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.95);
          pdf.addImage(pageImgData, 'JPEG', marginX, marginY, scaledWidth, destHeight);
        }
      }
    }
    
    // Save the PDF
    console.log('Saving PDF...');
    pdf.save(filename);
    console.log('PDF saved successfully!');

  } catch (error) {
    console.error("HTML2Canvas PDF generation error:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : 'Unknown error');
    throw new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};