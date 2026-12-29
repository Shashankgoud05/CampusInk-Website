import { DOWNLOAD_CONFIG, DownloadConfig } from '@/config/downloads';

/**
 * Clean service interfaces prepared for future backend integration
 * (Supabase, PostgreSQL, Netlify Functions, Vercel Functions).
 * Never hardcode credentials or store private printing documents here.
 */

export interface ContactSubmission {
  name: string;
  email: string;
  organization?: string;
  topic: 'general' | 'campus-deployment' | 'compatibility' | 'support';
  message: string;
}

export interface FeedbackSubmission {
  rating: number;
  category: string;
  comment: string;
}

export interface CompatibilityQuery {
  manufacturer?: string;
  connectionType?: string;
  search?: string;
}

export interface UpdateCheckResponse {
  latestVersion: string;
  downloadAvailable: boolean;
  releaseNotesUrl: string;
}

export interface ReleaseService {
  getLatestRelease(): Promise<DownloadConfig>;
  checkForUpdates(currentVersion: string): Promise<UpdateCheckResponse>;
}

export interface ContactService {
  submitContact(payload: ContactSubmission): Promise<{ accepted: boolean; referenceId: string }>;
  submitFeedback(payload: FeedbackSubmission): Promise<{ accepted: boolean }>;
}

export interface AnalyticsService {
  trackEvent(eventName: string, metadata?: Record<string, string | number | boolean>): void;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const releaseService: ReleaseService = {
  async getLatestRelease() {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/releases/latest`);
        if (res.ok) return (await res.json()) as DownloadConfig;
      } catch {
        // Fallback to static build configuration
      }
    }
    return DOWNLOAD_CONFIG;
  },
  async checkForUpdates(currentVersion: string) {
    return {
      latestVersion: DOWNLOAD_CONFIG.currentVersion,
      downloadAvailable: DOWNLOAD_CONFIG.downloadAvailable && currentVersion !== DOWNLOAD_CONFIG.currentVersion,
      releaseNotesUrl: DOWNLOAD_CONFIG.releaseNotesUrl,
    };
  },
};

export const contactService: ContactService = {
  async submitContact(payload: ContactSubmission) {
    if (API_BASE) {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return (await res.json()) as { accepted: boolean; referenceId: string };
    }
    // Local graceful acknowledgment when no backend endpoint is configured
    return {
      accepted: true,
      referenceId: `CI-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };
  },
  async submitFeedback(payload: FeedbackSubmission) {
    if (API_BASE) {
      await fetch(`${API_BASE}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    return { accepted: true };
  },
};

export const analyticsService: AnalyticsService = {
  trackEvent(eventName, metadata) {
    if (import.meta.env.VITE_ENABLE_ANALYTICS !== 'true') return;
    if (typeof window !== 'undefined' && import.meta.env.DEV) {
      console.debug('[CampusInk Analytics]', eventName, metadata);
    }
  },
};
