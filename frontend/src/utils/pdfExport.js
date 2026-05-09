export const exportToPDF = async (elementId, filename = 'security-report.pdf') => {
    const element = document.getElementById(elementId);
    if (!element) {
        alert('Report content not found.');
        return;
    }

    try {
        // Dynamic import to avoid Vite caching issues
        const html2pdf = (await import('html2pdf.js')).default;
        
        const opt = {
            margin: [0.5, 0.5, 0.5, 0.5],
            filename: filename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, letterRendering: true },
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        };
        
        await html2pdf().set(opt).from(element).save();
    } catch (error) {
        console.error('PDF generation error:', error);
        // Fallback to browser print
        const originalTitle = document.title;
        document.title = filename.replace('.pdf', '');
        window.print();
        document.title = originalTitle;
    }
};