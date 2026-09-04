import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiEdit,
  FiPlayCircle,
  FiUsers,
  FiMessageSquare,
  FiChevronRight,
  FiCheckCircle,
  FiHeart,
  FiShare2,
  FiMessageCircle,
  FiAward
} from 'react-icons/fi';
import { FaPlus } from 'react-icons/fa';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import '../../styles/public/landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, loading } = useAuth();

  // Auto-redirect to dashboard if user is already logged in
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(user?.role === 'Viewer' ? '/quotes' : '/admin', { replace: true });
    }
  }, [isAuthenticated, loading, user?.role, navigate]);

  // Interactive navigation scroll detection
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Responsive mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Screen size width observer for hiding mobile elements on desktop
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Hero title interactive typing/cycling effect
  const words = ['Design', 'Discover', 'Inspire', 'Share'];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % words.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);



  // Testimonials Auto-Slider
  const testimonials = [
    {
      text: "The customized canvas presets are stunning. I created and downloaded five quotes in under two minutes for my Instagram feed.",
      author: "Marcus Aurelius",
      title: "Content Creator",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
    },
    {
      text: "I love the reels view! Listening to poetry quotes with ambient videos is incredibly soothing. It's the best visual quotes social app out there.",
      author: "Aria Thorne",
      title: "Designer & Poet",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
    },
    {
      text: "Having a direct chat dashboard where I can share custom quotes with my study group is incredibly functional. Highly recommend!",
      author: "Julius Caesar",
      title: "University Lecturer",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
    }
  ];
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4500);
    return () => clearInterval(slideInterval);
  }, []);

  // Accordion FAQ states
  const [activeFaq, setActiveFaq] = useState(null);
  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "What makes Soulful Scroll unique compared to other websites?",
      a: "Soulful Scroll combines custom layout design tools, video Reels viewer mode, direct real-time communication tools, and social feeds under a single dashboard tailored specifically for content creators and readers."
    },
    {
      q: "Can I download and export my custom canvas cards?",
      a: "Yes! Once you register an account, our Visual Customizer allows you to export high-definition image formats directly, formatted perfectly for social layouts like Instagram stories, posts, or presentations."
    },
    {
      q: "Is there a limit to how many quotes I can create?",
      a: "None at all. Free tier users can create, share, and save unlimited quotes. Admin accounts get access to content moderation, analytics graphs, and custom templates."
    },
    {
      q: "How does the real-time messaging system work?",
      a: "Once you follow mutual users on Soulful Scroll, you can exchange instant chat notes, share single quotes directly inside the chat bubbles, and coordinate group content feeds instantly."
    }
  ];



  return (
    <div className="landing-container" id="top">
      {/* Decorative Blur Ambient Circles */}
      <div className="landing-ambient-orb landing-ambient-orb-1"></div>
      <div className="landing-ambient-orb landing-ambient-orb-2"></div>
      <div className="landing-ambient-orb landing-ambient-orb-3"></div>

      {/* 1. Header Navigation Bar */}
      <nav className={`landing-navbar ${scrolled ? 'scrolled' : ''}`}>
        <a href="#top" className="navbar-brand">
          <div className="brand-icon">
            <img src="/logo.png" alt="Soulful Scroll Logo" />
          </div>
          <span className="brand-text">Soulful Scroll</span>
        </a>

        {/* Desktop Links */}
        <div className={`navbar-links ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#features" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="#testimonials" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Reviews</a>
          <a href="#faq" className="nav-link" onClick={() => setMobileMenuOpen(false)}>FAQ</a>

          {/* Mobile Actions Drawer Overlay */}
          {isMobile && (
            <div className="navbar-actions-mobile">
              <button
                onClick={() => {
                  setTheme(theme === 'dark' ? 'light' : 'dark');
                  setMobileMenuOpen(false);
                }}
                className="theme-toggle-btn"
                aria-label="Toggle theme mode"
              >
                {theme === 'dark' ? <FiSun /> : <FiMoon />}
              </button>
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(user?.role === 'Viewer' ? "/quotes" : "/admin");
                  }}
                  className="btn-cta"
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <Link to="/login" className="btn-login" onClick={() => setMobileMenuOpen(false)}>Log In</Link>
                  <Link to="/register" className="btn-cta" onClick={() => setMobileMenuOpen(false)}>Get Started</Link>
                </>
              )}
            </div>
          )}
        </div>

        {/* Actions Menu */}
        <div className="navbar-actions">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="theme-toggle-btn"
            aria-label="Toggle theme mode"
          >
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>

          {isAuthenticated ? (
            <button
              onClick={() => navigate(user?.role === 'Viewer' ? "/quotes" : "/admin")}
              className="btn-cta"
            >
              Dashboard
            </button>
          ) : (
            <>
              <Link to="/login" className="btn-login">Log In</Link>
              <Link to="/register" className="btn-cta">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Trigger */}
        <button
          className="mobile-nav-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
        >
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </nav>

      {/* 2. Hero Presentation Block */}
      <header className="hero-section">
        <div className="hero-tag">
          <span className="hero-glow-dot"></span>
          Elevating Creative Typography
        </div>
        <h1 className="hero-title">
          Where Words Turn Into <br />
          <span className="hero-gradient-text">Visual Masterpieces</span>
        </h1>
        <p className="hero-subtitle">
          Design stunning typographic cards, browse ambient video feeds, and sync with mutual friends on a social network engineered for quotes.
        </p>

        <div className="hero-buttons">
          <Link to="/register" className="btn-cta btn-hero-primary">
            Create Free Account <FiChevronRight />
          </Link>
        </div>

        {/* Visual Mockup Card */}
        <div className="hero-mockup-wrapper">
          <div className="hero-mockup-card">
            <div className="mockup-header">
              <div className="mockup-avatar">
                <div className="mockup-pic"></div>
                <div>
                  <div className="mockup-name">Athena Carter</div>
                  <div className="mockup-username">@athena_quotes</div>
                </div>
              </div>
              <span className="mockup-tag">Featured Designer</span>
            </div>

            <div className="mockup-content">
              "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle."
            </div>
            <div className="mockup-author">
              — Steve Jobs
            </div>

            <div className="mockup-footer">
              <span>Layout Preset: Auroral Mist</span>
              <div className="mockup-actions">
                <span className="mockup-action-btn"><FiHeart /> 1.2k</span>
                <span className="mockup-action-btn"><FiMessageCircle /> 84</span>
                <span className="mockup-action-btn"><FiShare2 /></span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Stats Strip */}
      <section className="stats-strip">
        <div className="stat-item">
          <span className="stat-number">5K+</span>
          <span className="stat-label">Quotes Authored</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">200+</span>
          <span className="stat-label">Active Creators</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">1.2k+</span>
          <span className="stat-label">Designs Downloaded</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">99.8%</span>
          <span className="stat-label">Uptime Sync</span>
        </div>
      </section>


      {/* 5. Core Platform Features */}
      <section className="features-section" id="features">
        <div className="section-header">
          <span className="section-badge">Platform Highlights</span>
          <h2 className="section-title">Designed for Visual Thinkers</h2>
          <p className="section-subtitle">Explore premium utilities developed to scale digital quote designs and social engagement.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <FiEdit />
            </div>
            <h3 className="feature-title">HD Design Canvas</h3>
            <p className="feature-description">Customize typography, shadow sizes, borders, and gradient maps. Export in pixel-perfect formats for social dimensions.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <FiPlayCircle />
            </div>
            <h3 className="feature-title">Ambient Reels Feed</h3>
            <p className="feature-description">Experience visual quotes combined with cinematic video clips. Save layout variations and audio cards.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <FiUsers />
            </div>
            <h3 className="feature-title">Mutual Friends Feed</h3>
            <p className="feature-description">Follow friends and swap quote designs directly on dynamic feeds. Support creator feeds with likes, comments, and saves.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <FiMessageSquare />
            </div>
            <h3 className="feature-title">Real-time Messaging</h3>
            <p className="feature-description">Exchange messages, quote cards, layout adjustments, and designs instantly in built-in message rooms.</p>
          </div>
        </div>
      </section>

      {/* 6. Testimonial Reviews Slider */}
      <section className="testimonials-section" id="testimonials">
        <div className="section-header">
          <span className="section-badge">User Reviews</span>
          <h2 className="section-title">What Our Creators Say</h2>
        </div>

        <div className="testimonial-display">
          <span className="testimonial-quote-icon">“</span>
          <p className="testimonial-text">
            {testimonials[activeTestimonial].text}
          </p>

          <div className="testimonial-author">
            <div className="testimonial-avatar">
              <img
                src={testimonials[activeTestimonial].avatar}
                alt={testimonials[activeTestimonial].author}
                className="testimonial-avatar-img"
              />
            </div>
            <div className="testimonial-info">
              <div className="testimonial-name">{testimonials[activeTestimonial].author}</div>
              <div className="testimonial-title">{testimonials[activeTestimonial].title}</div>
            </div>
          </div>
        </div>

        <div className="testimonial-dots">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              className={`testimonial-dot ${activeTestimonial === idx ? 'active' : ''}`}
              onClick={() => setActiveTestimonial(idx)}
              aria-label={`Show review ${idx + 1}`}
            ></button>
          ))}
        </div>
      </section>

      {/* 7. FAQ Accordion Block */}
      <section className="faq-section" id="faq">
        <div className="section-header">
          <span className="section-badge">Help Center</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`faq-item ${activeFaq === index ? 'active' : ''}`}
            >
              <button
                className="faq-trigger"
                onClick={() => toggleFaq(index)}
                aria-expanded={activeFaq === index}
              >
                <span>{faq.q}</span>
                <span className="faq-icon"><FaPlus /></span>
              </button>

              <div className="faq-content">
                <p className="faq-text">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Footer Section */}
      <footer className="landing-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#top" className="navbar-brand">
              <div className="brand-icon">
                <img src="/logo.png" alt="Soulful Scroll Logo" />
              </div>
              <span className="brand-text">Soulful Scroll</span>
            </a>
            <p className="footer-description">
              Creating digital art through words. Designed for content creators, designers, and inspiration seekers.
            </p>
          </div>

          <div>
            <h4 className="footer-column-title">Sitemap</h4>
            <ul className="footer-links-list">
              <li><a href="#features" className="footer-link">Features</a></li>
              <li><a href="#testimonials" className="footer-link">Reviews</a></li>
              <li><a href="#faq" className="footer-link">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-column-title">Auth Links</h4>
            <ul className="footer-links-list">
              <li><Link to="/login" className="footer-link">Log In</Link></li>
              <li><Link to="/register" className="footer-link">Create Account</Link></li>
              <li><Link to="/verify-account" className="footer-link">Verify Email</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-column-title">Legal</h4>
            <ul className="footer-links-list">
              <li><Link to="/terms" className="footer-link">Terms of Service</Link></li>
              <li><Link to="/privacy" className="footer-link">Privacy Policy</Link></li>
              <li><Link to="/cookies" className="footer-link">Cookies Info</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Soulful Scroll Inc. All rights reserved.</span>
          <span>Designed & Engineered with &hearts;</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
