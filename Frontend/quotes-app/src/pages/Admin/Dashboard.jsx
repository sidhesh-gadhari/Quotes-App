import { useNavigate } from 'react-router-dom';
import { 
  FiMessageSquare, 
  FiImage, 
  FiVideo, 
  FiFolder, 
  FiPlus, 
  FiFileText,
  FiLayers,
  FiSettings
} from 'react-icons/fi';
import '../../styles/admin/dashboard.css'; 

const Dashboard = () => {
  const navigate = useNavigate();
  
  const statsData = [
    { id: 1, title: 'Total Quotes', value: '1,256', badge: '+12 Today', icon: <FiMessageSquare />, type: 'success' },
    { id: 2, title: 'Images', value: '245', badge: '+3 Today', icon: <FiImage />, type: 'success' },
    { id: 3, title: 'Videos', value: '32', badge: '+1 Today', icon: <FiVideo />, type: 'success' },
    { id: 4, title: 'Categories', value: '16', badge: 'Active', icon: <FiFolder />, type: 'neutral' }
  ];

  const recentUploads = [
    { id: 1, title: 'Dream Big', category: 'Inspirational', time: '2 minutes ago' },
    { id: 2, title: 'Believe in Yourself', category: 'Motivational', time: '10 minutes ago' },
    { id: 3, title: 'Sunrise', category: 'Life', time: 'Today' },
    { id: 4, title: 'Stay Strong', category: 'Success', time: 'Yesterday' },
    { id: 5, title: 'Love Deeply', category: 'Romantic', time: 'Yesterday' }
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

      <div className="db-split-layout">
        <div className="db-uploads-section">
          <h2 className="db-section-title">Recent Uploads</h2>
          <div className="uploads-list">
            {recentUploads.map((upload) => (
              <div key={upload.id} className="upload-item">
                <div className="upload-left">
                  <div className="upload-icon-box">
                    <FiFileText />
                  </div>
                  <div className="upload-meta">
                    <h4>{upload.title}</h4>
                    <span>{upload.category}</span>
                  </div>
                </div>
                <span className="upload-time">{upload.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="db-actions-section">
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
    </section>
  );
};

export default Dashboard;
