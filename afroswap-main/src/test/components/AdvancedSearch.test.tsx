import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../utils';
import userEvent from '@testing-library/user-event';
import AdvancedSearch from '../../components/AdvancedSearch';

describe('AdvancedSearch Component', () => {
  const mockOnFiltersChange = vi.fn();
  const user = userEvent.setup();

  beforeEach(() => {
    mockOnFiltersChange.mockClear();
  });

  it('renders search input correctly', () => {
    render(<AdvancedSearch onFiltersChange={mockOnFiltersChange} />);
    
    expect(screen.getByPlaceholderText('What are you looking for today?')).toBeInTheDocument();
    expect(screen.getByText('Filters')).toBeInTheDocument();
  });

  it('calls onFiltersChange when search query changes', async () => {
    render(<AdvancedSearch onFiltersChange={mockOnFiltersChange} />);
    
    const searchInput = screen.getByPlaceholderText('What are you looking for today?');
    await user.type(searchInput, 'iPhone');
    
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'iPhone'
        })
      );
    });
  });

  it('opens and closes filter panel correctly', async () => {
    render(<AdvancedSearch onFiltersChange={mockOnFiltersChange} />);
    
    const filtersButton = screen.getByText('Filters');
    await user.click(filtersButton);
    
    expect(screen.getByText('Advanced Filters')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);
    
    await waitFor(() => {
      expect(screen.queryByText('Advanced Filters')).not.toBeInTheDocument();
    });
  });

  it('updates category filter correctly', async () => {
    render(<AdvancedSearch onFiltersChange={mockOnFiltersChange} />);
    
    const filtersButton = screen.getByText('Filters');
    await user.click(filtersButton);
    
    const categorySelect = screen.getByDisplayValue('All Categories');
    await user.selectOptions(categorySelect, 'Electronics');
    
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'Electronics'
        })
      );
    });
  });

  it('clears all filters when clear button is clicked', async () => {
    render(<AdvancedSearch onFiltersChange={mockOnFiltersChange} initialFilters={{ query: 'test' }} />);
    
    const filtersButton = screen.getByText('Filters (1)');
    await user.click(filtersButton);
    
    const clearButton = screen.getByText('Clear All Filters');
    await user.click(clearButton);
    
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          query: '',
          category: 'all',
          currency: 'all'
        })
      );
    });
  });

  it('shows active filter badges', () => {
    render(
      <AdvancedSearch 
        onFiltersChange={mockOnFiltersChange} 
        initialFilters={{ query: 'iPhone', category: 'Electronics' }} 
      />
    );
    
    expect(screen.getByText('"iPhone"')).toBeInTheDocument();
    expect(screen.getByText('Electronics')).toBeInTheDocument();
  });

  it('handles price range updates correctly', async () => {
    render(<AdvancedSearch onFiltersChange={mockOnFiltersChange} />);
    
    const filtersButton = screen.getByText('Filters');
    await user.click(filtersButton);
    
    const minPriceInput = screen.getByPlaceholderText('Min');
    await user.clear(minPriceInput);
    await user.type(minPriceInput, '100');
    
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          priceRange: [100, 10000]
        })
      );
    });
  });
});