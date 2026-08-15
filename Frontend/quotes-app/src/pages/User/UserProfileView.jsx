import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiUser, FiArrowLeft, FiHeart, FiBookmark, FiCopy, FiMessageSquare, FiImage, FiVideo, FiClock, FiX, FiUsers } from 'react-icons/fi';
import { useQuotes } from '../../context/QuotesContext';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/Admin/GlassCard';
import api from '../../api/axios';
import '../../styles/user/userProfileView.css';

// Simple time utility
const formatRelativeTime = (createdAt) => {
  if (!createdAt) return '';
  const date = new Date(createdAt);
  const now = new Date();
  const diffMs = now - date;
  if (diffMs < 0) return 'now';
  
  const diffSecs = Math.floor(diffMs / 1000);
  if (diffSecs < 60) return 'now';
  
  const diffMins = Math.floor(diffSecs / 60);
  if (diffMins < 60) return `${diffMins} min`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;
  
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffDays < 30) return `${diffWeeks}w`;
  
  const diffMonths = Math.floor(diffDays / 30);
  if (diffDays < 365) return `${diffMonths}m`;
  
  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears}y`;
};

const UserProfileView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, updateSavedQuotes, updateUserFields } = useAuth();
  const { quotes, toggleLikeQuote, toggleSaveQuote } = useQuotes();

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [savingQuoteId, setSavingQuoteId] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // 'followers', 'following', or null
  const [activeTab, setActiveTab] = useState('media'); // 'media' | 'text'
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [followLoading, setFollowLoading] = useState(false);

  // Real follow checks using database arrays
  const isFollowing = useMemo(() => {
    return currentUser?.following?.some(f => (f._id || f) === id) || false;
  }, [currentUser?.following, id]);

  // Load user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get(`/auth/users/${id}`);
        setProfileUser(response.data?.data);
      } catch (err) {
        console.error('Failed to fetch profile user details:', err);
        setError('Failed to load profile details.');
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [id]);

  // Filter quotes written by this user
  const userQuotes = useMemo(() => {
    return quotes.filter(q => q.createdBy === id || q.createdBy?._id === id);
  }, [quotes, id]);

  const filteredUserQuotes = useMemo(() => {
    return userQuotes.filter(q => {
      if (activeTab === 'media') {
        return q.type === 'Image' || q.type === 'Video';
      } else {
        return q.type === 'Text';
      }
    });
  }, [userQuotes, activeTab]);

  const activeQuote = useMemo(() => {
    if (!selectedQuote) return null;
    const qId = selectedQuote.id || selectedQuote._id;
    return quotes.find(q => (q.id || q._id) === qId) || selectedQuote;
  }, [selectedQuote, quotes]);



  // Saved quotes local mappings
  const savedQuotesMap = useMemo(() => {
    const map = {};
    currentUser?.savedQuotes?.forEach((sq) => {
      map[sq.quoteId] = sq.category;
    });
    return map;
  }, [currentUser?.savedQuotes]);

  const handleFollowToggle = async () => {
    if (followLoading) return;
    try {
      setFollowLoading(true);
      const response = await api.put(`/auth/users/${id}/follow`);
      const followData = response.data?.data;
      if (followData) {
        setProfileUser(followData.targetUser);
        updateUserFields(followData.currentUser);
      }
    } catch (err) {
      console.error('Failed to toggle follow status:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleModalFollowToggle = async (targetId) => {
    if (followLoading) return;
    try {
      setFollowLoading(true);
      const response = await api.put(`/auth/users/${targetId}/follow`);
      const followData = response.data?.data;
      if (followData) {
        updateUserFields(followData.currentUser);
        if (targetId === id) {
          setProfileUser(followData.targetUser);
        } else {
          // Refetch to sync mutual visual follow states
          const refreshRes = await api.get(`/auth/users/${id}`);
          if (refreshRes.data?.data) {
            setProfileUser(refreshRes.data.data);
          }
        }
      }
    } catch (err) {
      console.error('Failed to toggle follow status from modal:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const isFollowingUser = (targetId) => {
    return currentUser?.following?.some(f => (f._id || f) === targetId);
  };

  const handleLike = async (quoteId) => {
    try {
      await toggleLikeQuote(quoteId);
    } catch (err) {
      console.error('Failed to toggle like:', err);
    }
  };

  const handleSaveClick = (quote) => {
    const quoteId = quote.id || quote._id;
    if (savedQuotesMap[quoteId]) {
      // Unsave
      toggleSaveQuote(quoteId).then(updated => {
        if (updated) updateSavedQuotes(updated.savedQuotes);
      });
    } else {
      setSavingQuoteId(savingQuoteId === quoteId ? null : quoteId);
    }
  };

  const handleSelectSaveCategory = async (quoteId, category) => {
    try {
      const updatedUser = await toggleSaveQuote(quoteId, category);
      if (updatedUser) {
        updateSavedQuotes(updatedUser.savedQuotes);
      }
    } catch (err) {
      console.error('Failed to save quote:', err);
    } finally {
      setSavingQuoteId(null);
    }
  };

  const handleCopy = (text, quoteId) => {
    navigator.clipboard.writeText(text);
    setCopiedId(quoteId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="profile-view-loading">
        <div className="search-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="profile-view-error">
        <p>{error || 'User not found.'}</p>
        <button className="back-feed-btn" onClick={() => navigate(location.pathname.startsWith('/admin') ? '/admin/search' : '/quotes/search')}>
          <FiArrowLeft /> Back to Search
        </button>
      </div>
    );
  }

  const userInitial = profileUser.name ? profileUser.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="profile-view-container">
      {/* Back to search navigation */}
      <button className="back-feed-btn" onClick={() => navigate(-1)}>
        <FiArrowLeft /> Back
      </button>

      {/* Instagram-style Header Card */}
      <GlassCard className="profile-view-header-card">
        <div className="profile-header-main">
          {/* Avatar Area */}
          <div className="profile-avatar-circle-wrapper">
            {profileUser.avatarUrl ? (
              <img src={profileUser.avatarUrl} alt={profileUser.name} className="profile-avatar-circle-image" />
            ) : (
              <div className="profile-avatar-circle-placeholder">
                <span>{userInitial}</span>
              </div>
            )}
          </div>

          {/* Details Area */}
          <div className="profile-header-details">
            <div className="profile-username-row">
              <h2 className="profile-name-title">{profileUser.name}</h2>
              <span className={`profile-role-tag ${profileUser.role !== 'Viewer' ? 'admin' : 'member'}`}>
                {profileUser.role === 'Viewer' ? 'Member' : profileUser.role}
              </span>
              
              {/* Follow Toggle & Message Buttons */}
              {profileUser._id !== currentUser?._id && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    type="button" 
                    className={`btn-profile-follow ${isFollowing ? 'following' : ''}`}
                    onClick={handleFollowToggle}
                    disabled={followLoading}
                  >
                    {followLoading ? '...' : isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button 
                    type="button" 
                    className="btn-profile-message"
                    onClick={() => navigate(location.pathname.startsWith('/admin') ? `/admin/messages?chat=${profileUser._id}` : `/quotes/messages?chat=${profileUser._id}`)}
                  >
                    Message
                  </button>
                </div>
              )}
            </div>

            {/* Real Database-backed Instagram Statistics */}
            <div className="profile-statistics-row">
              <div className="stat-post-item">
                <span className="stat-count-num">{userQuotes.length}</span>
                <span className="stat-label-text">{userQuotes.length === 1 ? 'post' : 'posts'}</span>
              </div>
              <div 
                className="stat-post-item" 
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveModal('followers')}
              >
                <span className="stat-count-num">{profileUser.followers?.length || 0}</span>
                <span className="stat-label-text">followers</span>
              </div>
              <div 
                className="stat-post-item" 
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveModal('following')}
              >
                <span className="stat-count-num">{profileUser.following?.length || 0}</span>
                <span className="stat-label-text">following</span>
              </div>
            </div>

            <div className="profile-bio-info">
              <span className="profile-email-sub">{profileUser.email}</span>
              <p className="profile-bio-text">Quotes writer and community member on QuoteVerse.</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Grid Header */}
      <div className="profile-feed-header-line">
        <h3>User Publications</h3>
      </div>

      {/* Instagram-style tabs */}
      <div className="profile-tabs-container">
        <button 
          type="button" 
          className={`profile-tab-btn ${activeTab === 'media' ? 'active' : ''}`}
          onClick={() => setActiveTab('media')}
        >
          <FiImage /> Photos & Videos
        </button>
        <button 
          type="button" 
          className={`profile-tab-btn ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          <FiMessageSquare /> Text Quotes
        </button>
      </div>

      {/* Grid quotes feed */}
      {filteredUserQuotes.length === 0 ? (
        <div className="profile-empty-feed">
          <FiUser style={{ fontSize: '3rem', opacity: 0.15, marginBottom: '1rem' }} />
          <h3>No Posts Yet</h3>
          <p>This user has not published any {activeTab === 'media' ? 'photos or videos' : 'text quotes'} in QuoteVerse yet.</p>
        </div>
      ) : (
        <div className="profile-publications-grid">
          {filteredUserQuotes.map((quote) => {
            const isImage = quote.type === 'Image';
            const isVideo = quote.type === 'Video';
            const hasMedia = quote.mediaAsset?.url;
            const quoteId = quote.id || quote._id;
            const likesCount = quote.likes?.length || 0;

            return (
              <div 
                key={quoteId} 
                className="grid-post-card"
                onClick={() => setSelectedQuote(quote)}
              >
                {/* Type Badge */}
                <div className="grid-post-type-badge">
                  {isImage ? <FiImage /> : isVideo ? <FiVideo /> : <FiMessageSquare />}
                </div>

                {/* Media or Text Content */}
                {isVideo && hasMedia ? (
                  <video src={quote.mediaAsset.url} className="grid-post-media" muted playsInline />
                ) : isImage && hasMedia ? (
                  <img src={quote.mediaAsset.url} alt="Grid thumbnail" className="grid-post-media" />
                ) : (
                  <div className="grid-post-text-only">
                    "{quote.title}"
                  </div>
                )}

                {/* Instagram Hover Overlay */}
                <div className="grid-post-overlay">
                  <div className="grid-post-stat">
                    <FiHeart style={{ fill: '#fff', stroke: '#fff' }} />
                    <span>{likesCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Instagram-style Post Detail Modal */}
      {activeQuote && (() => {
        const isImage = activeQuote.type === 'Image';
        const isVideo = activeQuote.type === 'Video';
        const hasMedia = activeQuote.mediaAsset?.url;
        const quoteId = activeQuote.id || activeQuote._id;

        const isLiked = activeQuote.likes?.includes(currentUser?._id);
        const saveCategory = savedQuotesMap[quoteId];
        const isSaved = !!saveCategory;

        return (
          <div className="post-detail-modal-backdrop" onClick={() => setSelectedQuote(null)}>
            <div className="post-detail-modal-content" onClick={(e) => e.stopPropagation()}>
              <button 
                type="button" 
                className="post-detail-close-btn"
                onClick={() => setSelectedQuote(null)}
              >
                <FiX />
              </button>

              <GlassCard className="feed-quote-card" style={{ width: '100%', margin: 0 }}>
                <div className="feed-card-header">
                  <span className="feed-category-tag">{activeQuote.category}</span>
                  <span className="feed-type-icon">
                    {isImage ? <FiImage /> : isVideo ? <FiVideo /> : <FiMessageSquare />}
                  </span>
                </div>

                <div className="feed-card-body">
                  {isVideo && hasMedia ? (
                    <div className="media-preview-container">
                      <video src={activeQuote.mediaAsset.url} controls muted loop className="media-preview-element" />
                    </div>
                  ) : isImage && hasMedia ? (
                    <div className="media-preview-container">
                      <img src={activeQuote.mediaAsset.url} alt="Quote media" className="media-preview-element" />
                    </div>
                  ) : null}

                  <p className={`feed-quote-text ${hasMedia ? 'with-media' : ''}`}>
                    "{activeQuote.title}"
                  </p>
                  <span className="feed-quote-author">— {activeQuote.author || 'Unknown'}</span>
                  
                  {isSaved && (
                    <span className="saved-indicator-tag">
                      Saved in {saveCategory}
                    </span>
                  )}
                </div>

                <div className="feed-card-footer">
                  <button 
                    type="button" 
                    className={`feed-action-btn like ${isLiked ? 'liked' : ''}`}
                    onClick={() => handleLike(quoteId)}
                  >
                    <FiHeart className={isLiked ? 'heart-filled' : ''} />
                    {(activeQuote.likes?.length || 0) > 0 && (
                      <span style={{ marginLeft: '4px' }}>{activeQuote.likes.length}</span>
                    )}
                  </button>

                  <div className="save-action-wrapper" style={{ position: 'relative' }}>
                    <button 
                      type="button" 
                      className={`feed-action-btn save ${isSaved ? 'saved' : ''}`}
                      onClick={() => handleSaveClick(activeQuote)}
                    >
                      <FiBookmark className={isSaved ? 'bookmark-filled' : ''} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    {/* Category Selector Popover */}
                    {savingQuoteId === quoteId && (
                      <div className="save-category-popover">
                        <span className="popover-title">Save quote as:</span>
                        <div className="popover-options">
                          <button 
                            type="button" 
                            className="popover-option-btn"
                            onClick={() => handleSelectSaveCategory(quoteId, 'Text')}
                          >
                            📄 Text
                          </button>
                          <button 
                            type="button" 
                            className="popover-option-btn"
                            onClick={() => handleSelectSaveCategory(quoteId, 'Image')}
                          >
                            🖼️ Image
                          </button>
                          <button 
                            type="button" 
                            className="popover-option-btn"
                            onClick={() => handleSelectSaveCategory(quoteId, 'Video')}
                          >
                            🎥 Video
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <button 
                    type="button" 
                    className="feed-action-btn copy"
                    onClick={() => handleCopy(selectedQuote.title, quoteId)}
                  >
                    <FiCopy />
                    <span>{copiedId === quoteId ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>

                <div className="feed-card-timestamp-wrapper">
                  <span className="feed-card-timestamp">{formatRelativeTime(selectedQuote.createdAt)}</span>
                </div>
              </GlassCard>
            </div>
          </div>
        );
      })()}

      {/* Followers/Following Modal Overlay */}
      {activeModal && (
        <div className="modal-backdrop-custom" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          animation: 'fadeIn 0.25s ease'
        }}>
          <GlassCard style={{
            width: '90%',
            maxWidth: '420px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
            border: '1px solid var(--border-medium)'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid var(--border-light)',
              paddingBottom: '0.75rem',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiUsers style={{ color: 'var(--accent-blue, #3b82f6)' }} />
                <h3 style={{ margin: 0, textTransform: 'capitalize', color: 'var(--text-primary)', fontSize: '1.1rem' }}>
                  {activeModal === 'followers' ? 'Followers' : 'Following'}
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setActiveModal(null)} 
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '1.25rem',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <FiX />
              </button>
            </div>

            {/* Modal Body / User list */}
            <div style={{
              overflowY: 'auto',
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              paddingRight: '4px'
            }}>
              {((activeModal === 'followers' ? profileUser?.followers : profileUser?.following) || []).length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem 1rem',
                  color: 'var(--text-dimmed)'
                }}>
                  <p style={{ margin: 0, fontSize: '0.875rem' }}>
                    No users to display here.
                  </p>
                </div>
              ) : (
                (activeModal === 'followers' ? profileUser?.followers : profileUser?.following).map((u) => {
                  const targetId = u._id || u;
                  const isFollowing = isFollowingUser(targetId);
                  const isSelf = targetId === currentUser?._id;

                  return (
                    <div 
                      key={targetId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        background: 'var(--input-bg)',
                        border: '1px solid var(--border-light)',
                        borderRadius: '10px'
                      }}
                    >
                      <div 
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                        onClick={() => {
                          setActiveModal(null);
                          navigate(location.pathname.startsWith('/admin') ? `/admin/user/${targetId}` : `/quotes/user/${targetId}`);
                        }}
                      >
                        <div style={{
                          width: '2rem',
                          height: '2rem',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.85rem',
                          fontWeight: 'bold',
                          color: '#fff'
                        }}>
                          {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{u.name || 'User'}</span>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{u.role || 'Member'}</span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleModalFollowToggle(targetId)}
                          disabled={followLoading}
                          style={{
                            background: isFollowing ? 'var(--input-bg)' : '#0095f6',
                            color: isFollowing ? 'var(--text-primary)' : '#fff',
                            border: isFollowing ? '1px solid var(--border-medium)' : 'none',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            padding: '4px 12px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default UserProfileView;
