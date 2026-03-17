import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Index from '@/pages/Index';

const toastMock = vi.fn();

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: toastMock }),
}));

vi.mock('@/components/P3Header', () => ({
  default: ({ authenticated, instanceLabel }: { authenticated: boolean; instanceLabel: string | null }) => (
    <div data-testid="header" data-authenticated={String(authenticated)} data-instance={instanceLabel ?? ''} />
  ),
}));

vi.mock('@/components/FilterPanel', () => ({
  default: ({ authenticated, onScan }: { authenticated: boolean; onScan: () => void }) => (
    <div>
      <span data-testid="filter-authenticated">{String(authenticated)}</span>
      <button onClick={onScan}>scan</button>
    </div>
  ),
}));

vi.mock('@/components/ResultsTable', () => ({
  default: ({ data }: { data: Array<{ apiName: string }> }) => (
    <div data-testid="results-table">{data.map((item) => item.apiName).join(',')}</div>
  ),
}));

vi.mock('@/components/ResultsTableSkeleton', () => ({
  default: () => <div data-testid="results-skeleton">loading</div>,
}));

vi.mock('@/components/ScanProgress', () => ({
  default: () => <div data-testid="scan-progress">progress</div>,
}));

vi.mock('@/components/FloatingFooter', () => ({
  default: () => <div data-testid="floating-footer" />,
}));

describe('Index page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
  });

  it('renders unauthenticated state after session check', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ authenticated: false, instanceUrl: null }),
    } as Response);

    render(<Index />);

    await waitFor(() => {
      expect(screen.getByTestId('header')).toHaveAttribute('data-authenticated', 'false');
    });
    expect(screen.getByTestId('filter-authenticated')).toHaveTextContent('false');
  });

  it('scans successfully for authenticated users', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ authenticated: true, instanceUrl: 'https://acme.my.salesforce.com' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: '1',
              type: 'ApexClass',
              fullName: 'MyClass',
              createdByName: 'Dev',
              lastModifiedByName: 'Dev',
              createdDate: '2024-01-01T00:00:00.000Z',
              lastModifiedDate: '2024-01-02T00:00:00.000Z',
            },
          ],
        }),
      } as Response);

    render(<Index />);

    await waitFor(() => {
      expect(screen.getByTestId('filter-authenticated')).toHaveTextContent('true');
    });

    fireEvent.click(screen.getByText('scan'));

    await waitFor(() => {
      expect(screen.getByTestId('results-table')).toHaveTextContent('MyClass');
    });

    expect(fetch).toHaveBeenCalledWith(
      '/api/scan',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('shows error toast when scan request fails', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ authenticated: true, instanceUrl: 'https://acme.my.salesforce.com' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({}),
      } as Response);

    render(<Index />);

    await waitFor(() => {
      expect(screen.getByTestId('filter-authenticated')).toHaveTextContent('true');
    });

    fireEvent.click(screen.getByText('scan'));

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Erro ao escanear' }),
      );
    });
  });
});
