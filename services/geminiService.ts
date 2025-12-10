import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL_FLASH, SYSTEM_INSTRUCTION } from '../constants';

// Initialize Gemini Client
// CRITICAL: Ensure process.env.API_KEY is available in your environment configuration.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function sendMessageToGemini(
  pdfContext: string,
  history: { role: 'user' | 'model'; content: string }[],
  newMessage: string
): Promise<string> {
  
  try {
    const model = 'gemini-2.5-flash';
    
    // Construct the context-aware prompt
    // We send the PDF text as part of the system instruction or first user message context
    // For better performance with large contexts, we prepend it to the conversation with a system indicator.
    
    // Truncate context if strictly necessary (Gemini 2.5 Flash has 1M context, so usually not needed for normal PDFs)
    // A simple safety cap of ~800k chars is good practice if we want to be safe, but let's try full first.
    const safeContext = pdfContext.length > 2000000 ? pdfContext.substring(0, 2000000) + "...(truncated)" : pdfContext;

    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: `${SYSTEM_INSTRUCTION}\n\nDOCUMENT CONTEXT:\n${safeContext}`,
        temperature: 0.7,
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
    });

    const result = await chat.sendMessage({
      message: newMessage,
    });

    return result.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error communicating with the AI service. Please check your API key or internet connection.";
  }
}

export async function generateEditorContent(
  pdfContext: string,
  prompt: string,
  currentEditorContent: string
): Promise<string> {
  try {
     const response = await ai.models.generateContent({
        model: GEMINI_MODEL_FLASH,
        contents: `
          CONTEXT FROM PDF:
          ${pdfContext.substring(0, 50000)}... (truncated for speed if needed)

          CURRENT EDITOR CONTENT:
          ${currentEditorContent}

          USER REQUEST:
          ${prompt}

          INSTRUCTION:
          Generate content based on the request. Return ONLY the new content to be added or the rewritten version. Do not include conversational filler.
        `
     });
     return response.text || "";
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}
