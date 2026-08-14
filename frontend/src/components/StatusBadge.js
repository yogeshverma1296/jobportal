import React from 'react';

const STATUS_COLORS = {
  Pending: 'secondary',
  Shortlisted: 'info',
  Interview: 'warning',
  Selected: 'success',
  Rejected: 'danger',
  open: 'success',
  closed: 'danger'
};

export default function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || 'secondary';
  return <span className={`badge bg-${color} status-badge`}>{status}</span>;
}
