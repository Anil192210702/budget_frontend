import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileDropdown() {
  const { user, logout } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    showNotification('Logged out successfully.', 'info');
    navigate('/login');
  };

  return (
    <div className="profile-dropdown-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="profile-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <div className="profile-avatar">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.fullName} />
          ) : (
            getInitials(user?.fullName)
          )}
        </div>
        <span className="profile-trigger-name">{user?.fullName || 'User'}</span>
        <ChevronDown size={15} className="text-secondary" />
      </button>

      {open && (
        <div className="profile-menu" role="menu">
          <div className="profile-menu-header">
            <div className="profile-menu-name">{user?.fullName}</div>
            <div className="profile-menu-email">{user?.email}</div>
          </div>

          <button
            type="button"
            className="profile-menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              navigate('/profile');
            }}
          >
            <User size={16} />
            <span>Profile</span>
          </button>

          <button
            type="button"
            className="profile-menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              navigate('/settings');
            }}
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="profile-menu-item danger"
            role="menuitem"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
