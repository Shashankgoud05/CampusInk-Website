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
  installerFileSize: '25.6 MB',
  releaseDate: '2026-12-29',
  supportedOperatingSystems: ['Windows 10 (64-bit)', 'Windows 11 (64-bit)'],
  sha256Checksum: 'D7A959224672814246585565997DEE460C6470E9BCD9456D346E9FC0899F0558',
  downloadAvailable: true,
  androidApkUrl: '/downloads/CampusInk.apk',
  androidApkSize: '56.9 KB',
  androidApkSha256: 'D70828705AF03491DBDE90E980523A8A46185FE44F4DF51A921A7CC18EBD75C5',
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
