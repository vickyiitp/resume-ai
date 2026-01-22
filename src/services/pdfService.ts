import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';

/**
 * Generates a high-quality PDF from an HTML element using a robust, multi-step rendering process.
 * This function is designed for maximum fidelity, ensuring the final PDF is a pixel-perfect
 * representation of the on-screen preview.
 * 
 * @param {HTMLElement} element - The source element from the DOM to be rendered into the PDF.
 * @param {string} filename - The desired filename for the downloaded PDF file (e.g., "John_Doe_Resume.pdf").
 * @returns {Promise<void>} A promise that resolves when the PDF has been successfully generated and saved, or rejects with an error.
 */
export const generatePdf = async (element: HTMLElement, filename: string): Promise<void> => {
  // --- Stage 1: Create a "Clean Room" for Rendering ---
  // To ensure a perfect capture, we clone the target element and render it in an isolated,
  // off-screen container. This prevents any styles from the live UI (like focus rings or hover effects)
  // from contaminating the PDF output.
  const printContainer = document.createElement('div');
  printContainer.classList.add('print-container');
  
  const clonedElement = element.cloneNode(true) as HTMLElement;
  printContainer.appendChild(clonedElement);
  document.body.appendChild(printContainer);

  try {
    // --- Stage 2: Wait for All Assets to be Ready ---
    // This is the most critical step for preventing layout and font issues.
    
    // a) Wait for web fonts (e.g., Google Fonts) to be fully downloaded and ready.
    // This prevents the PDF from being rendered with incorrect fallback fonts.
    await document.fonts.ready;

    // b) Add a minimal delay. This acts as a final safeguard, giving the browser's rendering
    // engine a moment to complete its final layout calculations and paint cycle with the correct fonts.
    await new Promise(resolve => setTimeout(resolve, 50));

    // --- Stage 3: Capture the Element as a High-Quality Image ---
    // We convert the clean, fully-rendered element into a PNG image data URL.
    // Using a PNG ensures that all colors and details are preserved perfectly.
    const dataUrl = await domtoimage.toPng(clonedElement, {
      quality: 1.0,       // Use highest quality compression.
      bgcolor: '#ffffff', // Explicitly set a white background to avoid transparency issues.
      width: clonedElement.offsetWidth,
      height: clonedElement.offsetHeight,
      cacheBust: true,    // Force a fresh render every time, ignoring any browser cache.
    });
    
    // --- Stage 4: Create and Configure the PDF Document ---
    // A new jsPDF document is created in US Letter size (8.5x11 inches).
    const pdf = new jsPDF('p', 'in', 'letter');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Calculate the image's aspect ratio to ensure it fits perfectly on the page
    // without being stretched or distorted.
    const imgProps = pdf.getImageProperties(dataUrl);
    const aspectRatio = imgProps.width / imgProps.height;
    
    let imgWidth = pdfWidth;
    let imgHeight = imgWidth / aspectRatio;
    
    // If the content is taller than a single page, scale it down to fit.
    if (imgHeight > pdfHeight) {
      imgHeight = pdfHeight;
      imgWidth = imgHeight * aspectRatio;
    }

    // --- Stage 5: Add Image to PDF and Save ---
    // The captured PNG is added to the first page of the PDF document.
    pdf.addImage(dataUrl, 'PNG', 0, 0, imgWidth, imgHeight);
    
    // Trigger the browser's download prompt for the user.
    pdf.save(filename);

  } catch (error) {
    console.error("A critical error occurred during PDF generation:", error);
    // Provide a more user-friendly error message.
    if (error instanceof Error && error.message.includes('tainted')) {
      throw new Error("PDF generation failed due to a cross-origin image. Please ensure all images are hosted on this domain or are Base64 encoded.");
    }
    throw new Error("An unexpected error occurred while generating the PDF. Please try again.");
  } finally {
    // --- Stage 6: Cleanup ---
    // It's crucial to always remove the off-screen container from the DOM
    // to  prevent memory leaks or unintended side effects.
    if (document.body.contains(printContainer)) {
      document.body.removeChild(printContainer);
    }
  }
};
