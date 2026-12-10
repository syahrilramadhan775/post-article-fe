import type { ArticleStatus } from '../../domain/article';

const StatusLabels: Record<ArticleStatus, string> = {
  publish: 'Published',
  draft: 'Draft',
  thrash: 'Trashed',
};

export function StatusBadge({ status: Status }: { status: ArticleStatus }) {
  return <span className={`status-badge status-${Status}`}><span className="status-badge-dot" />{StatusLabels[Status]}</span>;
}
