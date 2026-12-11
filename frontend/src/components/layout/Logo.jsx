import React from 'react';
import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', light = false }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} rounded-xl bg-navy-800 flex items-center justify-center shadow-sm group-hover:bg-teal-600 transition-colors`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-cyan-300"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="18" cy="6" r="2.2" />
          <circle cx="12" cy="18" r="2.5" />
          <path d="M7.8 7.4L10.8 15.8" />
          <path d="M16.2 7.4L13.2 15.8" />
          <path d="M8.2 6H15.8" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display ${textSize} font-bold tracking-tight ${
            light ? 'text-white' : 'text-navy-800'
          }`}
        >
          Medi<span className="text-teal-600">Connect</span>
        </span>
        <span className={`text-[10px] font-medium tracking-wider uppercase ${light ? 'text-sky-200' : 'text-slate-400'}`}>
          Graph Healthcare
        </span>
      </div>
    </Link>
  );
}
