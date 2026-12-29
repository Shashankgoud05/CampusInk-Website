import { DemoDocument, DemoPrinter, FAQItem, ReleaseNoteEntry } from '@/types';

export const DEMO_PRINTERS: DemoPrinter[] = [
  {
    id: 'ci-laser-pro',
    name: 'CampusInk Reference Laser M400',
    type: 'laser',
    connection: 'USB 3.0',
    supportsColor: true,
    supportsDuplex: true,
    paperSizes: ['A4', 'Letter', 'Legal'],
    status: 'Ready',
    description: 'High-speed office & campus lab monochrome/color laser station.',
  },
  {
    id: 'ci-inktank-studio',
    name: 'Generic Ink Tank Station G60',
    type: 'ink-tank',
    connection: 'Wi-Fi Direct',
    supportsColor: true,
    supportsDuplex: false,
    paperSizes: ['A4', 'Letter'],
    status: 'Ready',
    description: 'High-volume color ink tank printer ideal for student assignments and posters.',
  },
  {
    id: 'ci-mfp-enterprise',
    name: 'Departmental Multifunction X9',
    type: 'multifunction',
    connection: 'Ethernet / LAN',
    supportsColor: true,
    supportsDuplex: true,
    paperSizes: ['A4', 'Letter', 'Legal', 'A3'],
    status: 'Ready',
    description: 'Shared network multifunction unit for libraries and photocopy centers.',
  },
  {
    id: 'ci-mono-usb',
    name: 'Compact USB Mono Printer P110',
    type: 'usb',
    connection: 'USB 3.0',
    supportsColor: false,
    supportsDuplex: false,
    paperSizes: ['A4', 'Letter'],
    status: 'Standby',
    description: 'Lightweight single-function USB printer for personal desks and dorms.',
  },
];

export const DEMO_DOCUMENTS: DemoDocument[] = [
  {
    id: 'doc-thesis',
    name: 'Quantum_Optics_Lab_Report.pdf',
    type: 'PDF',
    pages: 8,
    sizeLabel: '1.4 MB',
    accentColor: '#00E5FF',
    previewTitle: 'Quantum Optics Lab Report',
    previewSubtitle: 'Department of Applied Physics • 8 Pages • Vector Diagrams',
  },
  {
    id: 'doc-slides',
    name: 'Architecture_Studio_Review.pdf',
    type: 'PDF',
    pages: 14,
    sizeLabel: '3.2 MB',
    accentColor: '#2563FF',
    previewTitle: 'Architecture Studio Review',
    previewSubtitle: 'Fall Semester Presentation • 14 Pages • High-Res Layouts',
  },
  {
    id: 'doc-diagram',
    name: 'System_Schematic_v3.png',
    type: 'PNG',
    pages: 1,
    sizeLabel: '840 KB',
    accentColor: '#7957FF',
    previewTitle: 'System Schematic v3',
    previewSubtitle: '300 DPI Technical Blueprint • Single Sheet',
  },
  {
    id: 'doc-poster',
    name: 'Hackathon_Pass_Badge.jpg',
    type: 'JPG',
    pages: 1,
    sizeLabel: '620 KB',
    accentColor: '#22E6A1',
    previewTitle: 'Hackathon Pass Badge',
    previewSubtitle: 'Color Print Ready • Single Sheet',
  },
];

export const COMPATIBLE_MANUFACTURERS = [
  'Canon',
  'HP',
  'Epson',
  'Brother',
  'Samsung',
  'Xerox',
  'Ricoh',
  'Kyocera',
  'Pantum',
  'Other Windows-compatible printers',
];

