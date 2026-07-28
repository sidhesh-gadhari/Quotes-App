import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { FiHome, FiSearch, FiMessageSquare, FiCpu, FiUser, FiLogOut, FiCompass } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import '../styles/user/userLayout.css';

const UserLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const userPrefFormat = localStorage.getItem('user_pref_format') || 'Photo/Video';
  const isHomeReels = location.pathname === '/quotes' && userPrefFormat === 'Photo/Video';

  return (
    <div className={`user-layout-container ${isHomeReels ? 'home-reels-active' : ''}`}>
      {/* Unified User Header - Hidden in Home Section */}
      {location.pathname !== '/quotes' && (
        <header className="user-header-unified">
          <div className="header-brand-unified">
            <FiCompass className="brand-logo-unified" />
            <span>QuoteVerse</span>
          </div>
          <div className="user-profile-menu-unified">
            <div className="user-info-badge-unified">
              <img src={user?.avatarUrl || "/Mikey.jpg"} alt="User Avatar" className="user-avatar-unified" />
              <div className="user-meta-details-unified">
                <span className="user-display-name-unified">{user?.name || 'Reader'}</span>
                <span className="user-role-badge-unified">Member</span>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className="user-layout-content">
        <Outlet />
      </main>

      {/* Floating Bottom Navigation Bar */}
      <nav className="floating-navbar">
        <NavLink to="/quotes" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiHome className="nav-icon" />
          <span className="nav-label">Home</span>
        </NavLink>
        
        <NavLink to="/quotes/search" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiSearch className="nav-icon" />
          <span className="nav-label">Search</span>
        </NavLink>
        
        <NavLink to="/quotes/messages" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiMessageSquare className="nav-icon" />
          <span className="nav-label">Messages</span>
        </NavLink>
        
        <NavLink to="/quotes/ai" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiCpu className="nav-icon" />
          <span className="nav-label">AI</span>
        </NavLink>
        
        <NavLink to="/quotes/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiUser className="nav-icon" />
          <span className="nav-label">Profile</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default UserLayout;
