import React from 'react';
import { Loader2 } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-default)]">
    <div className="space-y-1 max-w-2xl">
      <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
        {title}
      </h1>
      {description && (
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        {actions}
      </div>
    )}
  </div>
);

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white border border-transparent shadow-xs disabled:opacity-50',
  secondary:
    'bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] disabled:opacity-50',
  ghost:
    'bg-transparent hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent disabled:opacity-50',
  danger:
    'bg-[var(--danger-soft)] hover:bg-rose-100 dark:hover:bg-rose-950/60 text-[var(--danger-text)] border border-[var(--danger-border)] disabled:opacity-50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
  md: 'h-9 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-5 text-sm rounded-lg gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    {...props}
  >
    {loading ? (
      <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} />
    ) : icon ? (
      <span className="inline-flex items-center shrink-0">{icon}</span>
    ) : null}
    {children && <span>{children}</span>}
  </button>
);

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  ariaLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  fullWidth = false,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] ${
        fullWidth ? 'w-full' : ''
      }`}
    >
      {options.map(opt => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`${
              fullWidth ? 'flex-1' : ''
            } inline-flex items-center justify-center whitespace-nowrap font-medium rounded-[4px] transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-sm'
            } ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`tw-skeleton rounded-md ${className}`} />
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 4,
  cols = 5,
}) => (
  <div className="w-full divide-y divide-[var(--border-default)]">
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="grid gap-4 py-3.5 px-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((__, c) => (
          <Skeleton key={c} className={`h-4 ${c === 0 ? 'w-3/4' : 'w-1/2 ml-auto'}`} />
        ))}
      </div>
    ))}
  </div>
);

export const OutputSkeleton: React.FC<{ lines?: number }> = ({ lines = 6 }) => (
  <div className="space-y-2.5 py-2" aria-busy="true" aria-label="Loading result">
    {Array.from({ length: lines }).map((_, idx) => (
      <Skeleton
        key={idx}
        className={`h-3.5 ${
          idx === lines - 1 ? 'w-2/5' : idx % 3 === 1 ? 'w-5/6' : 'w-full'
        }`}
      />
    ))}
  </div>
);

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6">
    <p className="text-sm font-medium text-[var(--text-primary)] mb-1">{title}</p>
    <p className="text-xs text-[var(--text-muted)] max-w-sm leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const fieldBaseClass =
  'w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-sm transition-colors duration-150 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15';

export const panelClass =
  'rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]';
