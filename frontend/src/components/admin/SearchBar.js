import React from 'react';

const SearchBar = ({ value, onChange }) => (
  <div className="relative w-full md:max-w-md">
    <input
      type="text"
      className="input-field pl-10 pr-10"
      placeholder="অর্ডার নম্বর / নাম / ফোন দিয়ে খুঁজুন..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
      >
        ✕
      </button>
    )}
  </div>
);

export default SearchBar;
