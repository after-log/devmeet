import ChatLoadError from './components/ChatLoadError';
import PixelLoader from '@/components/pixel/PixelLoader';
import { useNavigate } from 'react-router-dom';
import ChatList from './components/ChatList';
import { useChatRooms } from './hooks/useChatRooms';

const ChatsPage = () => {
  const { rooms, profiles, error, isPending } = useChatRooms();
  const navigate = useNavigate();
  return (
    <>
      {error && <ChatLoadError error={error} />}
      {isPending && (
        <p className="section-comment">
          <PixelLoader label="대화를 불러오는 중" />
        </p>
      )}
      <ChatList
        rooms={rooms}
        profiles={profiles}
        onOpen={(profileId) => navigate(`/chat/${profileId}`)}
        onDiscover={() => navigate('/today')}
      />
    </>
  );
};
export default ChatsPage;
