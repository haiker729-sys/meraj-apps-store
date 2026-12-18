import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DownloadConfirmModal, InstallGuideModal } from '../DownloadModals';
import type { AppRecord } from '../../../types/app';

const sampleApp: AppRecord = {
  id: 'paisa-manager',
  slug: 'paisa-manager',
  name: 'Paisa Manager',
  packageName: 'com.meraj.paisamanager',
  shortDescription: 'Smart personal finance & expense tracker.',
  fullDescription: 'Track daily income, budgets, and savings offline.',
  category: 'Finance',
  version: '2.1.0',
  sizeBytes: 12_500_000,
  sizeFormatted: '11.9 MB',
  minAndroidVersion: 'Android 8.0 (API 26)+',
  whatsNew: 'Added CSV export',
  iconUrl: '',
  screenshots: [],
  apkUrl: 'https://firebasestorage.googleapis.com/v0/b/meraj/o/paisa-manager.apk',
  apkFileName: 'paisa-manager-v2.1.0.apk',
  apkSha256: 'abc123def456',
  published: true,
  featured: true,
  downloadCount: 42,
  createdAt: new Date('2026-01-10'),
  updatedAt: new Date('2026-12-01'),
};

describe('Download confirmation and installation guide modals', () => {
  it('displays app version, size, package ID, SHA-256 and triggers confirmation callback', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <DownloadConfirmModal
        app={sampleApp}
        safeApkUrl={sampleApp.apkUrl}
        isOpen
        isProcessing={false}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText('Confirm APK Download')).toBeInTheDocument();
    expect(screen.getByText('paisa-manager-v2.1.0.apk')).toBeInTheDocument();
    expect(screen.getByText('com.meraj.paisamanager')).toBeInTheDocument();
    expect(screen.getByText('11.9 MB')).toBeInTheDocument();
    expect(screen.getByText('abc123def456')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Confirm & Download/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('displays step-by-step installation guide and real fallback download link', () => {
    render(
      <InstallGuideModal
        app={sampleApp}
        safeApkUrl={sampleApp.apkUrl}
        isOpen
        onClose={() => undefined}
      />
    );

    expect(screen.getByText(/How to Install Paisa Manager/i)).toBeInTheDocument();
    expect(screen.getByText(/Allow App Installation/i)).toBeInTheDocument();
    const fallbackLink = screen.getByRole('link', {
      name: /Download didn't start\? Click here to retry/i,
    });
    expect(fallbackLink).toHaveAttribute('href', sampleApp.apkUrl);
    expect(fallbackLink).toHaveAttribute('download', 'paisa-manager-v2.1.0.apk');
  });
});
