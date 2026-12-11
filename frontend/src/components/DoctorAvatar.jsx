import React from 'react';
import { getInitials } from '../lib/utils';

export function DoctorAvatar({ doctor, size = 'md' }) {
  const dims =
    size === 'lg' ? 'h-16 w-16 text-lg' : size === 'sm' ? 'h-10 w-10 text-xs' : 'h-12 w-12 text-sm';
  const bg = doctor?.avatarColor || '#0f2942';

  return (
    <div
      className={`${dims} rounded-2xl flex items-center justify-center font-display font-bold text-white shadow-sm shrink-0 relative`}
      style={{ backgroundColor: bg }}
    >
      {getInitials(doctor?.name || 'DR')}
      <span
        className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-cyan-400"
        title="MediConnect Profile"
      />
    </div>
  );
}
