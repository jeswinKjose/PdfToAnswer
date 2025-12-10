export interface PdfDocumentData {
  file: File;
  url: string;
  text: string;
  name: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface PdfAnnotation {
  id: string;
  page: number; // 1-based index
  x: number; // percentage 0-100 relative to page width
  y: number; // percentage 0-100 relative to page height
  text: string;
  size: number;
  color: string;
}
