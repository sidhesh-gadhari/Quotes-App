import { NavLink, useNavigate } from 'react-router-dom';
import { FiGrid, FiPlusCircle, FiLayers, FiSettings, FiLogOut, FiFeather, FiMessageSquare } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onNavigate }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  return (
    <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <FiFeather className="brand-icon" />
        <span className="brand-name">QuoteVerse CMS</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/admin" end onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiGrid className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink to="/admin/add-quote" onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiPlusCircle className="nav-icon" />
          <span>Add Quote</span>
        </NavLink>

        <NavLink to="/admin/manage-quotes" onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiLayers className="nav-icon" />
          <span>Manage Quotes</span>
        </NavLink>

        <NavLink to="/admin/messages" onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiMessageSquare className="nav-icon" />
          <span>Messages</span>
        </NavLink>

        <NavLink to="/admin/settings" onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FiSettings className="nav-icon" />
          <span>Settings</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button type="button" className="logout-btn" onClick={ logout }>
          <FiLogOut className="nav-icon" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
