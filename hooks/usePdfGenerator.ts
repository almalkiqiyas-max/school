import { useState, useCallback } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type Orientation = 'portrait' | 'landscape';

const generatePage = async (pdf: jsPDF, pageElement: HTMLElement) => {
    await document.fonts.ready;

    const canvas = await html2canvas(pageElement, {
        scale: 3, // Increased scale for better quality
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);
};


export const usePdfGenerator = () => {
    const [isProcessing, setIsProcessing] = useState(false);

    const generateSinglePagePdf = useCallback(async (
        pageElement: HTMLElement | null,
        orientation: Orientation,
        filename: string
    ) => {
        if (!pageElement || isProcessing) return;
        setIsProcessing(true);
        try {
            const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
            await generatePage(pdf, pageElement);
            pdf.save(filename);
        } catch (error) {
            console.error("Error generating single page PDF:", error);
        } finally {
            setIsProcessing(false);
        }
    }, [isProcessing]);

    const generateMultiPagePdf = useCallback(async (
        pageElements: (HTMLElement | null)[],
        orientation: Orientation,
        filename: string
    ) => {
        if (pageElements.some(el => !el) || isProcessing) return;
        setIsProcessing(true);
        try {
            const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
            
            for (let i = 0; i < pageElements.length; i++) {
                if (i > 0) {
                    pdf.addPage();
                }
                await generatePage(pdf, pageElements[i]!);
            }
            
            pdf.save(filename);
        } catch (error) {
            console.error("Error generating multi-page PDF:", error);
        } finally {
            setIsProcessing(false);
        }
    }, [isProcessing]);
    
    return {
        isProcessing,
        generateSinglePagePdf,
        generateMultiPagePdf,
    };
};