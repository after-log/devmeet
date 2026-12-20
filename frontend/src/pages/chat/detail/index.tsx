import { useMemberId } from '@/hooks/queries/session/useMemberId';
import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { chatKey, useChatsStore } from '@/stores/chats';
import { useChatRooms } from '../hooks/useChatRooms';
import ChatThread from './components/ChatThread';

const ChatPage = () => {
  const { profileId } = useParams();
  const { rooms, profiles, error, isPending } = useChatRooms(profileId);
  const room = rooms.find((room) => room.profileId === profileId);
  const profile = profiles.find((profile) => profile.id === profileId);
  const owner = useMemberId();
  const cursor = useChatsStore((s) =>
    owner && profileId ? s.cursors[chatKey(owner, profileId)] : null,
  );

  const readThrough =
    room && !isPending && !error
      ? room.messages.reduce(
          (latest, message) =>
            message.sender === 'them'
              ? Math.max(latest, Date.parse(message.sentAt))
              : latest,
          0,
        )
      : 0;
  useEffect(() => {
    if (profileId && readThrough)
      useChatsStore.getState().markRead(profileId, readThrough);
  }, [profileId, readThrough]);

  if (!room || !profile) return <Navigate to="/chat" replace />;
  return (
    <ChatThread
      key={profileId}
      room={room}
      profile={profile}
      isPending={isPending}
      error={error}
      hasOlder={!!cursor}
    />
  );
};
export default ChatPage;
