import { useMemberId } from '@/hooks/queries/useMemberSession';
import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { chatKey, useChatsStore } from '@/stores/chats';
import { useChatActions } from './hooks/useChatActions';
import { useChatRooms } from '../hooks/useChatRooms';
import ChatThread from './components/ChatThread';

const ChatPage = () => {
  const { profileId } = useParams();
  const { rooms, profiles, error, loading } = useChatRooms(profileId);
  const room = rooms.find((room) => room.profileId === profileId);
  const profile = profiles.find((profile) => profile.id === profileId);
  const { sendMessage, loadOlder } = useChatActions(profileId ?? '');
  const owner = useMemberId();
  const cursor = useChatsStore((s) =>
    owner && profileId ? s.cursors[chatKey(owner, profileId)] : null,
  );

  useEffect(() => {
    if (profileId && room && !loading)
      useChatsStore.getState().markRead(profileId);
  }, [profileId, room?.messages.length, loading]);

  if (!room || !profile) return <Navigate to="/chat" replace />;
  return (
    <ChatThread
      key={profileId}
      room={room}
      profile={profile}
      loading={loading}
      error={error}
      onSend={(text) => sendMessage(text)}
      hasOlder={!!cursor}
      onLoadOlder={() => loadOlder()}
    />
  );
};
export default ChatPage;
