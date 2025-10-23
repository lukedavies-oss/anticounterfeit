import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '@/app/page';

const pushMock = vi.fn();
let searchParamsValue = '';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(searchParamsValue)
}));

const useSWRMock = vi.fn();

vi.mock('swr', () => ({
  default: (key: unknown) => useSWRMock(key)
}));

beforeEach(() => {
  pushMock.mockReset();
  searchParamsValue = '';
  useSWRMock.mockReset();
  useSWRMock.mockReturnValue({
    data: undefined,
    error: null,
    isLoading: false,
    isValidating: false,
    mutate: vi.fn()
  });
});

describe('HomePage UI', () => {
  it('shows placeholder when brand is empty', () => {
    render(<HomePage />);
    expect(screen.getByText(/enter a brand to begin/i)).toBeInTheDocument();
  });

  it('pushes query params when searching', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const brandInput = screen.getByPlaceholderText(/enter brand name/i);
    await user.type(brandInput, 'Acme');
    const searchButton = screen.getByRole('button', { name: /search/i });
    await user.click(searchButton);

    expect(pushMock).toHaveBeenCalled();
    expect(pushMock.mock.calls[0][0]).toContain('brand=Acme');
  });

  it('renders totals and results when data available', () => {
    searchParamsValue = 'brand=Acme';
    useSWRMock.mockReturnValue({
      data: {
        totals: { alibaba: 2, lazada: 1 },
        page: 1,
        pageSize: 25,
        results: [
          {
            id: '1',
            marketplace: 'alibaba',
            title: 'Acme Widget',
            url: 'https://example.com',
            seller: 'Acme',
            price: 10,
            currency: 'USD',
            quantity: 100,
            brandMatched: true
          }
        ]
      },
      error: null,
      isLoading: false,
      isValidating: false,
      mutate: vi.fn()
    });

    render(<HomePage />);

    expect(screen.getByText('Alibaba')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /acme widget/i })).toBeInTheDocument();
  });
});
