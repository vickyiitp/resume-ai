/**
 * Ensures all fonts are properly loaded before PDF generation
 */
export const preloadFonts = async (): Promise<void> => {
  const fonts = [
    { family: 'Inter', weight: '400' },
    { family: 'Inter', weight: '500' },
    { family: 'Inter', weight: '600' },
    { family: 'Inter', weight: '700' },
    { family: 'Inter', weight: '800' },
    { family: 'Lato', weight: '400' },
    { family: 'Lato', weight: '700' },
    { family: 'Lora', weight: '700' },
    { family: 'Dancing Script', weight: '700' },
  ];

  // Wait for document fonts to be ready
  await document.fonts.ready;

  // Create a promise for each font to ensure they're loaded
  const fontPromises = fonts.map(font => {
    return document.fonts.load(`${font.weight} 16px "${font.family}"`);
  });

  try {
    await Promise.all(fontPromises);
    console.log('All fonts loaded successfully');
  } catch (error) {
    console.warn('Some fonts failed to load:', error);
  }

  // Additional delay to ensure fonts are rendered
  await new Promise(resolve => setTimeout(resolve, 100));
};