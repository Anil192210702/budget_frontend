import { useEffect, useRef, useState } from 'react';
import { Camera, Save, Lock, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { validatePhone, validateUsername } from '../utils/validation';

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { showNotification } = useNotification();
  const fileInputRef = useRef(null);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFullName(user?.fullName || '');
    setPhone(user?.phone || '');
    setAvatar(user?.avatar || '');
  }, [user]);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showNotification('Please select a valid image file.', 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showNotification('Image size must be under 2 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    setFullName(user?.fullName || '');
    setPhone(user?.phone || '');
    setAvatar(user?.avatar || '');
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    showNotification('Changes discarded.', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    const nameErr = validateUsername(fullName);
    if (nameErr) nextErrors.fullName = nameErr;

    const phoneErr = validatePhone(phone);
    if (phoneErr) nextErrors.phone = phoneErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showNotification('Please fix the highlighted profile errors.', 'error');
      return;
    }

    setIsSaving(true);
    const result = await updateProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      avatar,
    });
    setIsSaving(false);

    if (result.success) {
      showNotification('Profile updated successfully.', 'success');
    } else {
      showNotification(result.error || 'Could not update profile.', 'error');
    }
  };

  return (
    <div className="profile-page-container">
      {/* 1. Profile Page Header */}
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="page-heading">Profile</h2>
          <p className="page-subheading">
            Manage your personal details and profile picture.
          </p>
        </div>
      </div>

      {/* 2. Profile Information Card */}
      <section className="card" aria-label="Profile information">
        <div className="profile-summary-row">
          <div className="profile-summary-info">
            <div className="profile-avatar-lg">
              {avatar ? (
                <img src={avatar} alt={fullName || 'Profile'} />
              ) : (
                getInitials(fullName || user?.fullName)
              )}
            </div>

            <div style={{ minWidth: 0 }}>
              <h3 className="profile-summary-name">{user?.fullName || 'User'}</h3>
              <p className="profile-summary-email">{user?.email}</p>
            </div>
          </div>

          <div className="profile-summary-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageSelect}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={15} />
              <span>Change Picture</span>
            </button>
            {avatar && (
              <button
                type="button"
                className="btn btn-ghost btn-sm text-danger"
                onClick={() => setAvatar('')}
              >
                <Trash2 size={15} />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Personal Information Section */}
      <section className="card" aria-labelledby="personal-info-heading">
        <div className="settings-card-header">
          <h3 id="personal-info-heading" className="card-title">
            Personal Information
          </h3>
          <p className="card-subtitle">Update your personal details below.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="profile-form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                className={`form-input ${errors.fullName ? 'error' : ''}`}
                placeholder="Enter username (letters, numbers, _, -)"
                value={fullName}
                onBlur={() =>
                  setErrors((p) => ({ ...p, fullName: validateUsername(fullName) }))
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setFullName(val);
                  if (errors.fullName) {
                    setErrors((p) => ({ ...p, fullName: validateUsername(val) }));
                  }
                }}
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <input
                  id="profile-email"
                  type="email"
                  className="form-input has-readonly-badge"
                  value={user?.email || ''}
                  readOnly
                  disabled
                />
                <span className="input-readonly-badge" aria-hidden="true">
                  <Lock size={13} />
                  <span>Read-only</span>
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-phone">
                Phone Number
              </label>
              <input
                id="profile-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="10-digit mobile (6-9...)"
                value={phone}
                onBlur={() =>
                  setErrors((p) => ({ ...p, phone: validatePhone(phone) }))
                }
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setPhone(digits);
                  if (errors.phone) {
                    setErrors((p) => ({ ...p, phone: validatePhone(digits) }));
                  }
                }}
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="profile-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              <Save size={16} />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
