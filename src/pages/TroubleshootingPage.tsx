import React from 'react';
import { AlertTriangle, Wifi, Printer, ShieldAlert } from 'lucide-react';

const ISSUES = [
  {
    icon: Printer,
    title: 'Printer Not Detected in CampusInk',
    steps: [
      'Confirm the printer is powered on and connected via USB or local network.',
      'Open Windows Settings > Bluetooth & devices > Printers & scanners and verify the printer appears with an installed driver (not "Driver unavailable").',
      'Print a Windows Test Page first to verify the OS print spooler can reach the device.',
      'Click Refresh Printers inside the CampusInk desktop station.',
    ],
  },
  {
    icon: Wifi,
    title: 'QR Code Not Opening on Smartphone',
    steps: [
      'Ensure your smartphone is connected to the same Wi-Fi / local network as the Windows host computer.',
      'Check if the session QR code timer expired; click Refresh Session on the desktop station to generate a fresh QR.',
      'Verify Windows Defender Firewall allows local-network connections for the CampusInk desktop station.',
    ],
  },
  {
    icon: ShieldAlert,
    title: 'Color or Duplex Option Unavailable',
    steps: [
      'CampusInk reads hardware capabilities from the installed Windows printer driver.',
      'If a monochrome printer is selected, Color mode is automatically disabled.',
      'If your printer supports color or duplex but the option is missing, install the full manufacturer driver rather than a generic class driver.',
    ],
  },
];

export const TroubleshootingPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Diagnostics &amp; Support
      </span>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#F5F7FA] sm:text-5xl">
        Troubleshooting
      </h1>
      <p className="mt-3 text-base text-[#BFC8D6]">
        Resolve common printer detection, local-network QR connectivity, and driver capability
        questions.
      </p>

      <div className="mt-10 space-y-6">
        {ISSUES.map((issue) => (
          <div key={issue.title} className="glass-panel-strong rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <issue.icon className="h-5 w-5 text-[#00E5FF]" />
              <h2 className="font-heading text-xl font-bold text-[#F5F7FA]">{issue.title}</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#BFC8D6]">
              {issue.steps.map((s) => (
                <li key={s} className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-1 h-3.5 w-3.5 shrink-0 text-[#2563FF]" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
