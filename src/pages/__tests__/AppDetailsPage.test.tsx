import { describe, expect, it, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppDetailsPage } from '../AppDetailsPage';
import { ThemeProvider } from '../../context/ThemeContext';
import { ToastProvider } from '../../context/ToastContext';
import { AuthProvider } from '../../context/AuthContext';
import * as appsService from '../../services/appsService';
import type { AppRecord } from '../../types/app';

const baseApp: AppRecord = {
  id: 'utility-app',
  slug: 'utility-app',
  name: 'Utility Helper',
  packageName: 'com.meraj.utility',
  shortDescription: 'Quick device helper.',
  fullDescription: 'Full feature list for Utility Helper.',
  category: 'Utilities',
  version: '1.0.0',
  sizeBytes: 5_000_000,
  sizeFormatted: '4.8 MB',
  minAndroidVersion: 'Android 8.0 (API 26)+',
  whatsNew: 'Initial release',
  iconUrl: '',
  screenshots: [],
  apkUrl: '#', // Simulated unsafe/fake link that must be rejected
  published: true,
  featured: false,
  downloadCount: 0,
  createdAt: new Date('2026-10-01'),
  updatedAt: new Date('2026-10-01'),
};

function renderAppDetails(slug: string) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[`/apps/${slug}`]}>
            <Routes>
              <Route path="/apps/:slug" element={<AppDetailsPage />} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('AppDetailsPage download & safety behavior', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('disables download and never renders a fake download link when apkUrl is invalid', async () => {
    vi.spyOn(appsService, 'fetchPublishedAppBySlug').mockResolvedValue(baseApp);
    vi.spyOn(appsService, 'fetchPublishedApps').mockResolvedValue([baseApp]);

    renderAppDetails('utility-app');

    const unavailableBtn = await screen.findByRole('button', {
      name: /APK Currently Unavailable/i,
    });
    expect(unavailableBtn).toBeDisabled();
    expect(
      screen.getByRole('heading', { name: 'Utility Helper' })
    ).toBeInTheDocument();
  });

  it('opens confirmation modal, increments counter, and opens installation guide on valid APK download', async () => {
    const validApp: AppRecord = {
      ...baseApp,
      apkUrl: 'https://firebasestorage.googleapis.com/v0/b/meraj/o/utility.apk',
      apkFileName: 'utility-helper-v1.0.0.apk',
    };
    vi.spyOn(appsService, 'fetchPublishedAppBySlug').mockResolvedValue(validApp);
    vi.spyOn(appsService, 'fetchPublishedApps').mockResolvedValue([validApp]);
    const recordSpy = vi.spyOn(appsService, 'recordAppDownload').mockResolvedValue();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    renderAppDetails('utility-app');

    const downloadBtn = await screen.findByRole('button', {
      name: /Download APK \(4\.8 MB\)/i,
    });
    fireEvent.click(downloadBtn);

    expect(await screen.findByText('Confirm APK Download')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Download/i }));

    expect(await screen.findByText(/How to Install Utility Helper/i)).toBeInTheDocument();
    expect(recordSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Version 1\.0\.0 • 1 downloads/i)).toBeInTheDocument();
  });
});
