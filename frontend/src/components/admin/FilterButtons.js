import React from 'react';

const filters = [
  { value: 'all', label: 'সকল' },
  { value: 'pending', label: 'অপেক্ষমান' },
  { value: 'confirmed', label: 'কনফার্ম' },
  { value: 'shipped', label: 'পাঠানো' },
  { value: 'delivered', label: 'ডেলিভার্ড' },
  { value: 'cancelled', label: 'বাতিল' },
];

const FilterButtons = ({ active, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {filters.map((f) => (
      <button
        key={f.value}
        type="button"
        onClick={() => onChange(f.value)}
        className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
          active === f.value
            ? 'bg-mango-500 text-white'
            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
        }`}
      >
        {f.label}
      </button>
    ))}
  </div>
);

export default FilterButtons;
