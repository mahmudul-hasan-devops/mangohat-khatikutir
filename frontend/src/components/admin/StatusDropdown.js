import React from 'react';
import { ALLOWED_TRANSITIONS, STATUS_LABELS } from '../../utils/constants';

const StatusDropdown = ({ currentStatus, value, onChange }) => {
  const nextOptions = ALLOWED_TRANSITIONS[currentStatus] || [];
  const options = [currentStatus, ...nextOptions.filter((s) => s !== currentStatus)];

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="input-field"
    >
      {options.map((status) => (
        <option key={status} value={status}>
          {STATUS_LABELS[status] || status}
          {status === currentStatus ? ' (বর্তমান)' : ''}
        </option>
      ))}
    </select>
  );
};

export default StatusDropdown;
