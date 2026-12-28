// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

vi.stubGlobal('scrollTo', vi.fn());
