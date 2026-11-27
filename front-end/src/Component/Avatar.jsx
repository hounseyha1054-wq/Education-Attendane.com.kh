import React, { useState } from 'react';

const Avatar = ({ src, name = 'User', size = 'md', className = '' }) => {
  const [failed, setFailed] = useState(false);

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-10 h-10 text-sm',
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  if (!src || failed) {
    return (
      <div
        className={`${sizes[size] || sizes.md} rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-semibold flex items-center justify-center shrink-0 select-none ${className}`}
        title={name}
      >
        {initials || 'U'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className={`${sizes[size] || sizes.md} rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 ${className}`}
    />
  );
};

export default Avatar;
