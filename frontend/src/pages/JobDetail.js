import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then((res) => setJob(res.data))
      .catch(() => setMessage({ type: 'danger', text: 'Job not found.' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setApplying(true);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/applications', { job_id: id, cover_letter: coverLetter });
      setMessage({ type: 'success', text: 'Application submitted successfully!' });
      setCoverLetter('');
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to apply.' });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!job) {
    return <div className="container py-5 text-center text-muted">Job not found.</div>;
  }

  return (
    <div className="container py-4" style={{ maxWidth: 800 }}>
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h3 className="fw-bold">{job.title}</h3>
          <div className="mb-3">
            <span className="badge bg-primary me-1">{job.job_type}</span>
            {job.department && <span className="badge bg-secondary me-1">{job.department}</span>}
            {job.location && <span className="badge bg-light text-dark border">{job.location}</span>}
          </div>

          <div className="row mb-3 small text-muted">
            {job.experience_required && <div className="col-sm-4"><strong>Experience:</strong> {job.experience_required}</div>}
            {job.salary_range && <div className="col-sm-4"><strong>Salary:</strong> {job.salary_range}</div>}
            <div className="col-sm-4"><strong>Vacancies:</strong> {job.vacancies}</div>
          </div>

          <h6>Description</h6>
          <p style={{ whiteSpace: 'pre-line' }}>{job.description}</p>

          {job.requirements && (
            <>
              <h6>Requirements</h6>
              <p style={{ whiteSpace: 'pre-line' }}>{job.requirements}</p>
            </>
          )}
        </div>
      </div>

      {job.status !== 'open' ? (
        <div className="alert alert-warning">This position is currently closed for applications.</div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-body">
            <h5>Apply for this Job</h5>
            {message.text && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}

            {!user ? (
              <p className="text-muted mb-0">
                Please <a href="/login">login</a> or <a href="/register">create a profile</a> to apply.
              </p>
            ) : user.role !== 'user' ? (
              <p className="text-muted mb-0">Admin accounts cannot apply for jobs.</p>
            ) : (
              <form onSubmit={handleApply}>
                <div className="mb-3">
                  <label className="form-label">Cover Letter (optional)</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Tell us why you're a great fit for this role..."
                  />
                </div>
                <button className="btn btn-primary" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
