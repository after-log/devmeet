import type { useChatRooms } from '../hooks/useChatRooms';

type Props = {
  error: NonNullable<ReturnType<typeof useChatRooms>['error']>;
};

const ChatLoadError = ({ error }: Props) => (
  <p className="error" role="alert">
    {error.message}
    <button
      type="button"
      className="ml-3 underline"
      disabled={error.isFetching}
      onClick={error.retry}
    >
      다시 불러오기
    </button>
  </p>
);

export default ChatLoadError;