export const PRINTER_SHOWROOM_TYPES = [
  {
    id: 'laser',
    label: 'Laser Printers',
    summary: 'Fast electrostatic toner printing for text-heavy coursework, reports, and high-volume labs.',
    connection: 'USB / LAN / Wi-Fi',
    colorSupport: 'Mono & Color',
    scale: [1.0, 0.9, 1.0] as [number, number, number],
    accent: '#00E5FF',
  },
  {
    id: 'inkjet',
    label: 'Inkjet Printers',
    summary: 'Compact color printers common in dorms, homes, and small faculty offices.',
    connection: 'USB / Wi-Fi',
    colorSupport: 'Full Color',
    scale: [0.95, 0.68, 0.88] as [number, number, number],
    accent: '#2563FF',
  },
  {
    id: 'ink-tank',
    label: 'Ink Tank Printers',
    summary: 'Refillable high-capacity reservoirs designed for low-cost color printing at scale.',
    connection: 'USB / Wi-Fi Direct',
    colorSupport: 'Full Color',
    scale: [1.02, 0.74, 0.94] as [number, number, number],
    accent: '#22E6A1',
  },
  {
    id: 'multifunction',
    label: 'Multifunction Printers',
    summary: 'All-in-one print, scan, and copy towers used in libraries and copy centers.',
    connection: 'Ethernet / USB / Wi-Fi',
    colorSupport: 'Color & Duplex',
    scale: [1.14, 1.18, 1.06] as [number, number, number],
    accent: '#7957FF',
  },
  {
    id: 'network',
    label: 'Office Network Printers',
    summary: 'Shared workgroup printers discovered via Windows print spooler on local networks.',
    connection: 'Ethernet / TCP-IP',
    colorSupport: 'Configurable',
    scale: [1.1, 1.05, 1.05] as [number, number, number],
    accent: '#00E5FF',
  },
  {
    id: 'usb',
    label: 'USB Printers',
    summary: 'Direct plug-and-play USB printers without built-in Wi-Fi, instantly made QR-ready.',
    connection: 'USB 2.0 / 3.0',
    colorSupport: 'Driver Dependent',
    scale: [0.88, 0.72, 0.85] as [number, number, number],
    accent: '#BFC8D6',
  },
  {
    id: 'wireless',
    label: 'Wireless Printers',
    summary: 'Wi-Fi printers connected to the host PC, unified behind a single QR session flow.',
    connection: 'Wi-Fi / mDNS',
    colorSupport: 'Driver Dependent',
    scale: [0.96, 0.78, 0.92] as [number, number, number],
    accent: '#2563FF',
  },
];

