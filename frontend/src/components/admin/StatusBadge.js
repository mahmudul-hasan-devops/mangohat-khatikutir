import React from 'react';
import { STATUS_LABELS, STATUS_COLORS } from '../../utils/constants';

const StatusBadge = ({ status }) => {
  const label = STATUS_LABELS[status] || status;
  const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${colorClass}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
