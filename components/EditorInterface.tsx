import React, { useState } from 'react';
import { Sparkles, Save, Type, Bold, Italic, List } from 'lucide-react';
import { generateEditorContent } from '../services/geminiService';

interface EditorInterfaceProps {
  content: string;
  onChange: (text: string) => void;
  pdfText: string;
}

export const EditorInterface: React.FC<EditorInterfaceProps> = ({ content, onChange, pdfText }) => {
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAiGeneration = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
        const newText = await generateEditorContent(pdfText, aiPrompt, content);
        // Append generated text
        onChange(content + '\n\n' + newText);
        setAiPrompt('');
    } catch (err) {
        console.error(err);
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      
      {/* Editor Toolbar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-1 mr-4 border-r border-slate-200 pr-4">
            <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded" title="Bold (Mock)">
                <Bold size={16} />
            </button>
             <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded" title="Italic (Mock)">
                <Italic size={16} />
            </button>
             <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded" title="List (Mock)">
                <List size={16} />
            </button>
        </div>
        
        <div className="flex-1 flex items-center gap-2">
             <div className="relative flex-1">
                 <Sparkles size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500" />
                 <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Ask AI to write a paragraph..."
                    className="w-full pl-9 pr-20 py-1.5 text-sm bg-emerald-50/50 border border-emerald-100 rounded-lg focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 text-emerald-900 placeholder:text-emerald-900/40"
                    onKeyDown={(e) => e.key === 'Enter' && handleAiGeneration()}
                 />
                 <button 
                    onClick={handleAiGeneration}
                    disabled={isGenerating || !aiPrompt}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-xs font-medium bg-emerald-500 text-white px-2 py-0.5 rounded shadow-sm hover:bg-emerald-600 disabled:opacity-50"
                 >
                    {isGenerating ? '...' : 'Generate'}
                 </button>
             </div>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative">
        <textarea
            value={content}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-full p-6 resize-none focus:outline-none text-slate-700 leading-relaxed font-mono text-sm"
            placeholder="Start writing or use AI to generate content..."
            spellCheck={false}
        />
      </div>

       {/* Footer Status */}
       <div className="px-4 py-2 border-t border-slate-100 text-xs text-slate-400 flex justify-between items-center">
            <span>Markdown supported</span>
            <span>{content.length} characters</span>
       </div>
    </div>
  );
};