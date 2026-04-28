export type Status = 'idle' | 'running' | 'preview' | 'passed' | 'failed' | 'error';

const LABELS: Record<Status, string> = {
  idle: 'Standby',
  running: 'Computing',
  preview: 'Preview',
  passed: 'Verified',
  failed: 'Mismatch',
  error: 'Exception',
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge ${status}`}>{LABELS[status]}</span>;
}
