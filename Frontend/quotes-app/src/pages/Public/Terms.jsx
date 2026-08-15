import { Link } from 'react-router-dom';
import { FiChevronLeft, FiFileText } from 'react-icons/fi';

const Terms = () => {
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
              <FiFileText size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>Terms of Service</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>Last updated: August 2026</p>
            </div>
          </div>

          <div style={{ color: 'var(--text-secondary)', lineHeight: '1.7', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p>
              Please read these Terms of Service carefully before utilizing the Soulful Scroll platform. Accessing and hosting quotes on Soulful Scroll constitutes agreement to all terms outlined below.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              1. Acceptance of Terms
            </h2>
            <p>
              By signing up for an account, browsing layout feeds, or utilizing messaging rooms, you accept these terms in full. If you do not agree with any part, you must refrain from utilizing our platform services.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              2. User Content Conduct
            </h2>
            <p>
              You maintain ownership of all quotes, poems, and layout canvas customizations you upload or create. However, you grant Soulful Scroll a worldwide, royalty-free license to render and display this content to other platform users according to your privacy configuration. You agree not to post content that is threatening, abusive, or explicitly copyright infringing.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              3. Service Moderation
            </h2>
            <p>
              We reserve the right to review, edit, or delete any user-generated quote that violates our system policies. Accounts engaging in system spamming, API flooding, or duplicate account registration may be suspended by platform Administrators.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              4. Disclaimer of Warranties
            </h2>
            <p>
              Soulful Scroll services are provided "as is" and "as available". We do not guarantee that the services will be secure, error-free, or continuously operational without network interruptions.
            </p>

            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700, marginTop: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              5. Modification of Service
            </h2>
            <p>
              Soulful Scroll reserves the right to modify, restrict, or terminate platform capabilities, subscription models, or administrative dashboards at any time without prior warning.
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

export default Terms;
