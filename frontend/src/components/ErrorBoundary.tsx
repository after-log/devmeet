import { Component, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

type State = { failed: boolean };

export default class ErrorBoundary extends Component<Props, State> {
  state = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  private retry = () => this.setState({ failed: false });

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <section role="alert" className="mx-auto max-w-md px-5 py-12 text-center">
        <h2 className="font-semibold">화면을 표시할 수 없어요</h2>
        <p className="mt-2 text-sm">
          다시 시도해 주세요. 문제가 계속되면 페이지를 새로고침해 주세요.
        </p>
        <div className="mt-5 flex justify-center gap-4 text-sm">
          <button type="button" className="underline" onClick={this.retry}>
            다시 시도
          </button>
          <button
            type="button"
            className="underline"
            onClick={() => window.location.reload()}
          >
            새로고침
          </button>
        </div>
      </section>
    );
  }
}
