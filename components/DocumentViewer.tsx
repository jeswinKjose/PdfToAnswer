import React, { useState, useRef } from 'react';
import { Document, Page } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Type, Save, Download, X } from 'lucide-react';
import { PdfAnnotation } from '../types';
import { saveModifiedPdf } from '../services/pdfEditorService';

interface DocumentViewerProps {
  fileUrl: string;
  fileName?: string;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ fileUrl, fileName = "document.pdf" }) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  
  // Editor State
  const [isEditMode, setIsEditMode] = useState(false);
  const [annotations, setAnnotations] = useState<PdfAnnotation[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Helper for unique IDs
  const generateId = () => Math.random().toString(36).substr(2, 9);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setPageNumber(1);
  }

  const changePage = (offset: number) => {
    setPageNumber(prev => Math.min(Math.max(1, prev + offset), numPages));
  };

  const handlePageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode) return;

    // Get click coordinates relative to the page container
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert to percentage to be responsive/scale-independent
    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    const newAnnotation: PdfAnnotation = {
      id: generateId(),
      page: pageNumber,
      x: xPercent,
      y: yPercent,
      text: "Type here...",
      size: 12, // Default font size (pt roughly)
      color: "#000000"
    };

    setAnnotations([...annotations, newAnnotation]);
  };

  const updateAnnotation = (id: string, text: string) => {
    setAnnotations(prev => prev.map(ann => ann.id === id ? { ...ann, text } : ann));
  };

  const deleteAnnotation = (id: string) => {
    setAnnotations(prev => prev.filter(ann => ann.id !== id));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveModifiedPdf(fileUrl, annotations, fileName);
    } catch (e) {
      alert("Failed to save PDF. See console.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Toolbar */}
      <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shadow-sm z-10 shrink-0">
         <div className="flex items-center gap-4 text-sm text-slate-600">
            <span className="font-medium">Page {pageNumber} of {numPages || '--'}</span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              <button 
                onClick={() => changePage(-1)} 
                disabled={pageNumber <= 1}
                className="p-1 hover:bg-white rounded shadow-sm disabled:opacity-50 transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                onClick={() => changePage(1)} 
                disabled={pageNumber >= numPages}
                className="p-1 hover:bg-white rounded shadow-sm disabled:opacity-50 transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
         </div>

         <div className="flex items-center gap-3">
             {/* Edit Controls */}
             <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                <button
                   onClick={() => setIsEditMode(!isEditMode)}
                   className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${isEditMode ? 'bg-blue-600 text-white shadow' : 'text-slate-600 hover:bg-white'}`}
                >
                   <Type size={16} />
                   {isEditMode ? 'Editing...' : 'Add Text'}
                </button>
                {annotations.length > 0 && (
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 shadow transition-colors disabled:opacity-50"
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    Save PDF
                  </button>
                )}
             </div>

            <div className="w-[1px] h-6 bg-slate-300 mx-2" />

            <button 
              onClick={() => setScale(s => Math.max(0.5, s - 0.1))}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"
            >
              <ZoomOut size={18} />
            </button>
            <span className="text-xs font-mono w-12 text-center text-slate-500">{Math.round(scale * 100)}%</span>
             <button 
              onClick={() => setScale(s => Math.min(2.5, s + 0.1))}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"
            >
              <ZoomIn size={18} />
            </button>
         </div>
      </div>

      {/* PDF Container */}
      <div className="flex-1 overflow-auto p-8 flex justify-center bg-slate-100/50">
        <div className={`relative shadow-xl transition-shadow ${isEditMode ? 'ring-4 ring-blue-500/20 cursor-text' : ''}`}>
            {/* The Page Wrapper needs to be relative so annotations are positioned correctly */}
            <Document
                file={fileUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                loading={
                    <div className="flex items-center gap-2 text-slate-400 mt-20">
                        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        Loading PDF...
                    </div>
                }
                error={
                    <div className="text-red-500 mt-20 bg-red-50 p-4 rounded-lg border border-red-100">
                        Failed to load PDF.
                    </div>
                }
            >
                {/* 
                  Wrapper div for the page to capture clicks and position overlays.
                  display: inline-block ensures it shrinks to fit the canvas content.
                */}
                <div 
                   className="relative inline-block" 
                   onClick={handlePageClick}
                >
                    <Page 
                        pageNumber={pageNumber} 
                        scale={scale} 
                        renderTextLayer={false} 
                        renderAnnotationLayer={false}
                        className="bg-white"
                    />

                    {/* Annotations Overlay */}
                    {annotations.filter(a => a.page === pageNumber).map((ann) => (
                      <div
                        key={ann.id}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          position: 'absolute',
                          left: `${ann.x}%`,
                          top: `${ann.y}%`,
                          transform: 'translate(0, -50%)', // Align roughly to baseline
                          zIndex: 50,
                        }}
                        className="group"
                      >
                         <input
                           type="text"
                           value={ann.text}
                           onChange={(e) => updateAnnotation(ann.id, e.target.value)}
                           className="bg-transparent border border-transparent hover:border-blue-300 focus:border-blue-500 focus:bg-white/90 focus:ring-2 focus:ring-blue-200 outline-none rounded px-1 py-0.5 text-black font-sans min-w-[50px] w-auto transition-all"
                           style={{ fontSize: `${ann.size * scale}px` }} // Scale font visually
                           autoFocus
                         />
                         <button
                           onClick={() => deleteAnnotation(ann.id)}
                           className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                         >
                           <X size={10} />
                         </button>
                      </div>
                    ))}
                </div>
            </Document>
        </div>
      </div>
      
      {/* Edit Mode Floating Helper */}
      {isEditMode && (
         <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-4 py-2 rounded-full shadow-lg opacity-90 pointer-events-none z-50">
           Click anywhere on the page to add text
         </div>
      )}
    </div>
  );
};