export const FEATURES_LIST = [
  {
    num: '01',
    title: 'Universal Printer Integration',
    description: 'Bridges smartphones to any Windows-installed printer through the host desktop station.',
    tag: 'Core Engine',
  },
  {
    num: '02',
    title: 'Automatic Printer Detection',
    description: 'Queries the Windows print spooler to surface available USB, Wi-Fi, and network printers.',
    tag: 'Zero Config',
  },
  {
    num: '03',
    title: 'Dynamic QR Sessions',
    description: 'Generates a fresh, time-bounded QR code for every printing session to isolate users.',
    tag: 'Session Flow',
  },
  {
    num: '04',
    title: 'Mobile Browser Printing',
    description: 'Works in Safari, Chrome, and any modern mobile browser—no APK or App Store download required.',
    tag: 'No Mobile App',
  },
  {
    num: '05',
    title: 'Multiple File & Format Upload',
    description: 'Upload PDF, Word (.docx/.doc), Excel (.xlsx), PPT (.pptx), TXT/CSV, and JPG/PNG/WebP/BMP/TIFF/GIF files directly from your phone.',
    tag: 'Universal Files',
  },
  {
    num: '06',
    title: 'Professional Print Settings',
    description: 'Control paper size (A4/Letter/Legal/A3/A5/B5/4×6), orientation, color/B&W, copies, collate, reverse order, N-Up (2/4/6/9), DPI quality, tray, margins, scaling, brightness/contrast, page borders, and long/short-edge duplex.',
    tag: 'Full Control',
  },
  {
    num: '07',
    title: 'Document Preview',
    description: 'Inspect page layout, orientation, and color mode before sending a single sheet to the printer.',
    tag: 'Visual Check',
  },
  {
    num: '08',
    title: 'Printer Diagnostics',
    description: 'View live connection type, paper size, color capability, and queue readiness on the host screen.',
    tag: 'Telemetry',
  },
  {
    num: '09',
    title: 'Local Network Connectivity',
    description: 'Operates over your local network between the smartphone browser and the Windows host station.',
    tag: 'Local-First',
  },
  {
    num: '10',
    title: 'Automatic Session Cleanup',
    description: 'Clears uploaded session files and rotates the QR code automatically when the session ends.',
    tag: 'Auto-Reset',
  },
  {
    num: '11',
    title: 'Print Queue Management',
    description: 'Track active jobs, page counts, and completion states cleanly from the desktop interface.',
    tag: 'Job Control',
  },
  {
    num: '12',
    title: 'Driver-Based Compatibility',
    description: 'Relies on official Windows printer drivers, inheriting each device’s native hardware capabilities.',
    tag: 'Windows Native',
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'what-is',
    category: 'general',
    question: 'What is CampusInk?',
    answer:
      'CampusInk is a smart printing ecosystem centered on a standalone Windows desktop application. It turns any compatible Windows PC and connected printer into a QR-accessible printing station so users can upload and print documents straight from their smartphone browser.',
  },
  {
    id: 'how-works',
    category: 'general',
    question: 'How does CampusInk work?',
    answer:
      'Launch the CampusInk desktop station on a Windows 10/11 computer connected to a printer. The station displays a dynamic session QR code. A user scans the QR code with their phone camera, opens the mobile web interface, uploads documents, configures print options, and prints—then the session resets automatically.',
  },
  {
    id: 'no-mobile-app',
    category: 'general',
    question: 'Do I need to install a mobile application?',
    answer:
      'No. Smartphones interact with CampusInk entirely through their built-in web browser after scanning the QR code. No APK or App Store installation is required.',
  },
  {
    id: 'supported-printers',
    category: 'printers',
    question: 'Which printers are supported?',
    answer:
      'CampusInk works through standard Windows printer drivers. Any laser, inkjet, ink tank, or multifunction printer properly installed on Windows 10 or Windows 11 (64-bit) can be selected, subject to the capabilities exposed by its Windows driver.',
  },
  {
    id: 'usb-printers',
    category: 'printers',
    question: 'Does it support USB printers?',
    answer:
      'Yes. Even printers that only have a USB cable and no built-in Wi-Fi can be used, because the Windows host computer bridges the mobile upload to the USB-connected printer.',
  },
  {
    id: 'wifi-printers',
    category: 'printers',
    question: 'Does it support Wi-Fi printers?',
    answer:
      'Yes. Any Wi-Fi or Ethernet network printer configured in Windows Printers & Scanners appears as an available target in the desktop station.',
  },
  {
    id: 'multi-upload',
    category: 'sessions',
    question: 'Can I upload multiple documents and different file formats?',
    answer:
      'Yes. You can upload single or multiple PDF, Word (.docx/.doc/.rtf/.odt), Excel (.xlsx/.xls/.csv), PowerPoint (.pptx/.ppt), Text/HTML/MD, and Image (.jpg/.png/.webp/.bmp/.tiff/.gif) files directly in an active session.',
  },
  {
    id: 'selected-pages',
    category: 'sessions',
    question: 'Can I print selected pages?',
    answer:
      'Yes. You can choose All Pages, Odd Pages, Even Pages, or specify Custom Page Ranges before submitting the print job.',
  },
  {
    id: 'color-print',
    category: 'sessions',
    question: 'Can I print in color?',
    answer:
      'Yes, when the selected printer and its Windows driver report color support. You can toggle between Color and Black & White per job.',
  },
  {
    id: 'internet-needed',
    category: 'general',
    question: 'Do I need an internet connection?',
    answer:
      'CampusInk is designed around local network communication between the smartphone and the Windows host station on the same network. An internet connection is only needed when downloading the desktop installer or checking for software updates.',
  },
  {
    id: 'where-stored',
    category: 'sessions',
    question: 'Where are my documents stored?',
    answer:
      'Documents uploaded during a printing session are handled locally by the Windows host station for spooling to the printer and are not stored in this public marketing website’s database.',
  },
  {
    id: 'session-expires',
    category: 'sessions',
    question: 'What happens when a session expires?',
    answer:
      'When a session completes or its timer expires, temporary session data and uploaded files are cleared, the mobile session is closed, and a fresh QR code is generated for the next user.',
  },
  {
    id: 'not-detected',
    category: 'troubleshooting',
    question: 'Why is my printer not detected?',
    answer:
      'Verify that the printer is powered on, connected via USB or the same local network, and visible in Windows Settings > Bluetooth & devices > Printers & scanners with an installed manufacturer driver.',
  },
  {
    id: 'qr-not-connecting',
    category: 'troubleshooting',
    question: 'Why is my QR code not connecting?',
    answer:
      'Ensure your smartphone is connected to the same local network/Wi-Fi as the Windows computer, check that the session timer has not expired (refresh the QR if needed), and verify Windows Firewall allows local station traffic.',
  },
  {
    id: 'update-app',
    category: 'general',
    question: 'How do I update the desktop application?',
    answer:
      'New releases will be published on the CampusInk Download and Release Notes pages, and the desktop application includes an update-check mechanism.',
  },
];

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    version: '1.0.0',
    date: '2026-12-29',
    status: 'upcoming',
    highlights: [
      'Standalone Windows 10/11 (64-bit) desktop station installer (CampusInk-Setup.exe) launching in its own native window',
      'Automatic Windows print spooler detection for USB, Wi-Fi, and network printers with GDI print spooling',
      'Dynamic per-session QR code generation with automatic temporary file cleanup',
      'Lightweight Android companion APK (CampusInk.apk) with QR scanner & file uploader, alongside zero-install mobile browser printing',
    ],
  },
  {
    version: '1.1.0',
    date: 'Planned',
    status: 'planned',
    highlights: [
      'Expanded departmental print queue prioritization and multi-printer routing',
      'macOS and Linux desktop station builds',
      'Signed auto-updater channel',
    ],
  },
];

