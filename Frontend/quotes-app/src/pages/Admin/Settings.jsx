import { useState, useEffect, useRef } from 'react';
import PageHeader from '../../components/Admin/PageHeader';
import GlassCard from '../../components/Admin/GlassCard';
import SectionTitle from '../../components/Admin/SectionTitle';
import {
  FiUser, FiSliders, FiMonitor, FiCamera, FiGlobe,
  FiLock, FiEye, FiEyeOff, FiTrendingUp, FiUploadCloud,
  FiAlertTriangle, FiTrash2
} from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';
import '../../styles/admin/settings.css';

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const { user, restoreSession } = useAuth();

  const avatarInputRef = useRef(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingAvatar(true);
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/quotes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const uploadedUrl = response.data?.data?.url;
      if (uploadedUrl) {
        const profileRes = await api.put('/auth/profile', { avatarUrl: uploadedUrl });
        if (profileRes.data?.success) {
          await restoreSession();
          toast.success('Profile picture updated successfully!');
        }
      }
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      toast.error('Failed to upload avatar image.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!adminName.trim()) {
      toast.error('Profile name cannot be empty.');
      return;
    }
    try {
      setIsUpdatingProfile(true);
      const response = await api.put('/auth/profile', {
        name: adminName,
        role: adminRole
      });
      if (response.data?.success) {
        await restoreSession();
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // --- EXISTING COMPONENT STATES ---
  const [adminName, setAdminName] = useState('Sarah Connor');
  const [adminEmail, setAdminEmail] = useState('sarah.connor@quoteverse.io');
  const [adminRole, setAdminRole] = useState('Senior Editor');
  const [siteName, setSiteName] = useState('QuoteVerse');
  const [siteDesc, setSiteDesc] = useState('Discover quotes that inspire your day.');
  const [defaultStatus, setDefaultStatus] = useState('Draft');
  const [defaultVisibility, setDefaultVisibility] = useState('Public');
  const [defaultCategory, setDefaultCategory] = useState('Life');
  const [isFeaturedDefault, setIsFeaturedDefault] = useState(false);

  // Security
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long.');
      return;
    }

    try {
      setIsUpdatingPass(true);
      const response = await api.post('/auth/update-password', {
        currentPassword,
        newPassword
      });
      toast.success(response.data?.message || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password.');
    } finally {
      setIsUpdatingPass(false);
    }
  };

  // Dashboard Preferences
  const [cardsPerPage, setCardsPerPage] = useState('12');
  const [defaultView, setDefaultView] = useState('grid');
  const [showStats, setShowStats] = useState(true);
  const [showActivity, setShowActivity] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  // Upload Preferences
  const [maxImageSize, setMaxImageSize] = useState('15MB');
  const [maxVideoSize, setMaxVideoSize] = useState('40MB');
  const [allowedFormats, setAllowedFormats] = useState('JPEG, PNG, MP4');
  const [saveMessage, setSaveMessage] = useState('Unsaved parameters detected');

  useEffect(() => {
    if (user) {
      setAdminName(user.name || '');
      setAdminEmail(user.email || '');
      setAdminRole(user.role || 'Senior Editor');
    }
  }, [user]);

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await api.get('/settings');
        const settings = response.data?.data;
        if (settings) {
          if (settings.cmsConfiguration) {
            setSiteName(settings.cmsConfiguration.siteName || 'QuoteVerse');
            setSiteDesc(settings.cmsConfiguration.siteDescription || 'Discover quotes that inspire your day.');
          }
          if (settings.quoteDefaults) {
            setDefaultStatus(settings.quoteDefaults.defaultStatus || 'Draft');
            setDefaultVisibility(settings.quoteDefaults.defaultVisibility || 'Public');
            setDefaultCategory(settings.quoteDefaults.defaultCategory || 'Life');
            setIsFeaturedDefault(Boolean(settings.quoteDefaults.isFeaturedDefault));
          }
          if (settings.dashboardPreferences) {
            setCardsPerPage(String(settings.dashboardPreferences.cardsPerPage || '12'));
            setDefaultView(settings.dashboardPreferences.defaultLayoutView || 'grid');
            setShowStats(settings.dashboardPreferences.showStatistics !== false);
            setShowActivity(settings.dashboardPreferences.showRecentActivity !== false);
            setCompactMode(Boolean(settings.dashboardPreferences.compactMode));
          }
          if (settings.uploadPreferences) {
            setMaxImageSize(`${settings.uploadPreferences.maxImageSizeInMB || 15}MB`);
            setMaxVideoSize(`${settings.uploadPreferences.maxVideoSizeInMB || 40}MB`);
            setAllowedFormats((settings.uploadPreferences.allowedAssetFormats || ['JPEG', 'PNG', 'MP4']).join(', '));
          }
          setSaveMessage('Settings synchronized');
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
    loadSettings();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('compact-mode', compactMode);
  }, [compactMode]);

  const handleDeleteAccount = () => {
    toast((t) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 500, color: '#fff' }}>
          WARNING: Are you absolutely sure you want to delete your administrator account? This action is permanent and cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            onClick={() => toast.dismiss(t.id)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'var(--text-secondary)',
              padding: '4px 10px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                const response = await api.delete('/auth/delete-account');
                if (response.data?.success) {
                  toast.success('Account deleted successfully. Redirecting...');
                  window.location.href = '/';
                }
              } catch (error) {
                console.error('Failed to delete account:', error);
                toast.error(error.response?.data?.message || 'Failed to delete account.');
              }
            }}
            style={{
              background: '#ef4444',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), {
      duration: 10000,
      position: 'top-center',
      style: {
        background: '#1f2937',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '12px 16px',
        color: '#fff',
        borderRadius: '8px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
        maxWidth: '400px'
      }
    });
  };

  const saveSettings = async () => {
    if (isSavingSettings) return;
    try {
      setIsSavingSettings(true);
      setSaveMessage('Saving parameters...');
      const updatePayload = {
        cmsConfiguration: {
          siteName,
          siteDescription: siteDesc
        },
        quoteDefaults: {
          defaultStatus,
          defaultVisibility,
          defaultCategory,
          isFeaturedDefault
        },
        dashboardPreferences: {
          cardsPerPage: parseInt(cardsPerPage, 10) || 12,
          defaultLayoutView: defaultView,
          showStatistics: showStats,
          showRecentActivity: showActivity,
          compactMode
        },
        uploadPreferences: {
          maxImageSizeInMB: 15,
          maxVideoSizeInMB: 40,
          allowedAssetFormats: allowedFormats.split(',').map(s => s.trim().toUpperCase()),
          autoCompressImages: true,
          enableLazyLoading: true
        },
        notificationChannels: {
          emailNotifications: true,
          browserNotifications: true,
          weeklySummary: false,
          securityAlerts: true,
          marketingEmails: false
        }
      };

      const response = await api.put('/settings', updatePayload);
      if (response.data?.success) {
        setSaveMessage('Changes saved successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveMessage('Error: Failed to save changes.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const themes = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' }
  ];
  const categories = ['Inspirational', 'Life', 'Success', 'Motivational', 'Romantic', 'Love', 'Sad', 'Friendship', 'Funny'];

  return (
    <div className="settings-view">
      <PageHeader
        title="Settings"
        subtitle="Configure your QuoteVerse CMS preferences."
      />

      <div className="settings-grid-layout">

        {/* LEFT COLUMN */}
        <div className="settings-workspace-column">
          {/* Profile Settings */}
          <GlassCard>
            <SectionTitle
              icon={<FiUser />}
              title="Profile Settings"
              description="Manage your profile information."
            />

            <div className="settings-profile-card">
              <div className="settings-avatar-container">
                <img
                  src={user?.avatarUrl || "/Mikey.jpg"}
                  alt="Admin Avatar Badge"
                  className="settings-profile-avatar"
                />
                <button type="button" className="settings-avatar-edit-trigger" aria-label="Upload New Picture" onClick={() => avatarInputRef.current?.click()} disabled={isUploadingAvatar}>
                  <FiCamera />
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  style={{ display: 'none' }}
                  onChange={handleAvatarUpload}
                />
              </div>

              <div className="settings-profile-details">
                <div className="form-group-element">
                  <label htmlFor="settings-name">Admin Name</label>
                  <input
                    id="settings-name"
                    type="text"
                    className="form-input-control"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                  />
                </div>

                <div className="form-group-element">
                  <label htmlFor="settings-role">System Role</label>
                  <select
                    id="settings-role"
                    className="form-input-control"
                    value={adminRole}
                    onChange={(e) => setAdminRole(e.target.value)}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Senior Editor">Senior Editor</option>
                    <option value="Editor">Editor</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>

                <div className="form-group-element">
                  <label htmlFor="settings-email">Email Address</label>
                  <input
                    id="settings-email"
                    type="email"
                    className="form-input-control"
                    value={adminEmail}
                    disabled
                  />
                </div>

                <button type="button" className="action-btn settings-profile-edit-btn" onClick={handleUpdateProfile} disabled={isUpdatingProfile}>
                  {isUpdatingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>
          </GlassCard>

          {/* CMS Configuration */}
          <GlassCard>
            <SectionTitle
              icon={<FiGlobe />}
              title="Appearance Settings"
              description="Configure visual theme preferences."
            />

            <div className="cms-settings-form">
              <div className="form-group-element">
                <label htmlFor="site-theme">Theme</label>
                <select
                  id="site-theme"
                  className="form-input-control"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  {themes.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </GlassCard>

          {/* Security Settings (Local Users Only) */}
          {user?.authProvider === 'local' && (
            <GlassCard>
              <SectionTitle
                icon={<FiLock />}
                title="Security Settings"
                description="Update your account password."
              />

              <div className="cms-settings-form">
                <div className="form-group-element">
                  <label htmlFor="curr-pass">Current Password</label>
                  <div className="password-input-wrapper">
                    <input
                      id="curr-pass"
                      type={showCurrentPass ? 'text' : 'password'}
                      className="form-input-control"
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle-eye"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                    >
                      {showCurrentPass ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>

                <div className="form-group-element">
                  <label htmlFor="new-pass">New Password</label>
                  <div className="password-input-wrapper">
                    <input
                      id="new-pass"
                      type={showNewPass ? 'text' : 'password'}
                      className="form-input-control"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle-eye"
                      onClick={() => setShowNewPass(!showNewPass)}
                    >
                      {showNewPass ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>

                <div className="form-group-element">
                  <label htmlFor="conf-pass">Confirm New Password</label>
                  <div className="password-input-wrapper">
                    <input
                      id="conf-pass"
                      type={showConfirmPass ? 'text' : 'password'}
                      className="form-input-control"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle-eye"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                    >
                      {showConfirmPass ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>

                <div className="settings-action-btn-row">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => {
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                  >
                    Discard Changes
                  </button>
                  <button
                    type="button"
                    className="db-primary-btn blue-accent-override"
                    onClick={handleUpdatePassword}
                    disabled={isUpdatingPass}
                  >
                    {isUpdatingPass ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </div>
            </GlassCard>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="settings-workspace-column">
          {/* System Information */}
          <GlassCard>
            <SectionTitle
              icon={<FiMonitor />}
              title="System Information"
              description="View system information."
            />

            <div className="cms-metadata-grid">
              <div className="metadata-item">
                <span className="meta-label-settings">Platform</span>
                <span className="meta-value">QuoteVerse CMS</span>
              </div>
              <div className="metadata-item">
                <span className="meta-label-settings">Version</span>
                <span className="meta-value font-mono">1.0.0</span>
              </div>
              <div className="metadata-item">
                <span className="meta-label-settings">Environment</span>
                <span className="meta-value font-mono value-active-status">Production</span>
              </div>
            </div>
          </GlassCard>

          {/* Quote Defaults */}
          <GlassCard>
            <SectionTitle
              icon={<FiSliders />}
              title="Quote Defaults"
              description="Configure default behavior for newly created content."
            />

            <div className="cms-settings-form">
              <div className="form-group-element">
                <label>Default Status</label>
                <div className="segmented-switch">
                  <button
                    type="button"
                    className={defaultStatus === 'Draft' ? 'active' : ''}
                    onClick={() => setDefaultStatus('Draft')}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    className={defaultStatus === 'Published' ? 'active' : ''}
                    onClick={() => setDefaultStatus('Published')}
                  >
                    Published
                  </button>
                </div>
              </div>

              <div className="form-group-element">
                <label>Default Visibility</label>
                <div className="segmented-switch">
                  <button
                    type="button"
                    className={defaultVisibility === 'Public' ? 'active' : ''}
                    onClick={() => setDefaultVisibility('Public')}
                  >
                    Public
                  </button>
                  <button
                    type="button"
                    className={defaultVisibility === 'Private' ? 'active' : ''}
                    onClick={() => setDefaultVisibility('Private')}
                  >
                    Private
                  </button>
                </div>
              </div>

              <div className="form-group-element">
                <label htmlFor="default-category">Default Category</label>
                <select
                  id="default-category"
                  className="form-input-control"
                  value={defaultCategory}
                  onChange={(e) => setDefaultCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Featured By Default</span>
                  <span className="toggle-sub-text">Automatically feature new quotes.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input
                    type="checkbox"
                    checked={isFeaturedDefault}
                    onChange={(e) => setIsFeaturedDefault(e.target.checked)}
                  />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>
            </div>
          </GlassCard>

          {/* Dashboard Preferences */}
          <GlassCard>
            <SectionTitle
              icon={<FiTrendingUp />}
              title="Dashboard Preferences"
              description="Customize your dashboard layout."
            />

            <div className="cms-settings-form">
              <div className="cms-form-grid-2col">
                <div className="form-group-element">
                  <label htmlFor="cards-per-page">Cards Per Page</label>
                  <select
                    id="cards-per-page"
                    className="form-input-control"
                    value={cardsPerPage}
                    onChange={(e) => setCardsPerPage(e.target.value)}
                  >
                    <option value="12">12 Items</option>
                    <option value="24">24 Items</option>
                    <option value="48">48 Items</option>
                  </select>
                </div>
                <div className="form-group-element">
                  <label htmlFor="default-view">Default Layout View</label>
                  <select
                    id="default-view"
                    className="form-input-control"
                    value={defaultView}
                    onChange={(e) => setDefaultView(e.target.value)}
                  >
                    <option value="grid">Grid Presentation</option>
                    <option value="table">Tabular Index</option>
                  </select>
                </div>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Show Statistics</span>
                  <span className="toggle-sub-text">Render operational metrics panels on the master screen.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={showStats} onChange={(e) => setShowStats(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Show Recent Activity</span>
                  <span className="toggle-sub-text">Keep file streaming logs and ingestion charts operational.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={showActivity} onChange={(e) => setShowActivity(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Compact Mode</span>
                  <span className="toggle-sub-text">Slightly minimize global line heights to optimize data density limits.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={compactMode} onChange={(e) => setCompactMode(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>
            </div>
          </GlassCard>

          {/* Upload Preferences */}
          <GlassCard>
            <SectionTitle
              icon={<FiUploadCloud />}
              title="Upload Preferences"
              description="Configure file upload limits."
            />

            <div className="cms-settings-form">
              <div className="cms-form-grid-2col">
                <div className="form-group-element">
                  <label>Max Image Size</label>
                  <div className="form-input-control" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' }}>
                    15 MB (Fixed)
                  </div>
                </div>
                <div className="form-group-element">
                  <label>Max Video Size</label>
                  <div className="form-input-control" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' }}>
                    40 MB (Fixed)
                  </div>
                </div>
              </div>

              <div className="form-group-element">
                <label htmlFor="allowed-formats">Allowed Asset Formats</label>
                <input id="allowed-formats" type="text" className="form-input-control" value={allowedFormats} onChange={(e) => setAllowedFormats(e.target.value)} />
              </div>

            </div>
          </GlassCard>

          {/* Danger Zone */}
          <GlassCard className="danger-zone-card">
            <SectionTitle
              icon={<FiAlertTriangle />}
              title="Danger Zone"
              description="Irreversible systems configuration changes and profile deletions."
            />

            <div className="danger-zone-actions-list">
              <div className="danger-action-item destructive">
                <div className="danger-info-block">
                  <h5>Delete Administrator Account</h5>
                  <p>Permanently remove your authorization node. All cloud record logs become unreachable.</p>
                </div>
                <button type="button" className="btn-destructive" onClick={handleDeleteAccount}><FiTrash2 /><span>Delete</span></button>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>

      {/* STICKY SAVE BAR */}
      <div className="cms-sticky-save-bar">
        <div className="save-bar-inner">
          <span className="save-bar-hint-text" role="status">{saveMessage}</span>
          <div className="save-bar-actions-group">
            <button type="button" className="action-btn" onClick={() => setSaveMessage('Changes discarded')} disabled={isSavingSettings}>Cancel</button>
            <button type="button" className="action-btn" onClick={() => window.location.reload()} disabled={isSavingSettings}>Reset</button>
            <button type="button" className="db-primary-btn save-bar-btn-primary" onClick={saveSettings} disabled={isSavingSettings}>
              {isSavingSettings ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
