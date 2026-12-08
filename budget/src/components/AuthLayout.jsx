import { Link } from 'react-router-dom';
import { Wallet, ShieldCheck, PieChart } from 'lucide-react';
import walletIcon from '../assets/Wallet_Icon.png';
import planningImg from '../assets/Planning.png';

const SHARED_FEATURES = [
  {
    icon: Wallet,
    title: 'Smart Expense Tracking',
    desc: 'Organize your daily spending.',
  },
  {
    icon: ShieldCheck,
    title: 'Budget Management',
    desc: 'Stay within your monthly budget.',
  },
  {
    icon: PieChart,
    title: 'Spending Insights',
    desc: 'Understand where your money goes.',
  },
];

const MODE_TEXT = {
  login: {
    heading: 'Make Every Rupee Count.',
    description:
      'Track your expenses, manage your monthly budget, and make smarter financial decisions.',
  },
  signup: {
    heading: 'Start Managing Your Money.',
    description:
      'Create your account and take control of your daily spending and monthly budget.',
  },
};

export default function AuthLayout({
  mode = 'login',
  children,
}) {
  const copy = mode === 'signup' ? MODE_TEXT.signup : MODE_TEXT.login;

  return (
    <div className="auth-split-page">
      {/* LEFT PANEL (50%): Logo + Interactive Character + Short Intro + 3 Features */}
      <aside className="auth-left-panel">
        <header className="auth-left-header">
          <Link to="/" className="auth-brand-link">
            <span className="auth-brand-badge">
              <img src={walletIcon} alt="Personal Expense Tracker" />
            </span>
            <span className="auth-brand-label">PERSONAL EXPENSE TRACKER</span>
          </Link>
        </header>

        <div className="auth-left-body">
          <div className="auth-character-wrapper">
            <img
              src={planningImg}
              alt="Personal Expense Planning"
              className="auth-planning-image"
            />
          </div>

          <div className="auth-intro-block">
            <h1 className="auth-intro-heading">{copy.heading}</h1>
            <p className="auth-intro-desc">{copy.description}</p>
          </div>

          <ul className="auth-features-list">
            {SHARED_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="auth-feature-row">
                  <span className="auth-feature-row-icon" aria-hidden="true">
                    <Icon size={15} />
                  </span>
                  <div className="auth-feature-row-text">
                    <span className="auth-feature-row-title">{item.title}</span>
                    <span className="auth-feature-row-desc">{item.desc}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* RIGHT PANEL (50%): Centered Auth Card */}
      <main className="auth-right-panel">
        <div className="auth-card-container">
          <div className="auth-mobile-brand">
            <img src={walletIcon} alt="Personal Expense Tracker" />
            <span>Personal Expense Tracker</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
