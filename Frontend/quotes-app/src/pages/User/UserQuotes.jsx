import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useQuotes } from '../../context/QuotesContext';
import { FiCopy, FiHeart, FiBookmark, FiSend, FiX, FiCheck, FiDownload } from 'react-icons/fi';
import { io } from 'socket.io-client';
import GlassCard from '../../components/Admin/GlassCard';
import ReelsViewer from '../../components/Shared/ReelsViewer';
import api from '../../api/axios';
import '../../styles/user/userQuotes.css';

const ViewTracker = ({ quoteId, onView }) => {
  const ref = useRef();
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        onView();
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [quoteId, onView]);
  return <div ref={ref} style={{ height: '1px', width: '100%', position: 'absolute', top: '50%', left: 0, pointerEvents: 'none' }} />;
};

const formatRelativeTime = (createdAt) => {
  if (!createdAt) return '';
  const date = new Date(createdAt);
  const now = new Date();
  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  if (diffDays < 365) {
    const diffWeeks = Math.floor(diffDays / 7);
    return `${diffWeeks}w`;
  }
  
  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears}y`;
};

const UserQuotes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUserFields, updateSavedQuotes } = useAuth();
  const {
    quotes,
    loading,
    loadingMore,
    hasMore,
    loadMoreQuotes,
    toggleLikeQuote,
    toggleSaveQuote,
    incrementQuoteViewsLocally
  } = useQuotes();
  const loadMoreRef = useRef(null);

  const initialQuoteId = location.state?.initialQuoteId || null;
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'all'); // 'all' or 'saved'
  const [copiedId, setCopiedId] = useState(null);
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [activeShareQuote, setActiveShareQuote] = useState(null);
  const [sentFriends, setSentFriends] = useState({});
  const [shareCopied, setShareCopied] = useState(false);
  const [instaInstruction, setInstaInstruction] = useState(false);

  // Read preferences from localStorage (UserProfile edits persist here)
  const userPrefFormat = localStorage.getItem('user_pref_format') || 'Photo/Video';
  const userPrefSort = localStorage.getItem('user_pref_sort') || 'newest';

  // Toggle view mode automatically based on preferred format
  const viewMode = userPrefFormat === 'Photo/Video' ? 'reels' : 'feed';

  // Scroll to targeted saved post on mount (for Feed Grid mode)
  useEffect(() => {
    if (initialQuoteId && viewMode === 'feed') {
      const timer = setTimeout(() => {
        const cardElement = document.getElementById(`quote-card-${initialQuoteId}`);
        if (cardElement) {
          cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 500); // allow feed cards to render
      return () => clearTimeout(timer);
    }
  }, [initialQuoteId, viewMode]);

  // Infinite scroll trigger for Feed Grid mode
  useEffect(() => {
    if (viewMode !== 'feed' || !hasMore || loadingMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreQuotes();
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );
    if (loadMoreRef.current) observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [viewMode, hasMore, loadingMore, loading, loadMoreQuotes]);

  // Clean up location state after reading it to avoid triggering loops/scrolls on reload
  useEffect(() => {
    if (location.state) {
      window.history.replaceState({}, document.title);
    }
  }, [location.pathname]);

  const handleShareClick = async (quote) => {
    setActiveShareQuote(quote);
    setSentFriends({});
    setShareCopied(false);
    setInstaInstruction(false);
    try {
      setLoadingFriends(true);
      const response = await api.get('/auth/friends/mutual');
      setFriends(response.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch mutual friends:', err);
    } finally {
      setLoadingFriends(false);
    }
  };

  const handleDownload = async (url, filename, type, quoteId) => {
    try {
      if (quoteId) {
        api.post(`/quotes/${quoteId}/download`).catch(err => console.error(err));
      }
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const ext = type === 'Video' ? 'mp4' : 'jpg';
      link.download = `${filename || 'quote'}_${Date.now()}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Failed to download media, fallback to direct open:', error);
      window.open(url, '_blank');
    }
  };

  const handleSendShare = async (friend) => {
    const friendId = friend._id;
    const quote = activeShareQuote;
    if (!quote) return;

    const quoteId = quote.id || quote._id;
    if (quoteId) {
      api.post(`/quotes/${quoteId}/share`).catch(err => console.error(err));
    }

    const shareText = `Shared Quote: "${quote.title}" — ${quote.author || 'Unknown'}`;

    try {
      // 1. Save message to MongoDB so it persists in the database
      const response = await api.post('/messages', { receiverId: friendId, text: shareText, quoteId });
      const savedMsg = response.data?.data;

      const timestamp = new Date(savedMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // 2. Emit live message event to socket server so recipient gets it real-time
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
        const socketUrl = backendUrl.replace('/api/v1', '');
        const socket = io(socketUrl);
        socket.emit('join', user?._id);
        socket.emit('send_message', {
          senderId: user?._id,
          receiverId: friendId,
          text: shareText,
          timestamp,
          quoteId,
          quote
        });
        setTimeout(() => socket.disconnect(), 1000);
      } catch (socketErr) {
        console.error('Socket emit failed on share:', socketErr);
      }

      // 3. Update localStorage cache
      const currentChats = JSON.parse(localStorage.getItem('chat_messages') || '{}');
      const conversation = currentChats[friendId] || [];
      const shareMessage = {
        id: savedMsg._id,
        sender: 'me',
        text: shareText,
        timestamp
      };
      currentChats[friendId] = [...conversation, shareMessage];
      localStorage.setItem('chat_messages', JSON.stringify(currentChats));

      setSentFriends(prev => ({ ...prev, [friendId]: true }));
    } catch (err) {
      console.error('Failed to send shared quote:', err);
    }
  };

  const handleFollowToggle = async (creatorId) => {
    try {
      const response = await api.put(`/auth/users/${creatorId}/follow`);
      const updatedUser = response.data?.data?.currentUser;
      if (updatedUser) {
        updateUserFields({ following: updatedUser.following });
      }
    } catch (error) {
      console.error('Failed to toggle follow status:', error);
    }
  };

  // Helper map to quickly find if a quote is saved and under which category
  const savedQuotesMap = useMemo(() => {
    const map = {};
    user?.savedQuotes?.forEach((sq) => {
      map[sq.quoteId] = sq.category;
    });
    return map;
  }, [user?.savedQuotes]);

  const filteredQuotes = useMemo(() => {
    // 1. Filter by Saved Tab & preferred format
    let result = quotes.filter((q) => {
      if (activeTab === 'saved') {
        const isSaved = !!savedQuotesMap[q.id || q._id];
        if (!isSaved) return false;
      }

      if (userPrefFormat === 'Photo/Video') {
        // Show only Photos & Videos (Reels View)
        return q.type === 'Image' || q.type === 'Video';
      } else {
        // Show only Text Quotes (Feed View)
        return q.type === 'Text';
      }
    });

    // 2. Sort by preference
    result = [...result].sort((a, b) => {
      if (userPrefSort === 'newest') {
        return new Date(b.createdAt || b.id || 0) - new Date(a.createdAt || a.id || 0);
      } else if (userPrefSort === 'oldest') {
        return new Date(a.createdAt || a.id || 0) - new Date(b.createdAt || b.id || 0);
      } else if (userPrefSort === 'a-z') {
        return (a.title || '').localeCompare(b.title || '');
      } else if (userPrefSort === 'z-a') {
        return (b.title || '').localeCompare(b.title || '');
      }
      return 0;
    });

    return result;
  }, [quotes, activeTab, savedQuotesMap, userPrefFormat, userPrefSort]);

  const handleLike = async (id) => {
    try {
      await toggleLikeQuote(id);
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  const handleSaveClick = async (quote) => {
    const quoteId = quote.id || quote._id;
    const isSaved = !!savedQuotesMap[quoteId];
    try {
      const updatedUser = await toggleSaveQuote(quoteId, isSaved ? undefined : (quote.type || 'Text'));
      if (updatedUser) {
        updateSavedQuotes(updatedUser.savedQuotes);
      }
    } catch (error) {
      console.error('Failed to toggle save quote:', error);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    if (id) {
      api.post(`/quotes/${id}/share`).catch(err => console.error(err));
    }
  };

  const handleQuoteView = (quoteId) => {
    try {
      const viewed = JSON.parse(localStorage.getItem('user_viewed_quotes') || '[]');
      if (!viewed.includes(quoteId)) {
        api.post(`/quotes/${quoteId}/view`).catch(err => console.error('Failed to track quote view:', err));
        viewed.push(quoteId);
        localStorage.setItem('user_viewed_quotes', JSON.stringify(viewed));
      }
    } catch (err) {
      api.post(`/quotes/${quoteId}/view`).catch(err => console.error('Failed to track quote view:', err));
    }
  };

  return (
    <div className={`user-quotes-container-inner ${viewMode === 'reels' ? 'reels-active-layout' : ''}`} style={{ height: '100%' }}>
      {/* FEED CONTENT GRID / REELS VIEW */}
      {viewMode === 'reels' ? (
        <ReelsViewer
          quotes={filteredQuotes}
          user={user}
          savedQuotesMap={savedQuotesMap}
          onLike={handleLike}
          onSaveClick={handleSaveClick}
          onShareClick={handleShareClick}
          onCopy={handleCopy}
          onDownload={handleDownload}
          onViewIncrement={incrementQuoteViewsLocally}
          onProfileClick={(creatorId) => navigate('/quotes/user/' + creatorId)}
          onFollowToggle={handleFollowToggle}
          initialQuoteId={initialQuoteId}
          onLoadMore={loadMoreQuotes}
          hasMore={hasMore}
          loadingMore={loadingMore}
        />
      ) : (
        <main className="quotes-feed-grid">
          {loading ? (
            <div className="feed-status-card">
              <h2>Discovering quotes...</h2>
              <div className="status-spinner-small"></div>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="feed-status-card">
              <h2>No quotes found</h2>
              <p>Try saving some quotes or adjust format preferences in your Profile.</p>
            </div>
          ) : (
            <div className="feed-grid-layout">
              {filteredQuotes.map((quote) => {
                const quoteId = quote.id || quote._id;
                const isLiked = quote.likes?.includes(user?._id);
                const isSaved = !!savedQuotesMap[quoteId];
                const hasMedia = quote.mediaAsset?.url;
                const isVideo = quote.type === 'Video';

                return (
                  <GlassCard key={quoteId} id={`quote-card-${quoteId}`} className="feed-quote-card" style={{ position: 'relative' }}>
                    <ViewTracker quoteId={quoteId} onView={() => handleQuoteView(quoteId)} />
                    <div className="feed-card-header">
                      <div 
                        className="feed-card-user-info"
                        onClick={() => navigate('/quotes/user/' + (quote.createdBy?._id || quote.createdBy))}
                      >
                        <div className="feed-card-user-avatar">
                          <span>{(quote.createdBy?.name || 'Q')[0].toUpperCase()}</span>
                        </div>
                        <div className="feed-card-user-meta">
                          <span className="feed-card-username">{quote.createdBy?.name || 'Creator'}</span>
                          <span className="feed-card-category-sub">{quote.category}</span>
                        </div>
                      </div>
                    </div>

                    <div className="feed-card-body">
                      {isVideo && hasMedia ? (
                        <div className="media-preview-container">
                          <video src={quote.mediaAsset.url} controls className="media-preview-element" />
                        </div>
                      ) : hasMedia ? (
                        <div className="media-preview-container">
                          <img src={quote.mediaAsset.url} alt={quote.title} className="media-preview-element" />
                        </div>
                      ) : (
                        <div className="feed-quote-text">
                          <p>{quote.title}</p>
                        </div>
                      )}
                      {!hasMedia && (
                        <span className="feed-quote-author">— {quote.author || 'Unknown'}</span>
                      )}
                    </div>

                    <div className="feed-card-footer">
                      <button 
                        type="button" 
                        className={`feed-action-btn like ${isLiked ? 'liked' : ''}`}
                        onClick={() => handleLike(quoteId)}
                      >
                        <FiHeart className={isLiked ? 'heart-filled' : ''} />
                        {(quote.likes?.length || 0) > 0 && (
                          <span style={{ marginLeft: '4px' }}>{quote.likes.length}</span>
                        )}
                      </button>

                      <div className="save-action-wrapper" style={{ position: 'relative' }}>
                        <button 
                          type="button" 
                          className={`feed-action-btn save ${isSaved ? 'saved' : ''}`}
                          onClick={() => handleSaveClick(quote)}
                        >
                          <FiBookmark className={isSaved ? 'bookmark-filled' : ''} />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>


                      </div>

                      <button 
                        type="button" 
                        className="feed-action-btn share"
                        onClick={() => handleShareClick(quote)}
                      >
                        <FiSend />
                        <span>Share</span>
                      </button>

                      {hasMedia && (
                        <button 
                          type="button" 
                          className="feed-action-btn download"
                          onClick={() => handleDownload(quote.mediaAsset.url, `${quote.category}_quote`, quote.type, quoteId)}
                        >
                          <FiDownload />
                          <span>Download</span>
                        </button>
                      )}
                      
                      <button 
                        type="button" 
                        className="feed-action-btn copy"
                        onClick={() => handleCopy(quote.title, quoteId)}
                      >
                        <FiCopy />
                        <span>{copiedId === quoteId ? 'Copied!' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="feed-card-timestamp-wrapper">
                      <span className="feed-card-timestamp">{formatRelativeTime(quote.createdAt)}</span>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}

          {viewMode === 'feed' && hasMore && (
            <div ref={loadMoreRef} className="feed-load-more-sentinel" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '32px 0', width: '100%' }}>
              {loadingMore ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>
                  <div className="status-spinner-small"></div>
                  <span>Loading more quotes...</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={loadMoreQuotes}
                  className="feed-manual-load-more-btn"
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    color: '#fff',
                    padding: '10px 24px',
                    borderRadius: '24px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Load More Quotes
                </button>
              )}
            </div>
          )}
        </main>
      )}

      {/* Dynamic Share Modal backdrop */}
      {activeShareQuote && (
        <div className="modal-backdrop-blur" onClick={() => setActiveShareQuote(null)}>
          <div className="share-modal-card" onClick={e => e.stopPropagation()}>
            <div className="share-modal-header">
              <h3>Share Quote Link</h3>
              <button 
                type="button" 
                className="share-close-btn"
                onClick={() => setActiveShareQuote(null)}
              >
                <FiX />
              </button>
            </div>
            
            <div className="share-modal-body">
              {/* Social sharing grid */}
              <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ display: 'block', textAlign: 'left', marginBottom: '0.75rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Share to social networks:
                </span>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '0.75rem' }}>
                  {/* WhatsApp */}
                  <a 
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this quote: "${activeShareQuote?.title}" - View here: ${window.location.origin}/share/quote/${activeShareQuote?.id || activeShareQuote?._id}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                    onClick={() => {
                      const quoteId = activeShareQuote?.id || activeShareQuote?._id;
                      if (quoteId) api.post(`/quotes/${quoteId}/share`).catch(err => console.error(err));
                    }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                      <svg width="20" height="20" fill="#fff" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.456L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 2.012 14.077.99 11.478.99c-5.448 0-9.886 4.373-9.89 9.801 0 1.708.469 3.378 1.356 4.847L1.93 21.03l5.525-1.449-.808-.431z"/></svg>
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>WhatsApp</span>
                  </a>

                  {/* Instagram Story Copy */}
                  <button 
                    type="button"
                    onClick={() => {
                      const quoteId = activeShareQuote?.id || activeShareQuote?._id;
                      if (quoteId) api.post(`/quotes/${quoteId}/share`).catch(err => console.error(err));
                      navigator.clipboard.writeText(`${window.location.origin}/share/quote/${quoteId}`);
                      setInstaInstruction(true);
                      setShareCopied(true);
                      setTimeout(() => setShareCopied(false), 2000);
                    }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="20" height="20" fill="#fff" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>Instagram</span>
                  </button>

                  {/* Twitter / X */}
                  <a 
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out this quote: "${activeShareQuote?.title}" - View here: ${window.location.origin}/share/quote/${activeShareQuote?.id || activeShareQuote?._id}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                    onClick={() => {
                      const quoteId = activeShareQuote?.id || activeShareQuote?._id;
                      if (quoteId) api.post(`/quotes/${quoteId}/share`).catch(err => console.error(err));
                    }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#000000', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>Twitter / X</span>
                  </a>

                  {/* Direct Link Copy */}
                  <button 
                    type="button"
                    onClick={() => {
                      const quoteId = activeShareQuote?.id || activeShareQuote?._id;
                      if (quoteId) api.post(`/quotes/${quoteId}/share`).catch(err => console.error(err));
                      navigator.clipboard.writeText(`${window.location.origin}/share/quote/${quoteId}`);
                      setShareCopied(true);
                      setTimeout(() => setShareCopied(false), 2000);
                    }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {shareCopied ? <FiCheck width="20" height="20" color="#fff" /> : <FiCopy width="20" height="20" color="#fff" />}
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>{shareCopied ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                </div>
                
                {instaInstruction && (
                  <p style={{ margin: '8px 0 0 0', fontSize: '0.75rem', color: '#3b82f6', textAlign: 'left', fontStyle: 'italic' }}>
                    * Link copied! You can now paste this URL directly into your Instagram Bio or Stories link sticker!
                  </p>
                )}
              </div>

              {/* Contact Mutual Friends list */}
              <span style={{ display: 'block', textAlign: 'left', marginBottom: '0.75rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                Share with mutual friends:
              </span>
              
              <div className="friends-share-list" style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {loadingFriends ? (
                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading contacts...</p>
                ) : friends.length === 0 ? (
                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>No mutual friends found.</p>
                ) : (
                  friends.map((friend) => (
                    <div key={friend._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img 
                          src={friend.avatarUrl || '/Mikey.jpg'} 
                          alt={friend.name} 
                          style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} 
                        />
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{friend.name}</span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => handleSendShare(friend)}
                        disabled={sentFriends[friend._id]}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          background: sentFriends[friend._id] ? 'rgba(255,255,255,0.05)' : 'var(--accent-blue)',
                          color: sentFriends[friend._id] ? 'var(--text-muted)' : '#fff',
                          border: 'none',
                          transition: 'all 0.2s'
                        }}
                      >
                        {sentFriends[friend._id] ? 'Sent' : 'Send'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserQuotes;
