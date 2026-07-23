import { FiSearch, FiBell, FiX, FiSun, FiMoon, FiMenu } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const Topbar = ({ onMenuClick, isSidebarOpen }) => {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="admin-topbar" role="banner">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button 
          type="button" 
          className="menu-toggle" 
          onClick={onMenuClick}
          aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isSidebarOpen}
        >
          {isSidebarOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      <div className="topbar-right">
        <div className="topbar-actions">
          <button 
            type="button" 
            className="action-btn topbar-trigger" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Switch workspace visual mode color target"
          >
            {theme === 'dark' ? <FiMoon /> : <FiSun />}
          </button>
          
          <button 
            type="button" 
            className="action-btn topbar-trigger" 
            aria-label="View pending alert summaries notification deck"
          >
            <FiBell />
          </button>
        </div>

        <div className="admin-profile">
          <div className="avatar-wrapper">
            <img 
              src={user?.avatarUrl || "/Mikey.jpg"} 
              alt={`${user?.name || 'Sarah Connor'} Profile Badge`} 
              className="avatar" 
            />
            <span className="status-indicator" aria-label="Status: Operational Online"></span>
          </div>
          <div className="profile-info">
            <span className="profile-name">{user?.name || 'Sarah Connor'}</span>
            <span className="profile-role">{user?.role || 'Senior Editor'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;