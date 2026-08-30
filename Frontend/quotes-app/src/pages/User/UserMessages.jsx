import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiSend, FiUser, FiMessageSquare, FiClock, FiChevronLeft } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';
import GlassCard from '../../components/Admin/GlassCard';
import api from '../../api/axios';
import '../../styles/user/userMessages.css';

const UserMessages = () => {
  const { user: currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const activeContactIdRef = useRef(null);

  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);

  // Sync ref to avoid socket reconnects
  useEffect(() => {
    activeContactIdRef.current = activeContact?._id;
  }, [activeContact]);

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('chat_messages');
    return saved ? JSON.parse(saved) : {};
  });
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  // Auto-sync messages to localStorage
  useEffect(() => {
    localStorage.setItem('chat_messages', JSON.stringify(messages));
  }, [messages]);

  // Connect to Socket.io server and listen for real-time messages
  useEffect(() => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
    const socketUrl = backendUrl.replace('/api/v1', '');
    const socket = io(socketUrl);
    socketRef.current = socket;

    if (currentUser?._id) {
      socket.emit('join', currentUser._id);
    }

    socket.on('receive_message', (data) => {
      console.log('[Socket Client] receive_message event received:', data);
      const { id, senderId, text, timestamp, quote } = data;

      setMessages((prev) => {
        const conversation = prev[senderId] || [];
        if (conversation.some(msg => msg.id === id)) return prev;
        return {
          ...prev,
          [senderId]: [
            ...conversation,
            {
              id: id || Date.now().toString(),
              sender: 'them',
              text,
              timestamp,
              quote
            }
          ]
        };
      });
    });

    socket.on('message_deleted', (data) => {
      console.log('[Socket Client] message_deleted event received:', data);
      const { messageId } = data;
      setMessages((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach(contactId => {
          updated[contactId] = updated[contactId].filter(msg => msg.id !== messageId);
        });
        return updated;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [currentUser?._id]);

  // Load contacts (from user search endpoint)
  useEffect(() => {
    const loadContacts = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams(location.search);
        const chatUserId = queryParams.get('chat');

        const response = await api.get('/messages/users/active');
        let userList = response.data?.data || [];

        // Filter out logged-in user to prevent messaging self
        userList = userList.filter(u => u._id !== currentUser?._id);

        if (chatUserId && chatUserId !== currentUser?._id) {
          const exists = userList.find(u => u._id === chatUserId);
          if (exists) {
            setContacts(userList);
            setActiveContact(exists);
          } else {
            try {
              const userDetail = await api.get(`/auth/users/${chatUserId}`);
              const targetUser = userDetail.data?.data;
              if (targetUser) {
                userList = [targetUser, ...userList];
                setContacts(userList);
                setActiveContact(targetUser);
              } else {
                setContacts(userList);
                if (userList.length > 0) setActiveContact(userList[0]);
              }
            } catch (err) {
              console.error('Failed to fetch target chat user details:', err);
              setContacts(userList);
              if (userList.length > 0) setActiveContact(userList[0]);
            }
          }
        } else {
          setContacts(userList);
          if (userList.length > 0) {
            setActiveContact(userList[0]);
          }
        }
      } catch (error) {
        console.error('Failed to load contacts:', error);
      } finally {
        setLoading(false);
      }
    };
    loadContacts();
  }, [location.search, currentUser?._id]);

  // Scroll to bottom of chat history when message list updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeContact]);

  const activeContactId = activeContact?._id;

  // Load conversation history from backend when active contact changes
  useEffect(() => {
    const loadChatHistory = async () => {
      if (!activeContactId || !currentUser?._id) return;
      try {
        const response = await api.get(`/messages/${activeContactId}`);
        const dbMessages = response.data?.data || [];
        const mapped = dbMessages.map(msg => ({
          id: msg._id,
          sender: msg.senderId === currentUser._id ? 'me' : 'them',
          text: msg.text,
          timestamp: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          quote: msg.quoteId
        }));
        setMessages(prev => ({
          ...prev,
          [activeContactId]: mapped
        }));
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };
    loadChatHistory();
  }, [activeContactId, currentUser?._id]);

  const handleUnsendMessage = async (messageId) => {
    try {
      await api.delete(`/messages/${messageId}`);
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(contactId => {
          updated[contactId] = updated[contactId].filter(msg => msg.id !== messageId);
        });
        return updated;
      });
    } catch (err) {
      console.error('Failed to unsend message:', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeContactId) return;

    const text = inputText;
    setInputText('');

    try {
      // 1. Save message to MongoDB
      const response = await api.post('/messages', { receiverId: activeContactId, text });
      const savedMsg = response.data?.data;

      const timestamp = new Date(savedMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newMessage = {
        id: savedMsg._id,
        sender: 'me',
        text,
        timestamp
      };

      // 2. Emit live message event to socket server
      if (socketRef.current) {
        socketRef.current.emit('send_message', {
          id: savedMsg._id,
          senderId: currentUser?._id,
          receiverId: activeContactId,
          text,
          timestamp
        });
      }

      // 3. Update local state
      setMessages(prev => ({
        ...prev,
        [activeContactId]: [...(prev[activeContactId] || []), newMessage]
      }));
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const chatHistory = messages[activeContactId] || [];

  return (
    <div className="messages-section-container">
      <GlassCard className="chat-layout-card">
        {loading ? (
          <div className="chat-loading-screen">
            <div className="search-spinner" style={{ position: 'relative', right: 0 }}></div>
            <p>Loading discussions...</p>
          </div>
        ) : contacts.length === 0 ? (
          <div className="chat-loading-screen">
            <FiMessageSquare style={{ fontSize: '3rem', opacity: 0.2 }} />
            <p>No community contacts available to message.</p>
          </div>
        ) : (
          <div className={`chat-window-split ${activeContact ? 'has-active-chat' : ''}`}>
            {/* Sidebar with contact list */}
            <div className="chat-sidebar">
              <div className="sidebar-search-header">
                <h3>Direct Messages</h3>
              </div>
              <div className="contacts-list">
                {contacts.map((contact) => {
                  const isActive = activeContactId === contact._id;
                  const isContactAdmin = contact.role && contact.role !== 'Viewer';

                  return (
                    <div
                      key={contact._id}
                      className={`contact-item ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveContact(contact)}
                    >
                      <img src={contact.avatarUrl || "/Mikey.jpg"} alt={contact.name} className="contact-avatar" />
                      <div className="contact-info">
                        <span className="contact-name">{contact.name}</span>
                        <span className={`contact-role-indicator ${isContactAdmin ? 'admin-tag' : 'member-tag'}`}>
                          {isContactAdmin ? contact.role : 'Member'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chat Box */}
            <div className="chat-box-area">
              {activeContact ? (
                <>
                  {/* Chat header */}
                  <div className="chat-box-header">
                    <button type="button" className="chat-back-btn" onClick={() => setActiveContact(null)}>
                      <FiChevronLeft />
                    </button>
                    <img src={activeContact.avatarUrl || "/Mikey.jpg"} alt={activeContact.name} className="chat-header-avatar" />
                    <div className="chat-header-meta">
                      <span className="chat-header-name">{activeContact.name}</span>
                      <span className="chat-header-status">online</span>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className="chat-history-scroll">
                    {chatHistory.map((msg) => (
                      <div key={msg.id} className={`chat-message-bubble-wrapper ${msg.sender} ${msg.quote ? 'contains-quote-card' : ''}`}>
                        {msg.sender === 'them' && (
                          <img src={activeContact.avatarUrl || "/Mikey.jpg"} alt="" className="chat-bubble-avatar" />
                        )}
                        <div className="message-bubble-content">
                          <div className="message-bubble-relative-wrapper">
                            {msg.quote ? (
                              <div
                                className="chat-shared-quote-card"
                                onClick={() => navigate('/quotes', { state: { initialQuoteId: msg.quote.id || msg.quote._id } })}
                                style={{ cursor: 'pointer' }}
                              >
                                {/* Header: User avatar and name of creator */}
                                <div className="shared-quote-card-header">
                                  <div className="shared-quote-creator-avatar">
                                    <span>{(msg.quote.createdBy?.name || 'Q')[0].toUpperCase()}</span>
                                  </div>
                                  <div className="shared-quote-creator-info">
                                    <span className="shared-quote-creator-name">
                                      {msg.quote.createdBy?.name || 'Soulful Scroll Creator'}
                                    </span>
                                    <span className="shared-quote-category-tag">{msg.quote.category}</span>
                                  </div>
                                </div>

                                {/* Body: Thumbnail preview */}
                                <div className="shared-quote-card-preview">
                                  {msg.quote.type === 'Video' && msg.quote.mediaAsset?.url ? (
                                    <div className="shared-quote-media-preview-container">
                                      <video src={msg.quote.mediaAsset.url} className="shared-quote-media-preview" />
                                      <div className="shared-quote-media-badge">Reel</div>
                                    </div>
                                  ) : msg.quote.type === 'Image' && msg.quote.mediaAsset?.url ? (
                                    <div className="shared-quote-media-preview-container">
                                      <img src={msg.quote.mediaAsset.url} alt="Shared Quote" className="shared-quote-media-preview" />
                                      <div className="shared-quote-media-badge">Photo</div>
                                    </div>
                                  ) : (
                                    <div className="shared-quote-text-preview-container">
                                      <span className="quote-quote-mark-small">“</span>
                                      <p className="shared-quote-text-body">{msg.quote.title}</p>
                                    </div>
                                  )}
                                </div>

                                {/* Footer: Detail view metadata */}
                                <div className="shared-quote-card-footer">
                                  <p className="shared-quote-footer-title">
                                    {msg.quote.type !== 'Text' ? msg.quote.title : `— ${msg.quote.author || 'Unknown'}`}
                                  </p>
                                  {msg.quote.type !== 'Text' && (
                                    <span className="shared-quote-footer-author">— {msg.quote.author || 'Unknown'}</span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <p className="message-bubble-text">{msg.text}</p>
                            )}

                            {/* Message actions hover toolbar */}
                            {msg.sender === 'me' && (
                              <div className="message-actions-toolbar">
                                <button 
                                  type="button" 
                                  onClick={() => handleUnsendMessage(msg.id)} 
                                  className="unsend-message-btn"
                                  title="Unsend Message"
                                >
                                  Unsend
                                </button>
                              </div>
                            )}
                          </div>

                          <span className="message-bubble-time">
                            <FiClock style={{ fontSize: '0.625rem' }} /> {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message input form */}
                  <form className="chat-input-form" onSubmit={handleSendMessage}>
                    <input
                      type="text"
                      placeholder={`Message ${activeContact.name}...`}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      className="chat-input-field"
                    />
                    <button type="submit" className="chat-send-btn">
                      <FiSend />
                    </button>
                  </form>
                </>
              ) : (
                <div className="chat-unselected-state">
                  <FiMessageSquare style={{ fontSize: '4rem', opacity: 0.15, marginBottom: '1rem' }} />
                  <p>Select a contact to begin a direct conversation.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default UserMessages;
