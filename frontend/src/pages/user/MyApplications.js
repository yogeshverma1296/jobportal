import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = () => {
    setLoading(true);
    api.get('/applications/my')
      .then((res) => setApplications(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    await api.delete(`/applications/${id}`);
    fetchApplications();
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h4 className="mb-4">My Applications</h4>

      {applications.length === 0 ? (
        <div className="text-center text-muted py-5">
          You haven't applied to any jobs yet. <Link to="/">Browse open positions</Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover bg-white shadow-sm align-middle">
            <thead className="table-light">
              <tr>
                <th>Job Title</th>
                <th>Department</th>
                <th>Location</th>
                <th>Applied On</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <Link to={`/jobs/${app.job_id}`}>{app.title}</Link>
                  </td>
                  <td>{app.department || '-'}</td>
                  <td>{app.location || '-'}</td>
                  <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                  <td><StatusBadge status={app.status} /></td>
                  <td>
                    {app.status === 'Pending' && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleWithdraw(app.id)}
                      >
                        Withdraw
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