export const USE_CASES = [
  {
    id: 'campuses',
    title: 'College Campuses',
    subtitle: 'Instant printing between lectures without hunting for USB drives.',
    accent: '#00E5FF',
    environment: 'Shared Hall Kiosk',
  },
  {
    id: 'libraries',
    title: 'University Libraries',
    subtitle: 'Scan at the desk, upload from your phone, collect your pages.',
    accent: '#2563FF',
    environment: 'Quiet Study Zone',
  },
  {
    id: 'labs',
    title: 'Computer Laboratories',
    subtitle: 'Keep lab workstations clean—no personal email logins required.',
    accent: '#7957FF',
    environment: 'Engineering Lab',
  },
  {
    id: 'copy-centers',
    title: 'Photocopy Centers',
    subtitle: 'Eliminate WhatsApp/email file transfers at busy print counters.',
    accent: '#22E6A1',
    environment: 'High-Throughput Counter',
  },
  {
    id: 'offices',
    title: 'Offices',
    subtitle: 'Let visiting guests print documents without joining corporate domains.',
    accent: '#00E5FF',
    environment: 'Modern Workspace',
  },
  {
    id: 'schools',
    title: 'Schools',
    subtitle: 'Simple QR workflow for teachers and students across classrooms.',
    accent: '#2563FF',
    environment: 'Faculty Room',
  },
  {
    id: 'public',
    title: 'Public Printing Stations',
    subtitle: 'Auto-resetting sessions protect each visitor’s privacy between jobs.',
    accent: '#7957FF',
    environment: 'Self-Service Terminal',
  },
  {
    id: 'home',
    title: 'Home Printing',
    subtitle: 'Turn an older USB-only printer into a wireless mobile print target.',
    accent: '#22E6A1',
    environment: 'Personal Desk',
  },
];
