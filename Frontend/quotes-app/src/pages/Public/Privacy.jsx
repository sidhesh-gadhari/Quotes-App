import { Link } from 'react-router-dom';
import { FiChevronLeft, FiShield } from 'react-icons/fi';

const Privacy = () => {
  return (
    <div className="landing-container" style={{ padding: '6rem 5% 4rem 5%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header/Nav */}
      <header style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '4.5rem', background: 'var(--glass-topbar)', backdropFilter: 'var(--blur-medium)', display: 'flex', alignItems: 'center', padding: '0 5%', borderBottom: '1px solid var(--border-light)', zIndex: 1000 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600 }}>
          <FiChevronLeft /> Back to Home
        </Link>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '800px', margin: '2rem auto', width: '100%', flex: 1 }}>
        <div style={{ background: 'var(--glass-card)', border: '1px solid var(--border-light)', padding: '3rem 2.5rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ background: 'var(--accent-gradient)', color: '#fff', padding: '0.75rem', borderRadius: 'var(--radius-md)', display: 'inline-flex' }}>
              <FiShield size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>Privacy Policy</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>Last updated: August 2026</p>
            </div>
          </div>

          <div style={{ color: 'var(--text-secondary)', lineHeight: '1.7', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p>
              Welcome to Soulful Scroll. We value your privacy and are committed to protecting your personal data. This privacy policy explains how we collect, store, and share your information when you use our platform.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              1. Information We Collect
            </h2>
            <p>
              When you register an account, we collect your name, email address, password, and your designated role (User or Administrator). If you authenticate using Google Sign-In, we collect your basic profile details shared by Google.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              2. How We Use Your Information
            </h2>
            <p>
              We use your data to synchronize session state, verify your email, customize typographic layouts, compile personal feeds, and enable real-time messaging between mutual friends.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              3. Data Retention and Safety
            </h2>
            <p>
              Your passwords are encrypted using state-of-the-art secure hashing protocols. We retain your posts, quotes, and layouts as long as your account remains active. You may delete your data or account permanently at any time from your Profile Settings.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              4. Cookies and Local Storage
            </h2>
            <p>
              We use cookies and browser local storage to persist active sessions, preserve configuration states (such as your chosen Light/Dark mode visual theme), and collect anonymous performance diagnostics.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              5. Contact Us
            </h2>
            <p>
              If you have any questions, suggestions, or concerns regarding your privacy and data, please open a ticket from your account settings page or email us at support@Soulful Scroll.app.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>
        &copy; {new Date().getFullYear()} Soulful Scroll Inc. All rights reserved.
      </footer>
    </div>
  );
};

export default Privacy;
