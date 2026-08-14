import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/jobs'),
      api.get('/applications'),
      api.get('/users')
    ]).then(([jobsRes, appsRes, usersRes]) => {
      setJobs(jobsRes.data);
      setApplications(appsRes.data);
      setUsers(usersRes.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  const openJobs = jobs.filter((j) => j.status === 'open').length;
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const recentApps = applications.slice(0, 6);

  const stats = [
    { label: 'Total Jobs', value: jobs.length, icon: 'bi-briefcase', color: 'primary', link: '/admin/jobs' },
    { label: 'Open Jobs', value: openJobs, icon: 'bi-door-open', color: 'success', link: '/admin/jobs' },
    { label: 'Total Applicants', value: users.length, icon: 'bi-people', color: 'info', link: '/admin/applicants' },
    { label: 'Pending Applications', value: pendingApps, icon: 'bi-hourglass-split', color: 'warning', link: '/admin/applicants' }
  ];

  return (
    <div>
      <h4 className="mb-4">Dashboard Overview</h4>

      <div className="row g-3 mb-4">
        {stats.map((s) => (
          <div className="col-md-3" key={s.label}>
            <Link to={s.link} className="text-decoration-none">
              <div className={`card shadow-sm border-0 border-start border-4 border-${s.color}`}>
                <div className="card-body">
                  <p className="text-muted small mb-1">{s.label}</p>
                  <h3 className="mb-0">{s.value}</h3>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h6 className="mb-3">Recent Applications</h6>
          {recentApps.length === 0 ? (
            <p className="text-muted mb-0">No applications yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Job</th>
                    <th>Applied</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApps.map((a) => (
                    <tr key={a.id}>
                      <td>{a.applicant_name}</td>
                      <td>{a.job_title}</td>
                      <td>{new Date(a.applied_at).toLocaleDateString()}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
