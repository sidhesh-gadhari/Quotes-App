import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiUser, FiArrowLeft, FiHeart, FiBookmark, FiCopy, FiMessageSquare, FiImage, FiVideo, FiClock } from 'react-icons/fi';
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
  const { user: currentUser, updateSavedQuotes, updateUserFields } = useAuth();
  const { quotes, toggleLikeQuote, toggleSaveQuote } = useQuotes();

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [savingQuoteId, setSavingQuoteId] = useState(null);

  // Real follow checks using database arrays
  const isFollowing = useMemo(() => {
    return currentUser?.following?.includes(id) || false;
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



  // Saved quotes local mappings
  const savedQuotesMap = useMemo(() => {
    const map = {};
    currentUser?.savedQuotes?.forEach((sq) => {
      map[sq.quoteId] = sq.category;
    });
    return map;
  }, [currentUser?.savedQuotes]);

  const handleFollowToggle = async () => {
    try {
      const response = await api.put(`/auth/users/${id}/follow`);
      const followData = response.data?.data;
      if (followData) {
        setProfileUser(followData.targetUser);
        updateUserFields(followData.currentUser);
      }
    } catch (err) {
      console.error('Failed to toggle follow status:', err);
    }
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
        <button className="back-feed-btn" onClick={() => navigate('/quotes/search')}>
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
            <div className="profile-avatar-circle-placeholder">
              <span>{userInitial}</span>
            </div>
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
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button 
                    type="button" 
                    className="btn-profile-message"
                    onClick={() => navigate(`/quotes/messages?chat=${profileUser._id}`)}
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
              <div className="stat-post-item">
                <span className="stat-count-num">{profileUser.followers?.length || 0}</span>
                <span className="stat-label-text">followers</span>
              </div>
              <div className="stat-post-item">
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

      {/* Grid quotes feed */}
      {userQuotes.length === 0 ? (
        <div className="profile-empty-feed">
          <FiUser style={{ fontSize: '3rem', opacity: 0.15, marginBottom: '1rem' }} />
          <h3>No Posts Yet</h3>
          <p>This user has not published any quotes in QuoteVerse yet.</p>
        </div>
      ) : (
        <div className="feed-grid-layout">
          {userQuotes.map((quote) => {
            const isImage = quote.type === 'Image';
            const isVideo = quote.type === 'Video';
            const hasMedia = quote.mediaAsset?.url;
            const quoteId = quote.id || quote._id;

            const isLiked = quote.likes?.includes(currentUser?._id);
            const saveCategory = savedQuotesMap[quoteId];
            const isSaved = !!saveCategory;

            return (
              <GlassCard key={quoteId} className="feed-quote-card">
                <div className="feed-card-header">
                  <span className="feed-category-tag">{quote.category}</span>
                  <span className="feed-type-icon">
                    {isImage ? <FiImage /> : isVideo ? <FiVideo /> : <FiMessageSquare />}
                  </span>
                </div>

                <div className="feed-card-body">
                  {isVideo && hasMedia ? (
                    <div className="media-preview-container">
                      <video src={quote.mediaAsset.url} controls muted loop className="media-preview-element" />
                    </div>
                  ) : isImage && hasMedia ? (
                    <div className="media-preview-container">
                      <img src={quote.mediaAsset.url} alt="Quote media" className="media-preview-element" />
                    </div>
                  ) : null}

                  <p className={`feed-quote-text ${hasMedia ? 'with-media' : ''}`}>
                    "{quote.title}"
                  </p>
                  <span className="feed-quote-author">— {quote.author || 'Unknown'}</span>
                  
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
    </div>
  );
};

export default UserProfileView;
