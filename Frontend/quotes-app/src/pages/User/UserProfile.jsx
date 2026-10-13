import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useQuotes } from '../../context/QuotesContext';
import { useTheme } from '../../context/ThemeContext';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';
import { FiUser, FiMail, FiLock, FiHeart, FiBookmark, FiEdit, FiCheckCircle, FiLogOut, FiSliders, FiTrash2, FiDownload, FiSend, FiCopy, FiCompass, FiX, FiVideo, FiCamera, FiUsers } from 'react-icons/fi';
import GlassCard from '../../components/Admin/GlassCard';
import ReelsViewer from '../../components/Shared/ReelsViewer';
import '../../styles/user/userProfile.css';

const UserProfile = () => {
  const navigate = useNavigate();
  const { user, restoreSession, logout, updateSavedQuotes, updateUserFields } = useAuth();
  const { quotes, toggleSaveQuote, toggleLikeQuote } = useQuotes();
  const { theme, setTheme } = useTheme();

  // Profile fields state
  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '/Mikey.jpg');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileUpdating, setProfileUpdating] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const avatarInputRef = useRef(null);

  // Synchronize state with context user once session is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAvatarUrl(user.avatarUrl || '/Mikey.jpg');
    }
  }, [user]);

  const handleAvatarUpload = async (e) => {
    if (isUploadingAvatar) return;
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingAvatar(true);
      setProfileError('');
      setProfileSuccess('');

      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/quotes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const uploadedUrl = response.data?.data?.url;
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl);
      }
    } catch (err) {
      console.error('Failed to upload custom avatar:', err);
      setProfileError(err.response?.data?.message || 'Failed to upload custom profile picture.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  // App preferences state
  const [prefFormat, setPrefFormat] = useState(localStorage.getItem('user_pref_format') || 'Photo/Video');
  const [prefSort, setPrefSort] = useState(localStorage.getItem('user_pref_sort') || 'newest');

  // Saved collection states
  const [collectionTab, setCollectionTab] = useState('media'); // 'media' or 'text'
  const [copiedId, setCopiedId] = useState(null);

  // Avatars selection pool
  const avatarsPool = [
    '/Mikey.jpg',
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80'
  ];

  // Map user saved quotes metadata list to actual quote object details from global context
  const savedQuotesWithDetails = useMemo(() => {
    if (!user?.savedQuotes || !quotes) return [];
    return [...user.savedQuotes].reverse().map(sq => {
      const qId = sq.quoteId?.toString();
      const quoteDetails = quotes.find(q => (q.id || q._id)?.toString() === qId);
      if (!quoteDetails) return null;
      return {
        ...quoteDetails,
        savedCategory: sq.category // 'Text', 'Image', or 'Video'
      };
    }).filter(Boolean);
  }, [user?.savedQuotes, quotes]);

  const savedPhotoVideo = useMemo(() => {
    return savedQuotesWithDetails.filter(q => q.savedCategory === 'Image' || q.savedCategory === 'Video' || q.type === 'Image' || q.type === 'Video');
  }, [savedQuotesWithDetails]);

  const savedText = useMemo(() => {
    return savedQuotesWithDetails.filter(q => q.savedCategory === 'Text' || q.type === 'Text');
  }, [savedQuotesWithDetails]);

  // Calculate statistics
  const likedCount = useMemo(() => {
    return quotes.filter(q => q.likes?.includes(user?._id)).length;
  }, [quotes, user?._id]);

  const savedTextCount = savedText.length;
  const savedImageCount = useMemo(() => {
    return savedQuotesWithDetails.filter(q => q.savedCategory === 'Image' || q.type === 'Image').length;
  }, [savedQuotesWithDetails]);

  const savedVideoCount = useMemo(() => {
    return savedQuotesWithDetails.filter(q => q.savedCategory === 'Video' || q.type === 'Video').length;
  }, [savedQuotesWithDetails]);

  const handleUnsave = async (quoteId) => {
    try {
      const updatedUser = await toggleSaveQuote(quoteId);
      if (updatedUser) {
        updateSavedQuotes(updatedUser.savedQuotes);
      }
    } catch (error) {
      console.error('Failed to unsave quote:', error);
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = async (quote) => {
    try {
      if (!quote.mediaAsset?.url) return;
      const quoteId = quote._id || quote.id;
      await api.post(`/quotes/${quoteId}/download`);

      const response = await fetch(quote.mediaAsset.url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = quote.mediaAsset.filename || 'quote_media';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  const handleShare = async (quote) => {
    try {
      const quoteId = quote._id || quote.id;
      const shareUrl = `${window.location.origin}/share/quote/${quoteId}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Share link copied to clipboard!');
      await api.post(`/quotes/${quoteId}/share`);
    } catch (err) {
      console.error('Failed to share:', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (profileUpdating) return;
    if (!name.trim()) return setProfileError('Display name is required.');

    try {
      setProfileUpdating(true);
      setProfileError('');
      setProfileSuccess('');

      const response = await api.put('/auth/profile', { name, avatarUrl });
      if (response.data?.success) {
        setProfileSuccess('Profile details updated successfully.');
        await restoreSession(); // Update Auth Context state
      }
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile details.');
    } finally {
      setProfileUpdating(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordUpdating) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      return setPasswordError('All password fields are required.');
    }
    if (newPassword !== confirmPassword) {
      return setPasswordError('New passwords do not match.');
    }
    if (newPassword.length < 8) {
      return setPasswordError('New password must be at least 8 characters long.');
    }

    try {
      setPasswordUpdating(true);
      setPasswordError('');
      setPasswordSuccess('');

      const response = await api.post('/auth/update-password', {
        currentPassword,
        newPassword
      });

      if (response.data?.success) {
        setPasswordSuccess('Password changed successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setPasswordError(err.message || 'Incorrect current password or change failed.');
    } finally {
      setPasswordUpdating(false);
    }
  };

  const [activeModal, setActiveModal] = useState(null); // 'followers', 'following', or null

  const handleModalFollowToggle = async (targetId) => {
    if (followLoading) return;
    try {
      setFollowLoading(true);
      const response = await api.put(`/auth/users/${targetId}/follow`);
      const followData = response.data?.data;
      if (followData) {
        updateUserFields(followData.currentUser);
      }
    } catch (err) {
      console.error('Failed to toggle follow status from modal:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const isFollowingUser = (targetId) => {
    return user?.following?.some(f => (f._id || f) === targetId);
  };

  return (
    <div className="profile-section-container">
      {/* Stats Counter Cards Grid */}
      <section className="stats-cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        <GlassCard className="profile-stat-card">
          <div className="stat-icon-wrapper like-color">
            <FiHeart />
          </div>
          <div className="stat-content">
            <span className="stat-number">{likedCount}</span>
            <span className="stat-label">Liked Quotes</span>
          </div>
        </GlassCard>

        <GlassCard className="profile-stat-card">
          <div className="stat-icon-wrapper save-text-color">
            <FiBookmark />
          </div>
          <div className="stat-content">
            <span className="stat-number">{savedTextCount}</span>
            <span className="stat-label">Saved Text</span>
          </div>
        </GlassCard>

        <GlassCard className="profile-stat-card">
          <div className="stat-icon-wrapper save-img-color">
            <FiBookmark />
          </div>
          <div className="stat-content">
            <span className="stat-number">{savedImageCount}</span>
            <span className="stat-label">Saved Images</span>
          </div>
        </GlassCard>

        <GlassCard className="profile-stat-card">
          <div className="stat-icon-wrapper save-video-color">
            <FiBookmark />
          </div>
          <div className="stat-content">
            <span className="stat-number">{savedVideoCount}</span>
            <span className="stat-label">Saved Videos</span>
          </div>
        </GlassCard>

        <GlassCard
          className="profile-stat-card clickable"
          onClick={() => setActiveModal('followers')}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
            <FiUsers />
          </div>
          <div className="stat-content">
            <span className="stat-number">{user?.followers?.length || 0}</span>
            <span className="stat-label">Followers</span>
          </div>
        </GlassCard>

        <GlassCard
          className="profile-stat-card clickable"
          onClick={() => setActiveModal('following')}
          style={{ cursor: 'pointer' }}
        >
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
            <FiUsers />
          </div>
          <div className="stat-content">
            <span className="stat-number">{user?.following?.length || 0}</span>
            <span className="stat-label">Following</span>
          </div>
        </GlassCard>
      </section>

      <div className="profile-forms-layout">
        {/* Form 1: Profile Settings */}
        <GlassCard className="profile-form-card">
          <div className="form-title-row">
            <FiUser className="form-title-icon" />
            <h2>Profile Details</h2>
          </div>

          <form onSubmit={handleUpdateProfile} className="profile-input-form">
            {profileSuccess && <div className="feedback-alert success">{profileSuccess}</div>}
            {profileError && <div className="feedback-alert error">{profileError}</div>}

            {/* Display Active Avatar */}
            <div className="avatar-selection-panel">
              <span className="input-field-label">Avatar Icon</span>
              <div
                className="active-avatar-wrap"
                onClick={() => {
                  if (!isUploadingAvatar && !profileUpdating) {
                    avatarInputRef.current?.click();
                  }
                }}
                title="Upload custom avatar image"
                style={(isUploadingAvatar || profileUpdating) ? { pointerEvents: 'none', opacity: 0.6 } : {}}
              >
                <img src={avatarUrl} alt="Active profile avatar" className="profile-active-avatar" />
                <div className="avatar-hover-overlay">
                  <FiCamera style={{ color: '#fff', fontSize: '1.25rem' }} />
                </div>
              </div>

              <input
                type="file"
                ref={avatarInputRef}
                onChange={handleAvatarUpload}
                accept="image/*"
                style={{ display: 'none' }}
              />

              <div style={{ textAlign: 'center', marginTop: '-0.25rem' }}>
                <button
                  type="button"
                  className="btn-upload-avatar-txt"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar || profileUpdating}
                >
                  {isUploadingAvatar ? 'Uploading image...' : 'Upload Custom Picture'}
                </button>
              </div>

              <div className="avatars-picker-grid" style={(profileUpdating || isUploadingAvatar) ? { pointerEvents: 'none' } : {}}>
                {avatarsPool.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Avatar option ${idx + 1}`}
                    className={`avatar-option-item ${avatarUrl === url ? 'selected' : ''}`}
                    onClick={() => {
                      if (!profileUpdating && !isUploadingAvatar) {
                        setAvatarUrl(url);
                      }
                    }}
                    style={(profileUpdating || isUploadingAvatar) ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                  />
                ))}
              </div>
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-name">Display Name</label>
              <div className="input-icon-shell">
                <FiEdit className="input-box-icon" />
                <input
                  type="text"
                  id="profile-name"
                  value={name}
                  disabled={profileUpdating || isUploadingAvatar}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter display name..."
                  className="profile-text-input"
                />
              </div>
            </div>

            <div className="profile-form-group">
              <label>Email Address</label>
              <div className="input-icon-shell disabled">
                <FiMail className="input-box-icon" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="profile-text-input"
                />
              </div>
              <span className="input-caption">Email address is bound to your credentials and cannot be edited.</span>
            </div>

            <button
              type="submit"
              className="btn-submit-profile"
              disabled={profileUpdating || isUploadingAvatar}
            >
              <span>{profileUpdating ? 'Updating details...' : isUploadingAvatar ? 'Waiting for upload...' : 'Save Settings'}</span>
            </button>
          </form>
        </GlassCard>

        {/* Form 2: Change Password (only local credentials support) */}
        {user?.authProvider === 'local' && (
          <GlassCard className="profile-form-card">
            <div className="form-title-row">
              <FiLock className="form-title-icon" />
              <h2>Change Password</h2>
            </div>

            <form onSubmit={handleUpdatePassword} className="profile-input-form">
              {passwordSuccess && <div className="feedback-alert success">{passwordSuccess}</div>}
              {passwordError && <div className="feedback-alert error">{passwordError}</div>}

              <div className="profile-form-group">
                <label htmlFor="current-pass">Current Password</label>
                <div className="input-icon-shell">
                  <FiLock className="input-box-icon" />
                  <input
                    type="password"
                    id="current-pass"
                    value={currentPassword}
                    disabled={passwordUpdating}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password..."
                    className="profile-text-input"
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label htmlFor="new-pass">New Password</label>
                <div className="input-icon-shell">
                  <FiLock className="input-box-icon" />
                  <input
                    type="password"
                    id="new-pass"
                    value={newPassword}
                    disabled={passwordUpdating}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters..."
                    className="profile-text-input"
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label htmlFor="confirm-pass">Confirm New Password</label>
                <div className="input-icon-shell">
                  <FiLock className="input-box-icon" />
                  <input
                    type="password"
                    id="confirm-pass"
                    value={confirmPassword}
                    disabled={passwordUpdating}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Retype new password..."
                    className="profile-text-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-submit-profile"
                disabled={passwordUpdating}
              >
                <span>{passwordUpdating ? 'Updating password...' : 'Update Password'}</span>
              </button>
            </form>
          </GlassCard>
        )}

        {/* Form 3: App Preferences (Format & Sort) */}
        <GlassCard className="profile-form-card">
          <div className="form-title-row">
            <FiSliders className="form-title-icon" />
            <h2>App Preferences</h2>
          </div>

          <div className="profile-input-form" style={{ gap: '1.25rem' }}>
            <div className="profile-form-group">
              <label htmlFor="pref-format">Format Display Preference</label>
              <select
                id="pref-format"
                value={prefFormat}
                onChange={(e) => {
                  setPrefFormat(e.target.value);
                  localStorage.setItem('user_pref_format', e.target.value);
                }}
                className="profile-text-input"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--border-medium)', cursor: 'pointer', outline: 'none', width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="Photo/Video">Photo/Video (Full-screen Reels)</option>
                <option value="Text">Text (Standard Feed Grid)</option>
              </select>
              <span className="input-caption" style={{ marginTop: '0.4rem', display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                "Photo/Video" will default to full-screen Reels display mode, while "Text" will default to Feed View.
              </span>
            </div>

            <div className="profile-form-group">
              <label htmlFor="pref-sort">Default Sorting</label>
              <select
                id="pref-sort"
                value={prefSort}
                onChange={(e) => {
                  setPrefSort(e.target.value);
                  localStorage.setItem('user_pref_sort', e.target.value);
                }}
                className="profile-text-input"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--border-medium)', cursor: 'pointer', outline: 'none', width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="a-z">A - Z</option>
                <option value="z-a">Z - A</option>
              </select>
            </div>

            <div className="profile-form-group">
              <label htmlFor="pref-theme">Theme Mode</label>
              <select
                id="pref-theme"
                value={theme}
                onChange={(e) => {
                  setTheme(e.target.value);
                }}
                className="profile-text-input"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--border-medium)', cursor: 'pointer', outline: 'none', width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
              </select>
            </div>

            <div className="profile-form-group" style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-medium)' }}>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.75rem 1rem',
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <FiLogOut />
                <span>Log Out of Account</span>
              </button>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Saved Collection Section */}
      <section className="saved-collections-section">
        <GlassCard className="collections-header-card">
          <div className="form-title-row">
            <FiBookmark className="form-title-icon" />
            <h2>Saved Collections</h2>
          </div>

          <div className="collections-tab-row">
            <button
              type="button"
              className={`collections-tab-btn ${collectionTab === 'media' ? 'active' : ''}`}
              onClick={() => setCollectionTab('media')}
            >
              Photos & Videos ({savedPhotoVideo.length})
            </button>
            <button
              type="button"
              className={`collections-tab-btn ${collectionTab === 'text' ? 'active' : ''}`}
              onClick={() => setCollectionTab('text')}
            >
              Text Quotes ({savedText.length})
            </button>
          </div>

          {collectionTab === 'media' ? (
            savedPhotoVideo.length === 0 ? (
              <div className="saved-collections-empty">
                <FiCompass className="saved-collections-empty-icon" />
                <p>No saved photos or videos yet.</p>
              </div>
            ) : (
              <div className="saved-media-grid">
                {savedPhotoVideo.map(quote => {
                  const qId = quote._id || quote.id;
                  const isVideo = quote.type === 'Video';
                  return (
                    <div key={qId} className="saved-media-card" onClick={() => {
                      localStorage.setItem('user_pref_format', 'Photo/Video');
                      navigate('/quotes', { state: { activeTab: 'saved', initialQuoteId: qId } });
                    }}>
                      {isVideo ? (
                        <video src={quote.mediaAsset?.url} className="saved-media-thumbnail" muted />
                      ) : (
                        <img src={quote.mediaAsset?.url} alt="Saved media" className="saved-media-thumbnail" />
                      )}

                      {isVideo && (
                        <div className="saved-media-type-indicator">
                          <FiVideo />
                        </div>
                      )}

                      <div className="saved-card-overlay">
                        <span className={`saved-card-badge ${isVideo ? 'video-badge' : ''}`}>
                          {isVideo ? 'Video' : 'Photo'}
                        </span>

                        <div className="saved-card-bottom" style={{ justifyContent: 'center', textAlign: 'center' }}>
                          <p className="saved-card-title">{quote.title}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            savedText.length === 0 ? (
              <div className="saved-collections-empty">
                <FiCompass className="saved-collections-empty-icon" />
                <p>No saved text quotes yet.</p>
              </div>
            ) : (
              <div className="saved-text-grid">
                {savedText.map(quote => {
                  const qId = quote._id || quote.id;
                  return (
                    <GlassCard
                      key={qId}
                      className="saved-text-card"
                      onClick={() => {
                        localStorage.setItem('user_pref_format', 'Text');
                        navigate('/quotes', { state: { activeTab: 'saved', initialQuoteId: qId } });
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <p className="saved-text-content">"{quote.title}"</p>
                      <div className="saved-text-meta">
                        <span className="saved-text-author">— {quote.author || 'Unknown'}</span>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            )
          )}
        </GlassCard>
      </section>

      {/* Log Out Block */}
      <GlassCard className="profile-form-card logout-card" style={{ marginTop: '2.5rem', maxWidth: '440px', margin: '2.5rem auto 0 auto', width: '100%' }}>
        <div className="form-title-row" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <FiLogOut className="form-title-icon" style={{ color: '#ef4444' }} />
          <h2 style={{ color: '#ef4444' }}>Account Session</h2>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: '1.45' }}>
          Ready to leave? Click the button below to securely end your session and log out of Soulful Scroll.
        </p>
        <button type="button" className="btn-logout-profile" onClick={logout}>
          <FiLogOut style={{ marginRight: '0.5rem' }} />
          <span>Logout from Soulful Scroll</span>
        </button>
      </GlassCard>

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
              {((activeModal === 'followers' ? user?.followers : user?.following) || []).length === 0 ? (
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
                (activeModal === 'followers' ? user?.followers : user?.following).map((u) => {
                  const targetId = u._id || u;
                  const isFollowing = isFollowingUser(targetId);
                  const isSelf = targetId === user?._id;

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
                          // Route correctly based on role/layout path context
                          navigate(user.role !== 'Viewer' ? `/admin/user/${targetId}` : `/quotes/user/${targetId}`);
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

export default UserProfile;
