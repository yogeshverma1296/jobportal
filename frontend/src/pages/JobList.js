import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchJobs = async (query = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/jobs${query ? `?search=${encodeURIComponent(query)}` : ''}`);
      // Only show open jobs on the public listing
      setJobs(res.data.filter((j) => j.status === 'open'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(search);
  };

  return (
    <div className="container py-4">
      <div className="text-center mb-4">
        <h2 className="fw-bold">Find Your Next Opportunity</h2>
        <p className="text-muted">Browse open positions and apply in a few clicks</p>
      </div>

      <form className="row justify-content-center mb-4" onSubmit={handleSearch}>
        <div className="col-md-6 d-flex gap-2">
          <input
            className="form-control"
            placeholder="Search jobs by title or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Search</button>
        </div>
      </form>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
        </div>
      ) : jobs.length === 0 ? (
        <p className="text-center text-muted">No open positions right now. Check back soon!</p>
      ) : (
        <div className="row g-4">
          {jobs.map((job) => (
            <div className="col-md-6 col-lg-4" key={job.id}>
              <div className="card h-100 shadow-sm card-hover">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{job.title}</h5>
                  <div className="mb-2">
                    <span className="badge bg-light text-dark border me-1">{job.job_type}</span>
                    {job.location && <span className="badge bg-light text-dark border">{job.location}</span>}
                  </div>
                  <p className="card-text text-muted small flex-grow-1">
                    {job.description.length > 110 ? job.description.slice(0, 110) + '...' : job.description}
                  </p>
                  {job.salary_range && (
                    <p className="mb-2 small"><strong>Salary:</strong> {job.salary_range}</p>
                  )}
                  <Link to={`/jobs/${job.id}`} className="btn btn-outline-primary btn-sm mt-auto">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
