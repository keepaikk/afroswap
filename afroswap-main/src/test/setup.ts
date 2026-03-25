import '@testing-library/jest-dom';
import { beforeEach, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables
beforeEach(() => {
  process.env.VITE_API_URL = 'http://localhost:8000/api';
  process.env.VITE_SOCKET_URL = 'ws://localhost:8000';
  process.env.GEMINI_API_KEY = 'test-api-key';
});

// Mock Web3 provider
Object.defineProperty(window, 'ethereum', {
  writable: true,
  value: {
    isMetaMask: true,
    request: vi.fn(() => Promise.resolve()),
    on: vi.fn(),
    removeListener: vi.fn(),
  },
});

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  writable: true,
  value: {
    permission: 'granted',
    requestPermission: vi.fn(() => Promise.resolve('granted')),
  },
});

// Mock file reader
global.FileReader = class FileReader {
  readAsDataURL = vi.fn(() => {
    this.onload?.({ target: { result: 'data:image/png;base64,mock-data' } });
  });
  onload = null;
  onerror = null;
} as any;

// Mock URL.createObjectURL
global.URL.createObjectURL = vi.fn(() => 'mock-blob-url');
global.URL.revokeObjectURL = vi.fn();