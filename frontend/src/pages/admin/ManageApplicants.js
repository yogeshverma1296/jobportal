import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const STATUS_OPTIONS = ['Pending', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function ManageApplicants() {
  const [tab, setTab] = useState('applications'); // 'applications' | 'users'
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [jobFilter, setJobFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/applications', { params: { job_id: jobFilter || undefined, status: statusFilter || undefined } }),
      api.get('/users'),
      api.get('/jobs')
    ]).then(([appsRes, usersRes, jobsRes]) => {
      setApplications(appsRes.data);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobFilter, statusFilter]);

  const handleStatusChange = async (appId, status) => {
    await api.put(`/applications/${appId}/status`, { status });
    fetchAll();
  };

  const handleDeleteApplication = async (id) => {
    if (!window.confirm('Delete this application record?')) return;
    await api.delete(`/applications/${id}`);
    fetchAll();
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this applicant account? Their applications will also be removed.')) return;
    await api.delete(`/users/${id}`);
    setSelectedUser(null);
    fetchAll();
  };

  const viewUser = async (id) => {
    const res = await api.get(`/users/${id}`);
    setSelectedUser(res.data);
  };

  return (
    <div>
      <h4 className="mb-4">Applicants</h4>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button className={`nav-link ${tab === 'applications' ? 'active' : ''}`} onClick={() => setTab('applications')}>
            Applications
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
            Registered Users
          </button>
        </li>
      </ul>

      {tab === 'applications' && (
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <select className="form-select" value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
                  <option value="">All Jobs</option>
                  {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="">All Statuses</option>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
            ) : applications.length === 0 ? (
              <p className="text-muted mb-0">No applications found.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Applicant</th>
                      <th>Job</th>
                      <th>Applied</th>
                      <th>Status</th>
                      <th style={{ width: 200 }}>Update Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <div>{app.applicant_name}</div>
                          <div className="text-muted small">{app.applicant_email}</div>
                        </td>
                        <td>{app.job_title}</td>
                        <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                        <td><StatusBadge status={app.status} /></td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          >
                            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteApplication(app.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card shadow-sm">
          <div className="card-body">
            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
            ) : users.length === 0 ? (
              <p className="text-muted mb-0">No registered applicants yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Registered</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone || '-'}</td>
                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                        <td>
                          <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => viewUser(u.id)}>
                            View
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteUser(u.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{selectedUser.name}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedUser(null)}></button>
              </div>
              <div className="modal-body">
                <p className="mb-1"><strong>Email:</strong> {selectedUser.email}</p>
                <p className="mb-1"><strong>Phone:</strong> {selectedUser.phone || '-'}</p>
                <p className="mb-1"><strong>Address:</strong> {selectedUser.address || '-'}</p>
                <p className="mb-1"><strong>Skills:</strong> {selectedUser.skills || '-'}</p>
                <p className="mb-1"><strong>Experience:</strong> {selectedUser.experience || '-'}</p>
                {selectedUser.resume_url && (
                  <p className="mb-3">
                    <strong>Resume:</strong>{' '}
                    <a href={selectedUser.resume_url} target="_blank" rel="noreferrer">View Resume</a>
                  </p>
                )}

                <hr />
                <h6>Applications</h6>
                {selectedUser.applications?.length === 0 ? (
                  <p className="text-muted">No applications yet.</p>
                ) : (
                  <ul className="list-group">
                    {selectedUser.applications?.map((a) => (
                      <li key={a.id} className="list-group-item d-flex justify-content-between align-items-center">
                        {a.job_title}
                        <StatusBadge status={a.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-danger" onClick={() => handleDeleteUser(selectedUser.id)}>
                  Delete Applicant
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedUser(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
