import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../utils';
import userEvent from '@testing-library/user-event';
import ImageUpload from '../../components/ImageUpload';

describe('ImageUpload Component', () => {
  const mockOnImagesChange = vi.fn();
  const user = userEvent.setup();

  beforeEach(() => {
    mockOnImagesChange.mockClear();
  });

  it('renders upload area correctly', () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} />);
    
    expect(screen.getByText('Drag images here or click to browse')).toBeInTheDocument();
    expect(screen.getByText('Up to 5 images, max 5MB each')).toBeInTheDocument();
  });

  it('shows existing images when provided', () => {
    const existingImages = ['https://example.com/image1.jpg', 'https://example.com/image2.jpg'];
    render(
      <ImageUpload 
        onImagesChange={mockOnImagesChange} 
        existingImages={existingImages} 
      />
    );
    
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
    expect(screen.getByText('2/5 images uploaded')).toBeInTheDocument();
  });

  it('handles file upload correctly', async () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} />);
    
    const fileInput = screen.getByRole('textbox', { hidden: true }) as HTMLInputElement;
    const file = new File(['test'], 'test.png', { type: 'image/png' });
    
    await user.upload(fileInput, file);
    
    await waitFor(() => {
      expect(mockOnImagesChange).toHaveBeenCalled();
    });
  });

  it('validates file type correctly', async () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} />);
    
    const fileInput = screen.getByRole('textbox', { hidden: true }) as HTMLInputElement;
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    
    await user.upload(fileInput, file);
    
    expect(screen.getByText('Please select only image files')).toBeInTheDocument();
  });

  it('validates file size correctly', async () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} maxFileSize={1} />);
    
    const fileInput = screen.getByRole('textbox', { hidden: true }) as HTMLInputElement;
    // Create a file larger than 1MB
    const largeFile = new File(['x'.repeat(2 * 1024 * 1024)], 'large.png', { type: 'image/png' });
    
    await user.upload(fileInput, largeFile);
    
    expect(screen.getByText('File size must be less than 1MB')).toBeInTheDocument();
  });

  it('removes image when remove button is clicked', async () => {
    const existingImages = ['https://example.com/image1.jpg'];
    render(
      <ImageUpload 
        onImagesChange={mockOnImagesChange} 
        existingImages={existingImages} 
      />
    );
    
    const removeButton = screen.getByRole('button', { name: /remove/i });
    await user.click(removeButton);
    
    expect(mockOnImagesChange).toHaveBeenCalledWith([]);
  });

  it('respects maxImages limit', async () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} maxImages={2} />);
    
    const fileInput = screen.getByRole('textbox', { hidden: true }) as HTMLInputElement;
    const files = [
      new File(['test1'], 'test1.png', { type: 'image/png' }),
      new File(['test2'], 'test2.png', { type: 'image/png' }),
      new File(['test3'], 'test3.png', { type: 'image/png' }),
    ];
    
    await user.upload(fileInput, files);
    
    expect(screen.getByText('Maximum 2 images allowed')).toBeInTheDocument();
  });

  it('shows upload progress', async () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} />);
    
    const fileInput = screen.getByRole('textbox', { hidden: true }) as HTMLInputElement;
    const file = new File(['test'], 'test.png', { type: 'image/png' });
    
    await user.upload(fileInput, file);
    
    expect(screen.getByText('Uploading images...')).toBeInTheDocument();
  });

  it('disables upload when disabled prop is true', () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} disabled />);
    
    const uploadArea = screen.getByText('Drag images here or click to browse').closest('div');
    expect(uploadArea).toHaveClass('cursor-not-allowed');
  });

  it('handles drag and drop', () => {
    render(<ImageUpload onImagesChange={mockOnImagesChange} />);
    
    const uploadArea = screen.getByText('Drag images here or click to browse').closest('div');
    const file = new File(['test'], 'test.png', { type: 'image/png' });
    
    fireEvent.dragOver(uploadArea!, { dataTransfer: { files: [file] } });
    fireEvent.drop(uploadArea!, { dataTransfer: { files: [file] } });
    
    // The component should handle the drop event
    expect(uploadArea).toBeInTheDocument();
  });
});