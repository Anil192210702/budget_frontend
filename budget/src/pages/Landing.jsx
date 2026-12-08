import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, PieChart, PiggyBank } from 'lucide-react';
import walletIcon from '../assets/Wallet_Icon.png';
import ThreeCharactersIllustration from '../components/ThreeCharactersIllustration';
import '../styles/landing.css';

const HEADING_LINES = [
  ['Your', 'Money,', 'Your', 'Goals.'],
  ['Track', 'Every', 'Rupee.'],
];

const FEATURES = [
  {
    icon: Wallet,
    title: 'Daily Expense Tracking',
    description:
      'Add your daily expenses in seconds with title, amount, category, and date.',
  },
  {
    icon: PieChart,
    title: 'Monthly Budget Limits',
    description:
      'Set a monthly budget and see your remaining balance update automatically.',
  },
  {
    icon: PiggyBank,
    title: 'Clear Spending Charts',
    description:
      'View your spending across Food, Travel, Bills, and more with simple charts.',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const featuresRef = useRef(null);
  const [featuresVisible, setFeaturesVisible] = useState(false);

  useEffect(() => {
    const el = featuresRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFeaturesVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  let wordIndex = 0;

  return (
    <div className="landing-page">
      <div className="landing-hero-screen">
        {/* Minimal Top Navigation */}
        <header className="landing-nav">
          <Link to="/" className="landing-brand">
            <span className="landing-brand-icon">
              <img src={walletIcon} alt="Expense Tracker" />
            </span>
            <span className="landing-brand-name">Expense Tracker</span>
          </Link>

          <nav className="landing-nav-actions" aria-label="Account actions">
            <Link to="/login" className="landing-btn-login">
              Login
            </Link>
            <Link to="/signup" className="landing-btn-signup">
              Sign Up
            </Link>
          </nav>
        </header>

        {/* Main Centered Hero Section */}
        <main className="landing-hero">
          <h1 className="landing-heading">
            {HEADING_LINES.map((line, lineIdx) => (
              <span key={lineIdx} style={{ display: 'block' }}>
                {line.map((word, wIdx) => {
                  const delay = 0.16 + wordIndex * 0.06;
                  wordIndex += 1;
                  return (
                    <span
                      key={wIdx}
                      className="hero-word"
                      style={{
                        animationDelay: `${delay}s`,
                        marginRight: wIdx < line.length - 1 ? '0.26em' : 0,
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>

          <p className="landing-description">
            Take control of your finances. Track your daily expenses, manage your monthly budget,
            and understand where your money goes.
          </p>

          <button
            type="button"
            className="landing-cta-btn"
            onClick={() => navigate('/signup')}
          >
            Get Started
          </button>

          <ThreeCharactersIllustration />
        </main>
      </div>

      {/* Scroll-Revealed Features Section */}
      <section
        ref={featuresRef}
        className={`landing-features${featuresVisible ? ' is-visible' : ''}`}
        aria-label="Key features"
      >
        <div className="landing-features-header">
          <h2 className="landing-features-title">Easy tools to manage your student budget</h2>
          <p className="landing-features-subtitle">
            Track your daily spending, set a monthly limit, and see where your money goes.
          </p>
        </div>

        <div className="landing-features-grid">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article key={feat.title} className="landing-feature-card">
                <span className="landing-feature-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h3>{feat.title}</h3>
                <p>{feat.description}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
