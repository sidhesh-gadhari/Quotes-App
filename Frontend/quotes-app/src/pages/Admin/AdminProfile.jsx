import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useQuotes } from '../../context/QuotesContext';
import GlassCard from '../../components/Admin/GlassCard';
import PageHeader from '../../components/Admin/PageHeader';
import { FiUser, FiHeart, FiBookmark, FiMessageSquare, FiImage, FiVideo, FiX, FiCheck, FiUsers } from 'react-icons/fi';
import api from '../../api/axios';
import '../../styles/user/userProfileView.css';
import '../../styles/admin/pages.css';

const AdminProfile = () => {
  const navigate = useNavigate();
  const { user: currentUser, updateUserFields } = useAuth();
  const { quotes, toggleLikeQuote } = useQuotes();

  const [activeModal, setActiveModal] = useState(null); // 'followers', 'following', or null
  const [activeTab, setActiveTab] = useState('media'); // 'media' | 'text'
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [followLoading, setFollowLoading] = useState(false);

  // Quotes published by this admin
  const myQuotes = useMemo(() => {
    if (!currentUser || !quotes) return [];
    return quotes.filter(q => q.createdBy === currentUser._id || q.createdBy?._id === currentUser._id);
  }, [quotes, currentUser]);

  const filteredMyQuotes = useMemo(() => {
    return myQuotes.filter(q => {
      if (activeTab === 'media') {
        return q.type === 'Image' || q.type === 'Video';
      } else {
        return q.type === 'Text';
      }
    });
  }, [myQuotes, activeTab]);

  const activeQuote = useMemo(() => {
    if (!selectedQuote) return null;
    const qId = selectedQuote.id || selectedQuote._id;
    return quotes.find(q => (q.id || q._id) === qId) || selectedQuote;
  }, [selectedQuote, quotes]);

  const handleFollowToggle = async (targetId) => {
    if (followLoading) return;
    try {
      setFollowLoading(true);
      const response = await api.put(`/auth/users/${targetId}/follow`);
      const followData = response.data?.data;
      if (followData) {
        // Sync global currentUser state
        updateUserFields(followData.currentUser);
      }
    } catch (err) {
      console.error('Failed to toggle follow status:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleLike = async (quoteId) => {
    try {
      await toggleLikeQuote(quoteId);
    } catch (err) {
      console.error('Failed to like quote:', err);
    }
  };

  // Helper to check if logged-in admin is following someone
  const isFollowingUser = (targetId) => {
    return currentUser?.following?.some(f => (f._id || f) === targetId);
  };

  const userInitial = currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A';

  return (
    <div className="admin-profile-view" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 0.5rem' }}>
      <PageHeader 
        title="Creator Channel"
        subtitle="Manage your public profile, followers, and quote publications."
      />

      {/* Instagram-style Header Card */}
      <GlassCard className="profile-view-header-card" style={{ marginBottom: '2rem' }}>
        <div className="profile-header-main">
          {/* Avatar Area */}
          <div className="profile-avatar-circle-wrapper">
            {currentUser?.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="profile-avatar-circle-image" />
            ) : (
              <div className="profile-avatar-circle-placeholder">
                <span>{userInitial}</span>
              </div>
            )}
          </div>

          {/* Details Area */}
          <div className="profile-header-details">
            <div className="profile-username-row">
              <h2 className="profile-name-title">{currentUser?.name}</h2>
              <span className="profile-role-tag admin">
                {currentUser?.role || 'Admin'}
              </span>
              <button 
                type="button" 
                className="btn-profile-message"
                style={{ padding: '0.35rem 1rem', fontSize: '0.75rem' }}
                onClick={() => navigate('/admin/settings')}
              >
                Edit Account Settings
              </button>
            </div>

            {/* Statistics Row */}
            <div className="profile-statistics-row">
              <div className="stat-post-item">
                <span className="stat-count-num">{myQuotes.length}</span>
                <span className="stat-label-text">{myQuotes.length === 1 ? 'post' : 'posts'}</span>
              </div>
              <div 
                className="stat-post-item" 
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveModal('followers')}
              >
                <span className="stat-count-num">{currentUser?.followers?.length || 0}</span>
                <span className="stat-label-text">followers</span>
              </div>
              <div 
                className="stat-post-item" 
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveModal('following')}
              >
                <span className="stat-count-num">{currentUser?.following?.length || 0}</span>
                <span className="stat-label-text">following</span>
              </div>
            </div>

            <div className="profile-bio-info">
              <span className="profile-email-sub">{currentUser?.email}</span>
              <p className="profile-bio-text">Quotes writer and editor administrator of QuoteVerse CMS.</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Publication Grid Title */}
      <div className="profile-feed-header-line">
        <h3>My Publications Grid</h3>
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

      {/* Instagram-style Posts Grid */}
      {filteredMyQuotes.length === 0 ? (
        <div className="profile-empty-feed" style={{ marginTop: '1rem' }}>
          <FiUser style={{ fontSize: '3rem', opacity: 0.15, marginBottom: '1rem' }} />
          <h3>No Publications Yet</h3>
          <p>You haven't added any {activeTab === 'media' ? 'photos or videos' : 'text quotes'} in this section.</p>
          <button 
            type="button" 
            className="db-primary-btn" 
            style={{ marginTop: '1rem', width: 'auto' }}
            onClick={() => navigate('/admin/add-quote')}
          >
            Create Your First Post
          </button>
        </div>
      ) : (
        <div className="profile-publications-grid" style={{ marginTop: '1.5rem' }}>
          {filteredMyQuotes.map((quote) => {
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

              <GlassCard className="feed-quote-card" style={{ width: '100%', margin: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div className="feed-card-header" style={{ padding: '12px 16px 8px 16px' }}>
                  <span className="feed-category-tag">{activeQuote.category}</span>
                  <span className={`profile-role-tag ${activeQuote.status === 'Published' ? 'member' : 'admin'}`} style={{ fontSize: '0.6rem' }}>
                    {activeQuote.status}
                  </span>
                </div>

                <div className="feed-card-body" style={{ flexGrow: 1, padding: '0 16px 12px 16px' }}>
                  {isVideo && hasMedia ? (
                    <div className="media-preview-container">
                      <video src={activeQuote.mediaAsset.url} controls muted loop className="media-preview-element" />
                    </div>
                  ) : isImage && hasMedia ? (
                    <div className="media-preview-container">
                      <img src={activeQuote.mediaAsset.url} alt="Quote media" className="media-preview-element" />
                    </div>
                  ) : null}

                  <p className={`feed-quote-text ${hasMedia ? 'with-media' : ''}`} style={{ fontSize: '0.875rem' }}>
                    "{activeQuote.title}"
                  </p>
                  <span className="feed-quote-author" style={{ fontSize: '0.75rem' }}>— {activeQuote.author || 'Unknown'}</span>
                </div>

                <div className="feed-card-footer" style={{ padding: '8px 16px 12px 16px', display: 'flex', gap: '8px' }}>
                  <button 
                    type="button" 
                    className={`feed-action-btn like ${isLiked ? 'liked' : ''}`}
                    onClick={() => handleLike(quoteId)}
                    style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                  >
                    <FiHeart className={isLiked ? 'heart-filled' : ''} />
                    <span>{activeQuote.likes?.length || 0}</span>
                  </button>
                  <button 
                    type="button" 
                    className="feed-action-btn copy"
                    onClick={() => {
                      setSelectedQuote(null);
                      navigate(`/admin/edit-quote/${quoteId}`);
                    }}
                    style={{ fontSize: '0.8rem', padding: '6px 12px', flexGrow: 1, justifyContent: 'center' }}
                  >
                    Edit Publication
                  </button>
                </div>
              </GlassCard>
            </div>
          </div>
        );
      })()}      {/* Followers/Following Modal Overlay */}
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
              {((activeModal === 'followers' ? currentUser?.followers : currentUser?.following) || []).length === 0 ? (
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
                (activeModal === 'followers' ? currentUser?.followers : currentUser?.following).map((u) => {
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
                          navigate(`/admin/user/${targetId}`);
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

export default AdminProfile;
