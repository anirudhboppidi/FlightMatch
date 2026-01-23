import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import Layout from '../components/Layout';

const Messages = () => {
  const { user } = useAuth();
  const { conversations, loading, unreadCount } = useChat();

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getOtherParticipant = (conversation) => {
    if (conversation.participant_1_id === user.id) {
      return conversation.participant_2;
    }
    return conversation.participant_1;
  };

  const getUnreadCountForConversation = (conversation) => {
    if (!conversation.messages) return 0;
    return conversation.messages.filter(
      m => m.sender_id !== user.id && !m.is_read
    ).length;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
          {unreadCount > 0 && (
            <p className="text-gray-600 mt-1">
              You have {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {conversations.length === 0 ? (
          <div className="card text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
            <p className="text-gray-600 mb-6">
              Start chatting with fellow passengers from your flights!
            </p>
            <Link to="/" className="btn btn-primary inline-flex">
              View My Flights
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conversation) => {
              const otherParticipant = getOtherParticipant(conversation);
              const unreadForConv = getUnreadCountForConversation(conversation);
              const otherUserId = conversation.participant_1_id === user.id
                ? conversation.participant_2_id
                : conversation.participant_1_id;

              return (
                <Link
                  key={conversation.id}
                  to={`/chat/${otherUserId}`}
                  className="card block hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {otherParticipant?.raw_user_meta_data?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      {unreadForConv > 0 && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {unreadForConv > 9 ? '9+' : unreadForConv}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className={`font-semibold truncate ${unreadForConv > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
                          {otherParticipant?.raw_user_meta_data?.full_name || 'User'}
                        </h3>
                        <span className="text-sm text-gray-500">
                          {formatTime(conversation.last_message_at)}
                        </span>
                      </div>
                      {conversation.lastMessage && (
                        <p className={`text-sm truncate ${unreadForConv > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                          {conversation.lastMessage.sender_id === user.id && 'You: '}
                          {conversation.lastMessage.content}
                        </p>
                      )}
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Messages;
