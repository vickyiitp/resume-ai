// src/utils/pdfExportFixer.ts

/**
 * Normalizes the DOM structure for PDF export to prevent overlaps and layout issues.
 * This is crucial for html2canvas/dom-to-image renderers which can struggle with 
 * modern CSS (flex/grid) and font metrics.
 */
export const fixResumeExportStyles = (scope: Document | HTMLElement) => {
    // Helper to query within scope
    const query = (selector: string) => {
        return scope.querySelectorAll(selector);
    };

    const element = scope instanceof Document ? scope.body : scope as HTMLElement;

    // 1. Force container sizing
    const containers = query('.resume-preview-container, #resume-preview-content, .professional-grid');
    containers.forEach(el => {
        (el as HTMLElement).style.width = '794px'; // A4 width
        (el as HTMLElement).style.maxWidth = '794px';
        (el as HTMLElement).style.minHeight = '1123px'; // A4 height
        (el as HTMLElement).style.overflow = 'visible';
        (el as HTMLElement).style.display = 'block'; // Block prevents flex scaling issues
        (el as HTMLElement).style.margin = '0 auto';
    });

    // 2. Fix Text Overlaps & Wrapping
    const textElements = query('p, li, span, h1, h2, h3, h4, div:not(.flex)');
    textElements.forEach(el => {
        const style = (el as HTMLElement).style;
        style.whiteSpace = 'normal';
        style.wordBreak = 'break-word';
        style.overflowWrap = 'break-word';
        style.height = 'auto'; // Let height grow naturally
    });

    // 3. Fix Flexbox Gaps (PDF engines often ignore `gap` property)
    const flexContainers = query('.flex');
    flexContainers.forEach(el => {
        const style = (el as HTMLElement).style;
        // If it's a row, ensure spacing via margins on children
        if (getComputedStyle(el).flexDirection === 'row' || style.flexDirection === 'row' || !style.flexDirection) {
            const children = el.children;
            for (let i = 0; i < children.length - 1; i++) {
                 (children[i] as HTMLElement).style.marginRight = '8px';
            }
        }
        // If it's a column, ensure vertical spacing
        if (getComputedStyle(el).flexDirection === 'column' || style.flexDirection === 'column') {
             const children = el.children;
             for (let i = 0; i < children.length - 1; i++) {
                  (children[i] as HTMLElement).style.marginBottom = '4px';
             }
        }
    });

    // 4. Handle Icons explicitly to prevent overlap with text
    const icons = query('svg, img');
    icons.forEach(el => {
        const style = (el as HTMLElement).style;
        style.display = 'inline-block';
        style.verticalAlign = 'middle';
        style.marginRight = '6px'; // Enforce gap between icon and text
        style.position = 'relative';
        style.top = '-1px'; // Visual alignment adjustment
    });

    // 5. Contact Info Sections (Row based)
    const contactRows = query('.contact-info > div');
    contactRows.forEach(el => {
        const style = (el as HTMLElement).style;
        style.display = 'flex';
        style.alignItems = 'center';
        style.marginBottom = '4px'; // Spacing between contact rows
    });

    // 6. Sidebar vs Main Content (Professional Template)
    // Sometimes the float/flex mix causes sidebar to overlap main content
    const sidebar = query('.professional-sidebar')[0] as HTMLElement;
    const main = query('.professional-main')[0] as HTMLElement;
    
    if (sidebar && main) {
        sidebar.style.float = 'left';
        sidebar.style.width = '30%';
        sidebar.style.marginRight = '2%';
        
        main.style.float = 'right';
        main.style.width = '68%';
        
        // Clearfix for parent
        const parent = sidebar.parentElement;
        if (parent) {
            parent.style.overflow = 'hidden'; 
            parent.style.display = 'block'; // Remove flex from grid parent
        }
    }
};
