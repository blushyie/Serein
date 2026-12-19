import { Component, type ErrorInfo, type ReactNode } from 'react';
import { DEFAULT_BOARDS, SEED_PINS } from '../data/seedData';
import { resetMoodboardStorage } from '../utils/storage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Rêverie render error:', error, info);
  }

  private handleReset = () => {
    resetMoodboardStorage();
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-screen items-center justify-center p-6"
          style={{ backgroundColor: '#FFF2F6' }}
        >
          <div className="max-w-md rounded-[28px] border border-white bg-[#FFFDF9] p-8 text-center shadow-xl">
            <p className="font-display text-2xl font-semibold text-[#3d2130]">Rêverie</p>
            <p className="mt-2 text-sm text-[#7c5367]">
              Something unexpected interrupted the moodboard. Refreshing restores the{' '}
              {DEFAULT_BOARDS.length} boards and {SEED_PINS.length} curated pins.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-5 rounded-full bg-[#c85c82] px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#b04b6f]"
            >
              Restore Moodboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
