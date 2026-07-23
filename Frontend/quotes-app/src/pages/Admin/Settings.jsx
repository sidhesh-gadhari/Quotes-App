import { useState, useEffect, useRef } from 'react';
import PageHeader from '../../components/Admin/PageHeader';
import GlassCard from '../../components/Admin/GlassCard';
import SectionTitle from '../../components/Admin/SectionTitle';
import {
  FiUser, FiSliders, FiMonitor, FiCamera, FiGlobe,
  FiLock, FiEye, FiEyeOff, FiTrendingUp, FiUploadCloud,
  FiBell, FiAlertTriangle, FiDownload, FiRefreshCw, FiTrash2
} from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import '../../styles/admin/settings.css';

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const { user, restoreSession } = useAuth();

  const avatarInputRef = useRef(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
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
          alert('Profile picture updated successfully!');
        }
      }
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      alert('Failed to upload avatar image.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!adminName.trim()) {
      alert('Profile name cannot be empty.');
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
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert(error.response?.data?.message || 'Failed to update profile.');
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
      alert('Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('New password and confirmation do not match.');
      return;
    }
    if (newPassword.length < 8) {
      alert('New password must be at least 8 characters long.');
      return;
    }

    try {
      setIsUpdatingPass(true);
      const response = await api.post('/auth/update-password', {
        currentPassword,
        newPassword
      });
      alert(response.data?.message || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update password.');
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
  const [maxImageSize, setMaxImageSize] = useState('5MB');
  const [maxVideoSize, setMaxVideoSize] = useState('25MB');
  const [allowedFormats, setAllowedFormats] = useState('JPEG, PNG, MP4');
  const [autoCompress, setAutoCompress] = useState(true);
  const [lazyLoad, setLazyLoad] = useState(true);

  // Notification Settings
  const [emailNotif, setEmailNotif] = useState(true);
  const [browserNotif, setBrowserNotif] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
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
            setMaxImageSize(`${settings.uploadPreferences.maxImageSizeInMB || 5}MB`);
            setMaxVideoSize(`${settings.uploadPreferences.maxVideoSizeInMB || 25}MB`);
            setAllowedFormats((settings.uploadPreferences.allowedAssetFormats || ['JPEG', 'PNG', 'MP4']).join(', '));
            setAutoCompress(settings.uploadPreferences.autoCompressImages !== false);
            setLazyLoad(settings.uploadPreferences.enableLazyLoading !== false);
          }
          if (settings.notificationChannels) {
            setEmailNotif(settings.notificationChannels.emailNotifications !== false);
            setBrowserNotif(settings.notificationChannels.browserNotifications !== false);
            setWeeklySummary(Boolean(settings.notificationChannels.weeklySummary));
            setSecurityAlerts(settings.notificationChannels.securityAlerts !== false);
            setMarketingEmails(Boolean(settings.notificationChannels.marketingEmails));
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

  const handleBrowserNotifToggle = (checked) => {
    setBrowserNotif(checked);
    if (checked && 'Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification("QuoteVerse CMS", {
            body: "Browser notifications are now operational!",
            icon: "/Mikey.jpg"
          });
        }
      });
    }
  };

  const handleExportData = async () => {
    try {
      const response = await api.get('/quotes');
      const quotesData = response.data?.data || [];
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(quotesData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "quotes_backup.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (error) {
      console.error('Failed to export quotes:', error);
      alert('Failed to export content data.');
    }
  };

  const handleResetConfig = async () => {
    if (window.confirm('Are you sure you want to reset all CMS configurations to factory defaults?')) {
      try {
        const defaults = {
          cmsConfiguration: { siteName: 'QuoteVerse', siteDescription: 'Discover quotes that inspire your day.' },
          quoteDefaults: { defaultStatus: 'Draft', defaultVisibility: 'Public', defaultCategory: 'Life', isFeaturedDefault: false },
          dashboardPreferences: { cardsPerPage: 12, defaultLayoutView: 'grid', showStatistics: true, showRecentActivity: true, compactMode: false },
          uploadPreferences: { maxImageSizeInMB: 5, maxVideoSizeInMB: 25, allowedAssetFormats: ['JPEG', 'PNG', 'MP4'], autoCompressImages: true, enableLazyLoading: true },
          notificationChannels: { emailNotifications: true, browserNotifications: true, weeklySummary: false, securityAlerts: true, marketingEmails: false }
        };
        const response = await api.put('/settings', defaults);
        if (response.data?.success) {
          alert('CMS configurations reset successfully.');
          window.location.reload();
        }
      } catch (error) {
        console.error('Failed to reset config:', error);
        alert('Failed to reset configurations.');
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('WARNING: Are you absolutely sure you want to delete your administrator account? This action is permanent and cannot be undone.')) {
      try {
        const response = await api.delete('/auth/delete-account');
        if (response.data?.success) {
          alert('Account deleted successfully. Redirecting...');
          window.location.href = '/';
        }
      } catch (error) {
        console.error('Failed to delete account:', error);
        alert(error.response?.data?.message || 'Failed to delete account.');
      }
    }
  };

  const saveSettings = async () => {
    try {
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
          maxImageSizeInMB: parseInt(maxImageSize.replace('MB', ''), 10) || 5,
          maxVideoSizeInMB: parseInt(maxVideoSize.replace('MB', ''), 10) || 25,
          allowedAssetFormats: allowedFormats.split(',').map(s => s.trim().toUpperCase()),
          autoCompressImages: autoCompress,
          enableLazyLoading: lazyLoad
        },
        notificationChannels: {
          emailNotifications: emailNotif,
          browserNotifications: browserNotif,
          weeklySummary,
          securityAlerts,
          marketingEmails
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

          {/* Notification Settings */}
          <GlassCard>
            <SectionTitle
              icon={<FiBell />}
              title="Notification Settings"
              description="Manage your notifications."
            />

            <div className="cms-settings-form-toggles">
              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Email Notifications</span>
                  <span className="toggle-sub-text">Receive notifications via email.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={emailNotif} onChange={(e) => setEmailNotif(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Browser Notifications</span>
                  <span className="toggle-sub-text">Allow notifications in the browser.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={browserNotif} onChange={(e) => handleBrowserNotifToggle(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Weekly Summary</span>
                  <span className="toggle-sub-text">Receive a summary of activity every week.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={weeklySummary} onChange={(e) => setWeeklySummary(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Security Alerts</span>
                  <span className="toggle-sub-text">Receive alerts for security events.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={securityAlerts} onChange={(e) => setSecurityAlerts(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Marketing Emails</span>
                  <span className="toggle-sub-text">Receive marketing updates.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={marketingEmails} onChange={(e) => setMarketingEmails(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>
            </div>
          </GlassCard>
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
                  <label htmlFor="max-img-size">Max Image Size</label>
                  <select id="max-img-size" className="form-input-control" value={maxImageSize} onChange={(e) => setMaxImageSize(e.target.value)}>
                    <option value="5MB">5 MB</option>
                    <option value="10MB">10 MB</option>
                    <option value="20MB">20 MB</option>
                  </select>
                </div>
                <div className="form-group-element">
                  <label htmlFor="max-vid-size">Max Video Size</label>
                  <select id="max-vid-size" className="form-input-control" value={maxVideoSize} onChange={(e) => setMaxVideoSize(e.target.value)}>
                    <option value="25MB">25 MB</option>
                    <option value="50MB">50 MB</option>
                    <option value="100MB">100 MB</option>
                  </select>
                </div>
              </div>

              <div className="form-group-element">
                <label htmlFor="allowed-formats">Allowed Asset Formats</label>
                <input id="allowed-formats" type="text" className="form-input-control" value={allowedFormats} onChange={(e) => setAllowedFormats(e.target.value)} />
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Auto Compress Images</span>
                  <span className="toggle-sub-text">Automatically compress images to save space.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={autoCompress} onChange={(e) => setAutoCompress(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
              </div>

              <div className="cms-toggle-row">
                <div className="toggle-label-group">
                  <span className="toggle-main-text">Enable Lazy Loading</span>
                  <span className="toggle-sub-text">Defer media loading to improve page speed.</span>
                </div>
                <label className="premium-switch-wrap">
                  <input type="checkbox" checked={lazyLoad} onChange={(e) => setLazyLoad(e.target.checked)} />
                  <span className="premium-switch-slider"></span>
                </label>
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
              <div className="danger-action-item">
                <div className="danger-info-block">
                  <h5>Export All Content Data</h5>
                  <p>Download your complete compiled metadata matrix array into a unified JSON schema.</p>
                </div>
                <button type="button" className="action-btn danger-trigger-btn" onClick={handleExportData}><FiDownload /><span>Export</span></button>
              </div>

              <div className="danger-action-item">
                <div className="danger-info-block">
                  <h5>Reset CMS Configuration</h5>
                  <p>Purge all structural settings adjustments back to factory system variable states.</p>
                </div>
                <button type="button" className="action-btn danger-trigger-btn" onClick={handleResetConfig}><FiRefreshCw /><span>Reset</span></button>
              </div>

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
            <button type="button" className="action-btn" onClick={() => setSaveMessage('Changes discarded')}>Cancel</button>
            <button type="button" className="action-btn" onClick={() => window.location.reload()}>Reset</button>
            <button type="button" className="db-primary-btn save-bar-btn-primary" onClick={saveSettings}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
