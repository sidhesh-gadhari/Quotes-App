import { Link } from 'react-router-dom';
import { FiChevronLeft, FiInfo } from 'react-icons/fi';

const Cookies = () => {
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
              <FiInfo size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>Cookies Policy</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>Last updated: August 2026</p>
            </div>
          </div>

          <div style={{ color: 'var(--text-secondary)', lineHeight: '1.7', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p>
              This Cookies Policy explains how Soulful Scroll utilizes cookies, tracking pixels, and browser local storage to deliver, secure, and evaluate platform operations.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              1. What Are Cookies?
            </h2>
            <p>
              Cookies are small text documents stored on your terminal device when navigating websites. They are read back on subsequent navigation cycles to recognize returning sessions or preserve configuration rules.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              2. Essential Platform Cookies
            </h2>
            <p>
              These cookies are strictly required to operate key security features. They verify active login identifiers, synchronize session contexts inside our global API client, and guard against cross-site request forgery attacks.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              3. Preference and Storage States
            </h2>
            <p>
              We utilize browser Local Storage to preserve interface configuration parameters. For example, your selected system theme state (Light, Dark, or System mode) is saved locally so that the page mounts instantly with the correct color palette.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              4. Managing Your Preferences
            </h2>
            <p>
              Most browsers allow you to modify cookie preferences, block third-party cookies, or purge local storage caches from their settings panel. Note that disabling essential cookies may impact account authentication and layout features.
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

export default Cookies;
