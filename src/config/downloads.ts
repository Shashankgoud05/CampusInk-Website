export interface PlatformTarget {
  id: 'windows' | 'macos' | 'linux' | 'android';
  name: string;
  status: 'primary' | 'planned' | 'not-required';
  badge: string;
  description: string;
}

export interface DownloadConfig {
  applicationName: string;
  currentVersion: string;
  installerUrl: string;
  installerFileSize: string;
  releaseDate: string;
  supportedOperatingSystems: string[];
  sha256Checksum: string;
  downloadAvailable: boolean;
  releaseNotesUrl: string;
  platforms: PlatformTarget[];
}

export const DOWNLOAD_CONFIG: DownloadConfig = {
  applicationName: 'CampusInk Desktop Station',
  currentVersion: '1.0.0-preview',
  installerUrl: '/downloads/CampusInk-Setup.exe',
  installerFileSize: 'Pending final build',
  releaseDate: 'Coming Soon',
  supportedOperatingSystems: ['Windows 10 (64-bit)', 'Windows 11 (64-bit)'],
  sha256Checksum: 'Will be published with the signed Windows installer',
  downloadAvailable: false,
  releaseNotesUrl: '/release-notes',
  platforms: [
    {
      id: 'windows',
      name: 'Windows',
      status: 'primary',
      badge: 'Primary Target',
      description:
        'Standalone 64-bit desktop application launching in its own independent window without opening a browser.',
    },
    {
      id: 'macos',
      name: 'macOS',
      status: 'planned',
      badge: 'Planned',
      description: 'Universal Apple Silicon & Intel desktop station support planned for a future release.',
    },
    {
      id: 'linux',
      name: 'Linux',
      status: 'planned',
      badge: 'Planned',
      description: 'CUPS-integrated desktop station package planned for Ubuntu, Debian, and Fedora.',
    },
    {
      id: 'android',
      name: 'Android / iOS',
      status: 'not-required',
      badge: 'No App Required',
      description:
        'Mobile users print directly from their existing mobile browser by scanning the session QR code—no APK or App Store install needed.',
    },
  ],
};
