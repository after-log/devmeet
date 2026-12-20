import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { chatKey, useChatReadStore } from '../stores/useChatReadStore';
import { useChatRooms } from '../hooks/useChatRooms';
import ChatThread from './components/ChatThread';

const ChatPage = () => {
  const { profileId } = useParams();
  const { rooms, profiles, error, isPending, ownerId, cursor } =
    useChatRooms(profileId);
  const [room] = rooms;
  const [profile] = profiles;
  const readThrough = !isPending && !error ? room?.latestReceivedAt : undefined;
  useEffect(() => {
    if (ownerId && profileId && readThrough)
      useChatReadStore
        .getState()
        .markRead(chatKey(ownerId, profileId), readThrough);
  }, [ownerId, profileId, readThrough]);

  if (!room || !profile) return <Navigate to="/chat" replace />;
  return (
    <ChatThread
      key={chatKey(ownerId, room.profileId)}
      room={room}
      profile={profile}
      isPending={isPending}
      error={error}
      cursor={cursor}
    />
  );
};
export default ChatPage;
