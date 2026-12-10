import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Eye, Feather, Sparkles } from 'lucide-react';
import { useApplicationServices } from '../../../../app/services-context';
import { ArticleStatuses, type ArticleDTO } from '../../domain/article';
import { EmptyState, ErrorState, LoadingState } from '../components/feedback-state';
import { PageHeading } from '../components/page-heading';
import { StatusBadge } from '../components/status-badge';

const PreviewPageSize = 6;

function formatPublishedDate(DateValue: string): string {
  if (!DateValue) return 'Recently';
  return new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(DateValue));
}


export function PreviewPage() {
  const { Articles: ArticleService } = useApplicationServices();
  const [Articles, SetArticles] = useState<ArticleDTO[]>([]);
  const [CurrentPage, SetCurrentPage] = useState(1);
  const [IsLoading, SetIsLoading] = useState(true);
  const [ErrorMessage, SetErrorMessage] = useState('');

  const LoadArticles = useCallback(async () => {
    SetIsLoading(true);
    SetErrorMessage('');
    try {
      const ArticleCollection = await ArticleService.getAllArticles();
      SetArticles(ArticleCollection.filter((Article) => Article.status === ArticleStatuses.Publish));
    } catch (LoadError) {
      SetErrorMessage(LoadError instanceof Error ? LoadError.message : 'Could not load published articles.');
    } finally {
      SetIsLoading(false);
    }
  }, [ArticleService]);

  useEffect(() => { void LoadArticles(); }, [LoadArticles]);

  const TotalPages = Math.max(1, Math.ceil(Articles.length / PreviewPageSize));
  const VisibleArticles = useMemo(() => Articles.slice((CurrentPage - 1) * PreviewPageSize, CurrentPage * PreviewPageSize), [Articles, CurrentPage]);

  function changePage(PageNumber: number) {
    SetCurrentPage(Math.min(Math.max(PageNumber, 1), TotalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <PageHeading eyebrow="THE READER EXPERIENCE" title="Preview" description="See how your published stories come together for your readers." action={<div className="preview-live-label"><span className="status-dot" /> LIVE PREVIEW</div>} />

      {IsLoading ? <LoadingState label="Preparing your reading experience..." /> : ErrorMessage ? <ErrorState message={ErrorMessage} onRetry={() => void LoadArticles()} /> : Articles.length === 0 ? (
        <div className="content-card preview-empty-card"><EmptyState title="Your story shelf is waiting" description="Published articles will appear here. When a draft is ready, publish it to share it with your readers." /></div>
      ) : (
        <div className="reader-preview">
          <div className="reader-masthead">
            <div className="reader-brand"><div className="reader-brand-mark">S</div><span>Post Article</span></div>
            <div className="reader-masthead-caption"><Sparkles size={14} /> Ideas worth sharing</div>
          </div>
          <div className="reader-section-heading"><div><span className="reader-section-kicker">THE LATEST EDITION</span><h3>Freshly published</h3></div><span className="reader-count"><Eye size={14} /> {Articles.length} {Articles.length === 1 ? 'story' : 'stories'}</span></div>
          <div className="reader-article-grid">
            {VisibleArticles.map((Article, ArticleIndex) => (
              <article className={`reader-article-card ${ArticleIndex === 0 && CurrentPage === 1 ? 'reader-article-featured' : ''}`} key={Article.id}>
                <div className="reader-card-topline"><span className="reader-category">{Article.category}</span><StatusBadge status={Article.status} /><span className="reader-article-number">{String((CurrentPage - 1) * PreviewPageSize + ArticleIndex + 1).padStart(2, '0')}</span></div>
                <h4>{Article.title}</h4>
                <p className="reader-article-content">{Article.content}</p>
                <div className="reader-card-footer"><span><CalendarDays size={13} /> {formatPublishedDate(Article.created_date)}</span><span><Clock3 size={13} /> {Math.max(1, Math.ceil(Article.content.trim().split(/\s+/).length / 200))} min read</span></div>
              </article>
            ))}
          </div>
          {TotalPages > 1 && <div className="reader-pagination"><button className="button button-secondary button-small" onClick={() => changePage(CurrentPage - 1)} disabled={CurrentPage === 1}><ArrowLeft size={14} /> Previous</button><div className="reader-page-numbers">{Array.from({ length: TotalPages }, (_, PageIndex) => PageIndex + 1).map((PageNumber) => <button key={PageNumber} className={`reader-page-number ${PageNumber === CurrentPage ? 'reader-page-number-active' : ''}`} onClick={() => changePage(PageNumber)}>{PageNumber}</button>)}</div><button className="button button-secondary button-small" onClick={() => changePage(CurrentPage + 1)} disabled={CurrentPage === TotalPages}>Next <ArrowRight size={14} /></button></div>}
          <footer className="reader-footer"><div className="reader-footer-brand"><Feather size={15} /> Post Articles</div><span>Made for ideas that move us forward.</span></footer>
        </div>
      )}
    </>
  );
}
