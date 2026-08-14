import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMessage, setPwMessage] = useState({ type: '', text: '' });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    api.get('/users/profile').then((res) => setProfile(res.data));
  }, []);

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { name, phone, address, skills, experience, resume_url } = profile;
      await api.put('/users/profile', { name, phone, address, skills, experience, resume_url });
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Update failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    setPwMessage({ type: '', text: '' });
    try {
      await api.put('/users/change-password', pwForm);
      setPwMessage({ type: 'success', text: 'Password changed successfully.' });
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to change password.' });
    } finally {
      setPwSaving(false);
    }
  };

  if (!profile) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: 700 }}>
      <h4 className="mb-4">My Profile</h4>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          {message.text && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}
          <form onSubmit={handleSave}>
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input name="name" className="form-control" value={profile.name || ''} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input className="form-control" value={profile.email || ''} disabled />
            </div>
            <div className="mb-3">
              <label className="form-label">Phone</label>
              <input name="phone" className="form-control" value={profile.phone || ''} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Address</label>
              <input name="address" className="form-control" value={profile.address || ''} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Skills</label>
              <input
                name="skills"
                className="form-control"
                placeholder="e.g. React, Node.js, SQL"
                value={profile.skills || ''}
                onChange={handleChange}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Experience</label>
              <input
                name="experience"
                className="form-control"
                placeholder="e.g. 2 years"
                value={profile.experience || ''}
                onChange={handleChange}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Resume URL</label>
              <input
                name="resume_url"
                className="form-control"
                placeholder="Link to your resume (Google Drive, Dropbox, etc.)"
                value={profile.resume_url || ''}
                onChange={handleChange}
              />
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h6 className="mb-3">Change Password</h6>
          {pwMessage.text && <div className={`alert alert-${pwMessage.type} py-2`}>{pwMessage.text}</div>}
          <form onSubmit={handlePasswordChange}>
            <div className="mb-3">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
              />
            </div>
            <button className="btn btn-outline-primary" disabled={pwSaving}>
              {pwSaving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
