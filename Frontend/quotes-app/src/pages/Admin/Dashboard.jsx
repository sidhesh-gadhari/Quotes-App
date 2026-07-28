import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiMessageSquare, 
  FiImage, 
  FiVideo, 
  FiFolder, 
  FiPlus, 
  FiFileText,
  FiLayers,
  FiSettings,
  FiEye
} from 'react-icons/fi';
import ReelsViewer from '../../components/Shared/ReelsViewer';
import api from '../../api/axios';
import '../../styles/admin/dashboard.css'; 

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalQuotes: 0,
    imageQuotes: 0,
    videoQuotes: 0,
    textQuotes: 0,
    totalCategories: 0,
    totalAddedToday: 0,
    imagesAddedToday: 0,
    videosAddedToday: 0,
    textsAddedToday: 0
  });
  const [recentUploads, setRecentUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStatistics, setShowStatistics] = useState(true);
  const [showRecentActivity, setShowRecentActivity] = useState(true);
  const [quotes, setQuotes] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await api.get('/dashboard');
        const data = response.data?.data;
        if (data) {
          setStats(data.stats || {
            totalQuotes: 0,
            imageQuotes: 0,
            videoQuotes: 0,
            textQuotes: 0,
            totalCategories: 0,
            totalAddedToday: 0,
            imagesAddedToday: 0,
            videosAddedToday: 0,
            textsAddedToday: 0
          });
          setRecentUploads(data.recentQuotes || []);
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }

      try {
        const settingsRes = await api.get('/settings');
        const settings = settingsRes.data?.data;
        if (settings?.dashboardPreferences) {
          setShowStatistics(settings.dashboardPreferences.showStatistics !== false);
          setShowRecentActivity(settings.dashboardPreferences.showRecentActivity !== false);
        }
      } catch (settingsError) {
        console.error('Failed to load dashboard settings preferences:', settingsError);
      } finally {
        setLoading(false);
      }

      try {
        const response = await api.get('/quotes');
        setQuotes(response.data?.data || []);
      } catch (err) {
        console.error('Failed to load quotes for emulator:', err);
      }
    }
    loadDashboard();
  }, []);
  
  const statsData = [
    { id: 1, title: 'Total Quotes', value: stats.totalQuotes.toString(), badge: `+${stats.totalAddedToday || 0} Today`, icon: <FiMessageSquare />, type: 'success' },
    { id: 2, title: 'Images', value: stats.imageQuotes.toString(), badge: `+${stats.imagesAddedToday || 0} Today`, icon: <FiImage />, type: 'success' },
    { id: 3, title: 'Videos', value: stats.videoQuotes.toString(), badge: `+${stats.videosAddedToday || 0} Today`, icon: <FiVideo />, type: 'success' },
    { id: 4, title: 'Categories', value: stats.totalCategories.toString(), badge: `${stats.totalCategories || 0} Covered`, icon: <FiFolder />, type: 'neutral' },
    { id: 5, title: 'Total Views', value: (stats.totalViews || 0).toString(), badge: 'All Impressions', icon: <FiEye />, type: 'success' }
  ];

  const quickActions = [
    { id: 1, title: 'Add Quote', description: 'Create and publish a new quote.', icon: <FiPlus />, path: '/admin/add-quote' },
    { id: 2, title: 'Manage Quotes', description: 'Review, edit, and manage your quotes.', icon: <FiLayers />, path: '/admin/manage-quotes' },
    { id: 3, title: 'Settings', description: 'Configure application settings.', icon: <FiSettings />, path: '/admin/settings' }
  ];

  return (
    <section className="dashboard-view">
      <div className="db-header">
        <div className="db-title">
          <h1>Welcome Back 👋</h1>
          <p>Manage your quote collection effortlessly.</p>
        </div>
        <button type="button" className="db-primary-btn" onClick={() => navigate('/admin/add-quote')}>
          + Add Quote
        </button>
      </div>

      {showStatistics && (
        <div className="db-stats-grid">
          {statsData.map((stat) => (
            <div key={stat.id} className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon-box">{stat.icon}</div>
                <span className={`stat-badge ${stat.type === 'neutral' ? 'neutral' : ''}`}>
                  {stat.badge}
                </span>
              </div>
              <div className="stat-info">
                <h3>{stat.title}</h3>
                <div className="stat-value">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="db-split-layout" style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {showRecentActivity && (
            <div className="db-uploads-section" style={{ width: '100%', maxWidth: '100%' }}>
              <h2 className="db-section-title">Recent Uploads</h2>
              <div className="uploads-list">
                {recentUploads.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '1rem' }}>No uploads yet.</p>
                ) : (
                  recentUploads.map((upload) => (
                    <div key={upload._id || upload.id} className="upload-item">
                      <div className="upload-left">
                        <div className="upload-icon-box">
                          <FiFileText />
                        </div>
                        <div className="upload-meta">
                          <h4>{upload.title}</h4>
                          <span>{upload.category}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                        <span className="upload-time">
                          {upload.createdAt ? new Date(upload.createdAt).toLocaleDateString() : 'Just now'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <FiEye /> {upload.views || 0}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <div className="db-actions-section" style={{ width: '100%', maxWidth: '100%' }}>
            <h2 className="db-section-title">Quick Actions</h2>
            <div className="actions-list">
              {quickActions.map((action) => (
                <button key={action.id} type="button" className="action-card" onClick={() => navigate(action.path)}>
                  <div className="action-icon-box">{action.icon}</div>
                  <div className="action-info">
                    <h4>{action.title}</h4>
                    <p>{action.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Smartphone Emulator live reels preview panel */}
        <div className="db-emulator-section" style={{ flex: '0 0 340px', display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0 auto' }}>
          <h2 className="db-section-title" style={{ width: '100%', textAlign: 'center', marginBottom: '1rem' }}>Live Mobile Preview</h2>
          <div className="phone-mockup-container">
            <div className="phone-notch"></div>
            <div className="phone-screen">
              {quotes.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                  No published quotes to preview.
                </div>
              ) : (
                <ReelsViewer
                  quotes={quotes}
                  user={null}
                  savedQuotesMap={{}}
                  onLike={() => {}}
                  onSaveClick={() => {}}
                  onShareClick={() => {}}
                  onCopy={() => {}}
                  onDownload={() => {}}
                  isAdmin={true}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
