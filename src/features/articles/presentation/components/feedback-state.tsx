import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function LoadingState({ label: Label = 'Loading your articles...' }: { label?: string }) {
  return <div className="feedback-state"><LoaderCircle className="loading-spinner" size={25} /><strong>{Label}</strong><span>This should only take a moment.</span></div>;
}

export function ErrorState({ message: Message, onRetry: OnRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="feedback-state feedback-error">
      <div className="feedback-error-icon"><AlertCircle size={20} /></div>
      <strong>We couldn’t load your content</strong>
      <span>{Message}</span>
      <button className="button button-secondary button-small" onClick={OnRetry}><RefreshCw size={14} /> Try again</button>
    </div>
  );
}

export function EmptyState({ title: Title, description: Description, action: Action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><span>✳</span></div>
      <strong>{Title}</strong>
      <p>{Description}</p>
      {Action}
    </div>
  );
}
