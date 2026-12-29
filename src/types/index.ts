export type GraphicsQuality = 'cinematic' | 'balanced' | 'performance';

export type PrintColorMode = 'color' | 'bw';
export type PrintOrientation = 'portrait' | 'landscape';
export type PaperSize = 'A4' | 'Letter' | 'Legal' | 'A3';
export type PageRangeType = 'all' | 'odd' | 'even' | 'custom';
export type PrintScaleMode = 'fit' | 'actual' | 'printable';

export interface PrintSettings {
  paperSize: PaperSize;
  orientation: PrintOrientation;
  colorMode: PrintColorMode;
  copies: number;
  margins: 'normal' | 'narrow' | 'none';
  pageRangeType: PageRangeType;
  customRange: string;
  scaleMode: PrintScaleMode;
  duplex: boolean;
}

export interface DemoPrinter {
  id: string;
  name: string;
  type: 'laser' | 'inkjet' | 'ink-tank' | 'multifunction' | 'network' | 'usb' | 'wireless';
  connection: 'USB 3.0' | 'Wi-Fi Direct' | 'Ethernet / LAN';
  supportsColor: boolean;
  supportsDuplex: boolean;
  paperSizes: PaperSize[];
  status: 'Ready' | 'Standby';
  description: string;
}

export interface DemoDocument {
  id: string;
  name: string;
  type: 'PDF' | 'JPG' | 'PNG';
  pages: number;
  sizeLabel: string;
  accentColor: string;
  previewTitle: string;
  previewSubtitle: string;
}

export interface ReleaseNoteEntry {
  version: string;
  date: string;
  status: 'upcoming' | 'planned';
  highlights: string[];
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'printers' | 'sessions' | 'troubleshooting';
}
