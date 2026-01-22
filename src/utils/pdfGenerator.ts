import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';
import { generatePdfWithHtml2Canvas } from './pdfGeneratorHtml2Canvas';
import { preloadFonts } from './fontLoader';
import { fixResumeExportStyles } from './pdfExportFixer';

/**
 * Generates a high-quality PDF from an HTML element using an enhanced rendering process.
 * This function ensures the PDF matches the preview by properly handling styles and layout.
 */
export const generatePdf = async (element: HTMLElement, filename: string): Promise<void> => {
  console.log('Starting PDF generation...');
  
  // Try html2canvas first as it often gives better results
  try {
    console.log('Attempting PDF generation with html2canvas...');
    await generatePdfWithHtml2Canvas(element, filename);
    console.log('PDF generated successfully with html2canvas!');
    return;
  } catch (error) {
    console.warn("html2canvas failed, falling back to dom-to-image-more:", error);
  }

  // Fallback to dom-to-image-more
  console.log('Attempting PDF generation with dom-to-image-more fallback...');
  await generatePdfWithDomToImage(element, filename);
};

/**
 * Fallback PDF generation using dom-to-image-more
 */
export const generatePdfWithDomToImage = async (element: HTMLElement, filename: string): Promise<void> => {
  console.log('Starting dom-to-image-more PDF generation...');
  
  // Create a clean rendering container that matches the original exactly
  const printContainer = document.createElement('div');
  printContainer.style.cssText = `
    position: fixed !important;
    top: -10000px !important;
    left: 0 !important;
    width: ${element.offsetWidth}px !important;
    background: white !important;
    z-index: -1 !important;
    font-family: inherit !important;
  `;

  // Clone the element and preserve all computed styles
  const clonedElement = element.cloneNode(true) as HTMLElement;
  
  // Ensure the cloned element maintains the same dimensions
  clonedElement.style.cssText = `
    width: ${element.offsetWidth}px !important;
    min-height: ${element.offsetHeight}px !important;
    background: white !important;
    padding: ${getComputedStyle(element).padding} !important;
    font-family: ${getComputedStyle(element).fontFamily} !important;
    line-height: ${getComputedStyle(element).lineHeight} !important;
    color: ${getComputedStyle(element).color} !important;
  `;

  printContainer.appendChild(clonedElement);
  document.body.appendChild(printContainer);

  try {
    // Wait for fonts and styles to be fully applied
    await preloadFonts();
    await new Promise(resolve => setTimeout(resolve, 300)); // Increased delay

    // Force style recalculation by accessing offsetHeight
    const height = clonedElement.offsetHeight;
    console.log(`Element dimensions: ${element.offsetWidth}x${height}`);
    
    // APPLY PDF FIXES TO CLONED DOM FOR DOM-TO-IMAGE FALLBACK
    fixResumeExportStyles(document); // Note: Applying to main doc context for the temporary print container
    
    // Copy all CSS rules to inline styles for better PDF preservation
    await inlineStyles(clonedElement);

    // Generate the image with exact dimensions and higher quality
    console.log('Creating canvas with dom-to-image...');
    const canvas = await domtoimage.toCanvas(clonedElement, {
      quality: 1.0,
      bgcolor: '#ffffff',
      width: clonedElement.offsetWidth,
      height: height,
      cacheBust: true,
      style: {
        'font-smooth': 'always',
        '-webkit-font-smoothing': 'antialiased',
        '-moz-osx-font-smoothing': 'grayscale'
      }
    });

    console.log(`Canvas created: ${canvas.width}x${canvas.height}`);

    // Create PDF with standard US Letter size
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'letter' // Standard 8.5" x 11" (612 x 792 pts)
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 612 pts
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 792 pts
    
    // Calculate dimensions
    const imgWidth = clonedElement.offsetWidth;
    const imgHeight = height;
    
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

    // Always try to fit on one page first by scaling
    if (scaleFactor >= 0.5) { // If scale is reasonable (at least 50%)
      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
    } else {
      // If content is too large even with scaling, use multiple pages
      const actualScale = availableWidth / imgWidth; // Scale to full width
      const scaledWidth = imgWidth * actualScale;
      const heightPerPage = pdfHeight - (marginY * 2);
      const numPages = Math.ceil((imgHeight * actualScale) / heightPerPage);
      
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
          
          const pageImgData = pageCanvas.toDataURL('image/png', 1.0);
          pdf.addImage(pageImgData, 'PNG', marginX, marginY, scaledWidth, destHeight);
        }
      }
    }
    
    console.log('Saving PDF...');
    pdf.save(filename);
    console.log('PDF saved successfully with dom-to-image-more!');

  } catch (error) {
    console.error("DOM-to-image PDF generation error:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : 'Unknown error');
    if (error instanceof Error && error.message.includes('tainted')) {
      throw new Error("PDF generation failed due to cross-origin content. Please ensure all images are from the same domain.");
    }
    throw new Error(`Failed to generate PDF with fallback method: ${error instanceof Error ? error.message : 'Unknown error'}`);
  } finally {
    // Cleanup
    if (document.body.contains(printContainer)) {
      document.body.removeChild(printContainer);
    }
  }
};

/**
 * Inlines all computed styles to preserve appearance in PDF
 */
async function inlineStyles(element: HTMLElement): Promise<void> {
  const elements = [element, ...element.querySelectorAll('*')] as HTMLElement[];
  
  for (const el of elements) {
    const computedStyle = getComputedStyle(el);
    const inlineStyle: string[] = [];
    
    // Important properties for PDF generation
    const importantProps = [
      'font-family', 'font-size', 'font-weight', 'font-style',
      'color', 'background-color', 'background', 'border',
      'border-color', 'border-style', 'border-width',
      'margin', 'padding', 'width', 'height', 'line-height',
      'text-align', 'text-decoration', 'display', 'position',
      'top', 'left', 'right', 'bottom', 'z-index'
    ];
    
    for (const prop of importantProps) {
      const value = computedStyle.getPropertyValue(prop);
      if (value && value !== 'initial' && value !== 'normal') {
        inlineStyle.push(`${prop}: ${value} !important`);
      }
    }
    
    if (inlineStyle.length > 0) {
      el.style.cssText = inlineStyle.join('; ');
    }
  }
}
