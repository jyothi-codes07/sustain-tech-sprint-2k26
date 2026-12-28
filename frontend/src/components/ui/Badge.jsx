import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';

const STATUS_MAP = {
  Pending: {
    className: 'bg-amber-pending text-on-amber-pending',
    icon: Clock,
  },
  Assigned: {
    className: 'bg-surface-container text-on-surface',
    icon: UserCheck,
  },
  'In Progress': {
    className: 'bg-secondary-container text-on-secondary-container',
    icon: Wrench,
  },
  'Awaiting Verification': {
    className: 'bg-amber-pending text-on-amber-pending',
    icon: ShieldCheck,
  },
  Resolved: {
    className: 'bg-mint-positive text-on-mint-positive',
    icon: CheckCircle2,
  },
  'Rework Required': {
    className: 'bg-coral-urgent text-on-coral-urgent',
    icon: AlertTriangle,
  },
  'Unable to Complete': {
    className: 'bg-coral-urgent text-on-coral-urgent',
    icon: Ban,
  },
  'Duplicate Confirmed': {
    className: 'bg-surface-container-high text-on-surface-variant',
    icon: Ban,
  },
  'Due Tomorrow': {
    className: 'bg-amber-pending text-on-amber-pending',
    icon: Clock,
  },
  Healthy: {
    className: 'bg-mint-positive text-on-mint-positive',
    icon: CheckCircle2,
  },
  Scheduled: {
    className: 'bg-surface-container text-on-surface-variant',
    icon: Clock,
  },
};

export function StatusBadge({ status, className = '' }) {
  const config = STATUS_MAP[status] || STATUS_MAP.Pending;
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md whitespace-nowrap shrink-0 ${config.className} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

const PRIORITY_MAP = {
  High: 'bg-coral-urgent text-on-coral-urgent',
  Urgent: 'bg-coral-urgent text-on-coral-urgent',
  Medium: 'bg-amber-pending text-on-amber-pending',
  Low: 'bg-surface-container text-on-surface-variant',
};

export function PriorityBadge({ priority, className = '' }) {
  const style = PRIORITY_MAP[priority] || PRIORITY_MAP.Medium;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-md whitespace-nowrap shrink-0 ${style} ${className}`}
    >
      {priority}
    </span>
  );
}
