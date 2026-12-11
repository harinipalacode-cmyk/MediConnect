import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-navy-100 text-navy-800',
        teal: 'bg-teal-50 text-teal-700 border border-teal-200',
        cyan: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
        amber: 'bg-amber-50 text-amber-700 border border-amber-200',
        slate: 'bg-slate-100 text-slate-600 border border-slate-200',
        verified: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
