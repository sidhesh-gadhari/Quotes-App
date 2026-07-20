import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Admin/Sidebar';
import Topbar from '../components/Admin/Topbar';

// Styles
import '../styles/admin/variables.css';
import '../styles/admin/layout.css';
import '../styles/admin/forms.css';
import '../styles/admin/buttons.css';
import '../styles/admin/animations.css';
import '../styles/admin/sidebar.css';
import '../styles/admin/topbar.css';
import '../styles/admin/cards.css';
import '../styles/admin/pages.css';
import '../styles/admin/responsive.css';

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Close sidebar on escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isSidebarOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 991) setIsSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="admin-container">
      {/* Sidebar overlay */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? 'visible' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <div className="admin-layout">

        <div className={isSidebarOpen ? 'admin-sidebar open' : 'admin-sidebar'}>
          <Sidebar onNavigate={() => setIsSidebarOpen(false)} />
        </div>

        <div className="admin-main">
          <Topbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} isSidebarOpen={isSidebarOpen} />

          <main className="admin-content" id="main-content" tabIndex="-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
