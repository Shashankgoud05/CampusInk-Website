export interface PlatformTarget {
  id: 'windows' | 'macos' | 'linux' | 'android';
  name: string;
  status: 'primary' | 'available' | 'planned' | 'not-required';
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
  androidApkUrl: string;
  androidApkSize: string;
  androidApkSha256: string;
  androidApkAvailable: boolean;
  releaseNotesUrl: string;
  platforms: PlatformTarget[];
}

export const DOWNLOAD_CONFIG: DownloadConfig = {
  applicationName: 'CampusInk Desktop Station',
  currentVersion: '1.0.0',
  installerUrl: import.meta.env.DEV
    ? '/downloads/CampusInk-Setup.exe'
    : 'https://github.com/Shashankgoud05/CampusInk-Website/releases/download/v1.0.0/CampusInk-Setup.exe',
  installerFileSize: '25.5 MB',
  releaseDate: '2026-12-29',
  supportedOperatingSystems: ['Windows 10 (64-bit)', 'Windows 11 (64-bit)'],
  sha256Checksum: 'E85A295F2F31F2EA144994A8FF888DB9AF30332D9DCAD30ED0C3BB2328C78EB9',
  downloadAvailable: true,
  androidApkUrl: '/downloads/CampusInk.apk',
  androidApkSize: '16.5 KB',
  androidApkSha256: '6C9EF35834635B18CCCD31956F32D2789C87423667845F1D8CCDA9AD1DBAEFB3',
  androidApkAvailable: true,
  releaseNotesUrl: '/release-notes',
  platforms: [
    {
      id: 'windows',
      name: 'Windows',
      status: 'primary',
      badge: 'Available Now (.exe)',
      description:
        'Standalone 64-bit desktop station launching in its own independent window with Windows Print Spooler integration.',
    },
    {
      id: 'android',
      name: 'Android',
      status: 'available',
      badge: 'APK Available + Browser',
      description:
        'Download the lightweight Android companion APK with built-in QR scanner & file uploader, or print directly from your mobile browser without any app.',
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
  ],
};
