import React from 'react';

export default function RiskBadge({ level }) {
  const normalized = (level || '').toLowerCase();
  
  let bgClass = 'bg-green-50 text-green-700 border-green-200';
  let dotClass = 'bg-green-500';
  let text = 'Low';

  if (normalized === 'medium') {
    bgClass = 'bg-yellow-50 text-yellow-700 border-yellow-200';
    dotClass = 'bg-yellow-500';
    text = 'Medium';
  } else if (normalized === 'high') {
    bgClass = 'bg-orange-50 text-orange-700 border-orange-200';
    dotClass = 'bg-orange-500';
    text = 'High';
  } else if (normalized === 'critical') {
    bgClass = 'bg-red-50 text-red-700 border-red-200';
    dotClass = 'bg-red-500';
    text = 'Critical';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${bgClass}`}>
      <span className={`w-1.5 h-1.5 mr-1.5 rounded-full ${dotClass}`}></span>
      {text}
    </span>
  );
}
