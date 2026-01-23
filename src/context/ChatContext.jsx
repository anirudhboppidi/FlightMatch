import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const ChatContext = createContext({});

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1:profiles!conversations_participant_1_id_fkey (id, full_name),
        participant_2:profiles!conversations_participant_2_id_fkey (id, full_name),
        messages (id, content, sender_id, is_read, created_at)
      `)
      .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (!error && data) {
      const conversationsWithLastMessage = data.map(conv => {
        const sortedMessages = conv.messages?.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        return {
          ...conv,
          lastMessage: sortedMessages?.[0] || null,
          otherParticipant: conv.participant_1_id === user.id
            ? conv.participant_2
            : conv.participant_1
        };
      });
      setConversations(conversationsWithLastMessage);
    }
    setLoading(false);
  }, [user]);

  const fetchUnreadCount = useCallback(async () => {
    if (!user) return;

    const { count } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .neq('sender_id', user.id)
      .eq('is_read', false)
      .in('conversation_id', conversations.map(c => c.id));

    setUnreadCount(count || 0);
  }, [user, conversations]);

  const getOrCreateConversation = async (otherUserId, flightId = null) => {
    if (!user) return null;

    const id1 = user.id < otherUserId ? user.id : otherUserId;
    const id2 = user.id < otherUserId ? otherUserId : user.id;

    let { data: existing } = await supabase
      .from('conversations')
      .select('*')
      .eq('participant_1_id', id1)
      .eq('participant_2_id', id2)
      .single();

    if (existing) return existing;

    const { data: newConv, error } = await supabase
      .from('conversations')
      .insert({
        participant_1_id: id1,
        participant_2_id: id2,
        flight_id: flightId
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating conversation:', error);
      return null;
    }

    return newConv;
  };

  const sendMessage = async (conversationId, content) => {
    if (!user || !content.trim()) return null;

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: content.trim()
      })
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error);
      return null;
    }

    return data;
  };

  const markAsRead = async (conversationId) => {
    if (!user) return;

    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', user.id)
      .eq('is_read', false);

    fetchUnreadCount();
  };

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (conversations.length > 0) {
      fetchUnreadCount();
    }
  }, [conversations, fetchUnreadCount]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('chat-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        () => {
          fetchConversations();
          fetchUnreadCount();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages'
        },
        () => {
          fetchUnreadCount();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchConversations, fetchUnreadCount]);

  const value = {
    conversations,
    unreadCount,
    loading,
    getOrCreateConversation,
    sendMessage,
    markAsRead,
    refreshConversations: fetchConversations
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
