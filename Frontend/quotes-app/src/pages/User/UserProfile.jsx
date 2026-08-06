import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useQuotes } from '../../context/QuotesContext';
import api from '../../api/axios';
import { FiUser, FiMail, FiLock, FiHeart, FiBookmark, FiEdit, FiCheckCircle, FiLogOut, FiSliders, FiTrash2, FiDownload, FiSend, FiCopy, FiCompass, FiX, FiVideo, FiCamera } from 'react-icons/fi';
import GlassCard from '../../components/Admin/GlassCard';
import ReelsViewer from '../../components/Shared/ReelsViewer';
import '../../styles/user/userProfile.css';

const UserProfile = () => {
  const navigate = useNavigate();
  const { user, restoreSession, logout, updateSavedQuotes } = useAuth();
  const { quotes, toggleSaveQuote, toggleLikeQuote } = useQuotes();

  // Profile fields state
  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '/Mikey.jpg');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileUpdating, setProfileUpdating] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  // Synchronize state with context user once session is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAvatarUrl(user.avatarUrl || '/Mikey.jpg');
    }
  }, [user]);

  const handleAvatarUpload = async (e) => {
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

  // Calculate statistics
  const likedCount = quotes.filter(q => q.likes?.includes(user?._id)).length;
  const savedTextCount = user?.savedQuotes?.filter(sq => sq.category === 'Text').length || 0;
  const savedImageCount = user?.savedQuotes?.filter(sq => sq.category === 'Image').length || 0;
  const savedVideoCount = user?.savedQuotes?.filter(sq => sq.category === 'Video').length || 0;

  // Map user saved quotes metadata list to actual quote object details from global context
  const savedQuotesWithDetails = useMemo(() => {
    if (!user?.savedQuotes || !quotes) return [];
    return user.savedQuotes.map(sq => {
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
      alert('Share link copied to clipboard!');
      await api.post(`/quotes/${quoteId}/share`);
    } catch (err) {
      console.error('Failed to share:', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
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

  return (
    <div className="profile-section-container">
      {/* Stats Counter Cards Grid */}
      <section className="stats-cards-grid">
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
              <div className="active-avatar-wrap" onClick={() => avatarInputRef.current?.click()} title="Upload custom avatar image">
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
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar ? 'Uploading image...' : 'Upload Custom Picture'}
                </button>
              </div>

              <div className="avatars-picker-grid">
                {avatarsPool.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Avatar option ${idx + 1}`}
                    className={`avatar-option-item ${avatarUrl === url ? 'selected' : ''}`}
                    onClick={() => setAvatarUrl(url)}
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
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter name..."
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
              disabled={profileUpdating}
            >
              <span>{profileUpdating ? 'Updating details...' : 'Save Settings'}</span>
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
                        
                        <div className="saved-card-bottom">
                          <p className="saved-card-title">{quote.title}</p>
                          <div className="saved-card-actions">
                            <button 
                              type="button" 
                              className="saved-action-icon-btn"
                              onClick={(e) => { e.stopPropagation(); handleDownload(quote); }}
                              title="Download media"
                            >
                              <FiDownload />
                            </button>
                            <button 
                              type="button" 
                              className="saved-action-icon-btn"
                              onClick={(e) => { e.stopPropagation(); handleShare(quote); }}
                              title="Copy Share Link"
                            >
                              <FiSend />
                            </button>
                            <button 
                              type="button" 
                              className="saved-action-icon-btn delete-btn"
                              onClick={(e) => { e.stopPropagation(); handleUnsave(qId); }}
                              title="Unsave Quote"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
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
                        <div className="saved-card-actions">
                          <button 
                            type="button" 
                            className="saved-action-icon-btn"
                            onClick={(e) => { e.stopPropagation(); handleCopyText(quote.title, qId); }}
                            title="Copy text"
                          >
                            {copiedId === qId ? <FiCheckCircle style={{ color: '#34d399' }} /> : <FiCopy />}
                          </button>
                          <button 
                            type="button" 
                            className="saved-action-icon-btn"
                            onClick={(e) => { e.stopPropagation(); handleShare(quote); }}
                            title="Copy Share Link"
                          >
                            <FiSend />
                          </button>
                          <button 
                            type="button" 
                            className="saved-action-icon-btn delete-btn"
                            onClick={(e) => { e.stopPropagation(); handleUnsave(qId); }}
                            title="Unsave Quote"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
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
          Ready to leave? Click the button below to securely end your session and log out of QuoteVerse.
        </p>
        <button type="button" className="btn-logout-profile" onClick={logout}>
          <FiLogOut style={{ marginRight: '0.5rem' }} />
          <span>Logout from QuoteVerse</span>
        </button>
      </GlassCard>


    </div>
  );
};

export default UserProfile;
