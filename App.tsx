import React, { useState, useCallback, useEffect } from 'react';
import { FileText, MessageSquare, Edit3, Settings, Upload, Layout } from 'lucide-react';
import { DocumentViewer } from './components/DocumentViewer';
import { ChatInterface } from './components/ChatInterface';
import { EditorInterface } from './components/EditorInterface';
import { extractTextFromPdf } from './utils/pdfUtils';
import { PdfDocumentData } from './types';

// PDF Worker Setup for react-pdf
import { pdfjs } from 'react-pdf';
// Set the worker source to unpkg to avoid build issues in this environment
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'editor'>('chat');
  const [pdfData, setPdfData] = useState<PdfDocumentData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editor content state (shared between AI and manual edits)
  const [editorContent, setEditorContent] = useState<string>("# Notes & Drafts\n\nSelect text in the PDF or ask the AI to generate content here.");

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      // Create a URL for viewing
      const fileUrl = URL.createObjectURL(file);
      
      // Extract text for AI context
      const extractedText = await extractTextFromPdf(fileUrl);
      
      setPdfData({
        file,
        url: fileUrl,
        text: extractedText,
        name: file.name
      });
      
      // Reset editor with a header
      setEditorContent(`# Analysis: ${file.name}\n\nStart chatting to populate this draft.`);
      
    } catch (err) {
      console.error(err);
      setError('Failed to process PDF. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar / Navigation */}
      <aside className="w-16 md:w-20 flex flex-col items-center py-6 bg-slate-900 text-white border-r border-slate-800 z-10 shrink-0">
        <div className="mb-8 p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-900/50">
          <FileText size={24} />
        </div>

        <nav className="flex flex-col gap-6 w-full items-center">
          <button 
            onClick={() => document.getElementById('pdf-upload')?.click()}
            className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors group relative"
            title="Upload PDF"
          >
            <Upload size={20} className="text-slate-300 group-hover:text-white" />
            <span className="absolute left-14 bg-slate-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">Upload PDF</span>
          </button>
          <input 
            type="file" 
            id="pdf-upload" 
            accept=".pdf" 
            className="hidden" 
            onChange={handleFileUpload} 
          />

          <div className="w-8 h-[1px] bg-slate-700 my-2" />

          <button 
            onClick={() => setActiveTab('chat')}
            className={`p-3 rounded-xl transition-all relative group ${activeTab === 'chat' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800'}`}
          >
            <MessageSquare size={20} className={activeTab === 'chat' ? 'text-white' : 'text-slate-400 group-hover:text-white'} />
             <span className="absolute left-14 bg-slate-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">AI Chat</span>
          </button>

          <button 
            onClick={() => setActiveTab('editor')}
            className={`p-3 rounded-xl transition-all relative group ${activeTab === 'editor' ? 'bg-emerald-600 shadow-lg shadow-emerald-900/20' : 'hover:bg-slate-800'}`}
          >
            <Edit3 size={20} className={activeTab === 'editor' ? 'text-white' : 'text-slate-400 group-hover:text-white'} />
             <span className="absolute left-14 bg-slate-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">Editor</span>
          </button>
        </nav>

        <div className="mt-auto">
           {/* Placeholder for settings or user profile */}
           <div className="p-3 text-slate-500">
             <Layout size={20} />
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* PDF Viewport (Left) */}
        <div className={`flex-1 flex flex-col h-full bg-slate-200/50 border-r border-slate-200 relative ${!pdfData ? 'items-center justify-center' : ''}`}>
          {pdfData ? (
            <DocumentViewer fileUrl={pdfData.url} fileName={pdfData.name} />
          ) : (
            <div className="text-center p-8 max-w-md">
              <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 mb-6">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Upload size={32} />
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">Upload a Document</h2>
                <p className="text-slate-500 mb-6">Drag and drop a PDF here or click the button below to start analyzing.</p>
                <button 
                  onClick={() => document.getElementById('pdf-upload')?.click()}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-blue-200"
                >
                  Select PDF
                </button>
              </div>
              {isLoading && (
                 <div className="flex items-center justify-center gap-3 text-slate-600 animate-pulse">
                   <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></div>
                   <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></div>
                   <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></div>
                   <span>Processing Document...</span>
                 </div>
              )}
               {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
                  <span>⚠️</span> {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interaction Panel (Right) */}
        {pdfData && (
          <div className="w-full md:w-[450px] lg:w-[550px] flex flex-col bg-white shadow-2xl z-20">
            {/* Header */}
            <header className="h-16 border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
               <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                 {activeTab === 'chat' ? <MessageSquare size={18} className="text-blue-500"/> : <Edit3 size={18} className="text-emerald-500"/>}
                 {activeTab === 'chat' ? 'Gemini Assistant' : 'Smart Editor'}
               </h3>
               <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded truncate max-w-[150px]">
                 {pdfData.name}
               </span>
            </header>

            {/* Content */}
            <div className="flex-1 overflow-hidden relative">
              {activeTab === 'chat' ? (
                <ChatInterface 
                  pdfText={pdfData.text} 
                  onExportToEditor={(text) => {
                    setEditorContent(prev => prev + '\n\n' + text);
                    setActiveTab('editor');
                  }}
                />
              ) : (
                <EditorInterface 
                  content={editorContent} 
                  onChange={setEditorContent} 
                  pdfText={pdfData.text}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}