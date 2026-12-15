import { Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react';
import { SectionFallback } from './Fallbacks.tsx';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ComponentType<{ reset: () => void }>;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info.componentStack);
  }

  reset = () => {
    this.props.onReset?.();
    this.setState({ hasError: false });
  };

  override render() {
    if (this.state.hasError) {
      const Fallback = this.props.fallback;
      return <Fallback reset={this.reset} />;
    }
    return this.props.children;
  }
}

export function SectionBoundary({
  children,
  onReset,
}: {
  children: ReactNode;
  onReset?: () => void;
}) {
  return (
    <ErrorBoundary fallback={SectionFallback} onReset={onReset}>
      {children}
    </ErrorBoundary>
  );
}
