export const fixResumeExportStyles = (scope: Document | HTMLElement) => {
    // Helper to query within scope
    const query = (selector: string) => {
         if (scope instanceof Document) {
             return scope.querySelectorAll(selector);
         } else {
             return scope.querySelectorAll(selector);
         }
    };

    // 1. Force explicit block display for structural containers
    const blocks = query('section, .section-content, .experience-item, .project-item, .education-item');
    blocks.forEach(el => {
        (el as HTMLElement).style.display = 'block';
        (el as HTMLElement).style.width = '100%';
    });

    // 2. Fix inline text collapsing and merging
    const textElements = query('p, li, span, h1, h2, h3, h4, div');
    textElements.forEach(el => {
        const style = (el as HTMLElement).style;
        style.whiteSpace = 'normal';
        style.wordBreak = 'break-word';
        style.overflowWrap = 'break-word';
        style.maxWidth = '100%';
        
        // Ensure explicit spacing (prevents collapse)
        style.letterSpacing = '0.02em';
        if (!style.lineHeight) style.lineHeight = '1.5';
    });

    // 3. Fix icon alignment and overlapping
    const icons = query('svg, img, .icon');
    icons.forEach(el => {
        const style = (el as HTMLElement).style;
        style.display = 'inline-block';
        style.verticalAlign = 'middle';
        style.minWidth = '16px'; 
        style.marginRight = '8px'; 
        style.maxWidth = '24px';
        style.height = 'auto';
        style.position = 'relative'; // Helps with z-index overlap
    });

    // 4. Flexbox fallback for PDF engines (convert complex flex to table/block)
    const flexRows = query('.flex');
    flexRows.forEach(el => {
        const style = (el as HTMLElement).style;
        // Keep flex for simple layouts, but enforce gaps
        style.gap = '12px'; 
        style.alignItems = 'center'; // Vertical alignment fix
        
        // For wrapping flex containers (like skills), ensure strict spacing
        if (style.flexWrap === 'wrap') {
           style.marginBottom = '8px';
           style.display = 'block'; // Fallback to block for wrapping containers if flex acts up
           
           // Apply to children instead
            const children = el.children;
            for (let i = 0; i < children.length; i++) {
                const child = children[i] as HTMLElement;
                child.style.display = 'inline-block';
                child.style.marginRight = '8px';
                child.style.marginBottom = '8px';
            }
        }
    });

    // 5. Explicit container width for A4/Letter
    // validation check
    let container: HTMLElement | null = null;
    if (scope instanceof Document) {
         container = scope.getElementById('resume-preview-content');
    } else {
         container = scope.querySelector('#resume-preview-content') || (scope as HTMLElement);
    }

    if (container) {
        container.style.width = '794px'; // Standard A4 width in pixels at 96 DPI
        container.style.margin = '0 auto';
        container.style.overflow = 'hidden';
        container.style.backgroundColor = '#ffffff';
    }
};
