import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowDownUp, BookOpenText, Clock3, FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApplicationServices } from '../../../../app/services-context';
import { ArticleStatuses, type ArticleDTO, type ArticleStatus } from '../../domain/article';
import { EmptyState, ErrorState, LoadingState } from '../components/feedback-state';
import { PageHeading } from '../components/page-heading';

type ArticleTab = ArticleStatus;

const ArticleTabs: { status: ArticleTab; label: string }[] = [
  { status: ArticleStatuses.Publish, label: 'Published' },
  { status: ArticleStatuses.Draft, label: 'Drafts' },
  { status: ArticleStatuses.Thrash, label: 'Trashed' },
];

function formatUpdatedDate(DateValue: string): string {
  if (!DateValue) return '—';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(DateValue));
}

export function AllPostsPage() {
  const { Articles: ArticleService } = useApplicationServices();
  const Navigate = useNavigate();
  const Location = useLocation();
  const [Articles, SetArticles] = useState<ArticleDTO[]>([]);
  const [ActiveTab, SetActiveTab] = useState<ArticleTab>(ArticleStatuses.Publish);
  const [SearchTerm, SetSearchTerm] = useState('');
  const [IsLoading, SetIsLoading] = useState(true);
  const [ErrorMessage, SetErrorMessage] = useState('');
  const [ActionMessage, SetActionMessage] = useState('');
  const [IsMutating, SetIsMutating] = useState<number | null>(null);

  const LoadArticles = useCallback(async () => {
    SetIsLoading(true);
    SetErrorMessage('');
    try {
      const ArticleCollection = await ArticleService.getAllArticles();
      SetArticles(ArticleCollection);
    } catch (LoadError) {
      SetErrorMessage(LoadError instanceof Error ? LoadError.message : 'Unexpected error while loading articles.');
    } finally {
      SetIsLoading(false);
    }
  }, [ArticleService]);

  useEffect(() => { void LoadArticles(); }, [LoadArticles]);

  useEffect(() => {
    const NavigationState = Location.state as { message?: string } | null;
    if (NavigationState?.message) SetActionMessage(NavigationState.message);
  }, [Location.state]);

  const ArticleCounts = useMemo(() => ({
    publish: Articles.filter((Article) => Article.status === ArticleStatuses.Publish).length,
    draft: Articles.filter((Article) => Article.status === ArticleStatuses.Draft).length,
    thrash: Articles.filter((Article) => Article.status === ArticleStatuses.Thrash).length,
  }), [Articles]);

  const VisibleArticles = useMemo(() => Articles
    .filter((Article) => Article.status === ActiveTab)
    .filter((Article) => `${Article.title} ${Article.category}`.toLowerCase().includes(SearchTerm.toLowerCase())),
  [Articles, ActiveTab, SearchTerm]);

  async function handleMoveArticleToTrash(Article: ArticleDTO) {
    const IsConfirmed = window.confirm(`Move “${Article.title}” to Trashed?`);
    if (!IsConfirmed) return;

    SetIsMutating(Article.id);
    SetActionMessage('');
    try {
      await ArticleService.updateArticleStatus(Article.id, ArticleStatuses.Thrash);
      SetArticles((CurrentArticles) => CurrentArticles.map((CurrentArticle) =>
        CurrentArticle.id === Article.id ? { ...CurrentArticle, status: ArticleStatuses.Thrash } : CurrentArticle));
      SetActionMessage('Article moved to Trashed.');
    } catch (ActionError) {
      SetActionMessage(ActionError instanceof Error ? ActionError.message : 'Could not move this article.');
    } finally {
      SetIsMutating(null);
    }
  }

  async function handleDeleteTrashedArticle(Article: ArticleDTO) {
    const IsConfirmed = window.confirm(`Delete “${Article.title}” permanently? This action cannot be undone.`);
    if (!IsConfirmed) return;

    SetIsMutating(Article.id);
    SetActionMessage('');
    try {
      await ArticleService.deleteArticle(Article.id);
      SetArticles((CurrentArticles) => CurrentArticles.filter((CurrentArticle) => CurrentArticle.id !== Article.id));
      SetActionMessage('Article permanently deleted.');
    } catch (ActionError) {
      SetActionMessage(ActionError instanceof Error ? ActionError.message : 'Could not delete this article.');
    } finally {
      SetIsMutating(null);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="YOUR CONTENT LIBRARY"
        title="All posts"
        description="A quiet place to collect, shape, and publish your ideas."
        action={<Link to="/add-new" className="button button-primary"><Plus size={16} /> New article</Link>}
      />

      <section className="overview-strip" aria-label="Article overview">
        <div className="overview-item">
          <div className="overview-icon"><FileText size={19} /></div>
          <div className="overview-copy"><span className="overview-label">Total articles</span><strong>{Articles.length}</strong><span className="overview-caption">Across your workspace</span></div>
        </div>
        <div className="overview-item">
          <div className="overview-icon"><BookOpenText size={19} /></div>
          <div className="overview-copy"><span className="overview-label">Published</span><strong>{ArticleCounts.publish}</strong><span className="overview-caption">Live and visible</span></div>
        </div>
        <div className="overview-item">
          <div className="overview-icon"><Clock3 size={19} /></div>
          <div className="overview-copy"><span className="overview-label">Drafts</span><strong>{ArticleCounts.draft}</strong><span className="overview-caption">Still in progress</span></div>
        </div>
        <div className="overview-item">
          <div className="overview-icon"><Trash2 size={19} /></div>
          <div className="overview-copy"><span className="overview-label">Trashed</span><strong>{ArticleCounts.thrash}</strong><span className="overview-caption">Moved to trash</span></div>
        </div>
      </section>

      <section className="content-card posts-card">
        <div className="card-toolbar">
          <div className="tabs" role="tablist" aria-label="Article status">
            {ArticleTabs.map((ArticleTabItem) => (
              <button
                key={ArticleTabItem.status}
                role="tab"
                aria-selected={ActiveTab === ArticleTabItem.status}
                className={`tab-button ${ActiveTab === ArticleTabItem.status ? 'tab-button-active' : ''}`}
                onClick={() => { SetActiveTab(ArticleTabItem.status); SetActionMessage(''); }}
              >
                {ArticleTabItem.label}<span className="tab-count">{ArticleCounts[ArticleTabItem.status]}</span>
              </button>
            ))}
          </div>
          <label className="search-field"><Search size={15} /><input value={SearchTerm} onChange={(Event) => SetSearchTerm(Event.target.value)} placeholder="Search articles..." aria-label="Search articles" /></label>
        </div>

        {ActionMessage && <div className={`inline-message ${ActionMessage.includes('Could not') || ActionMessage.includes('cannot') ? 'inline-message-error' : ''}`}>{ActionMessage}</div>}

        {IsLoading ? <LoadingState /> : ErrorMessage ? <ErrorState message={ErrorMessage} onRetry={() => void LoadArticles()} /> : VisibleArticles.length === 0 ? (
          <EmptyState
            title={SearchTerm ? 'No matching articles' : `No ${ActiveTab === 'publish' ? 'published articles' : ActiveTab === 'draft' ? 'drafts' : 'trashed articles'} yet`}
            description={SearchTerm ? 'Try a different title or category.' : 'Your content will appear here when it is ready.'}
            action={!SearchTerm && ActiveTab !== ArticleStatuses.Thrash ? <Link className="button button-secondary button-small" to="/add-new"><Plus size={14} /> Create an article</Link> : undefined}
          />
        ) : (
          <div className="table-wrap">
            <table className="article-table">
              <thead><tr><th>ARTICLE</th><th>CATEGORY</th><th>LAST UPDATED</th><th className="actions-heading">ACTIONS</th></tr></thead>
              <tbody>
                {VisibleArticles.map((Article) => (
                  <tr key={Article.id}>
                    <td>
                      <div className="article-title-cell">
                        <div className="article-file-icon"><FileText size={16} /></div>
                        <div className="article-title-copy"><Link to={`/articles/${Article.id}/edit`} className="article-title-link">{Article.title}</Link><span>Article · #{Article.id}</span></div>
                      </div>
                    </td>
                    <td><span className="category-tag">{Article.category}</span></td>
                    <td><span className="date-cell"><Clock3 size={13} />{formatUpdatedDate(Article.updated_date)}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="icon-button action-edit" aria-label={`Edit ${Article.title}`} title="Edit article" onClick={() => Navigate(`/articles/${Article.id}/edit`)}><Pencil size={15} /></button>
                        {ActiveTab === ArticleStatuses.Thrash ? (
                          <button className="icon-button action-delete" aria-label={`Delete ${Article.title} permanently`} title="Delete permanently" disabled={IsMutating === Article.id} onClick={() => void handleDeleteTrashedArticle(Article)}><Trash2 size={15} /></button>
                        ) : (
                          <button className="icon-button action-delete" aria-label={`Move ${Article.title} to trash`} title="Move to trash" disabled={IsMutating === Article.id} onClick={() => void handleMoveArticleToTrash(Article)}><Trash2 size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-bottom"><span>Showing <strong>{VisibleArticles.length}</strong> {VisibleArticles.length === 1 ? 'article' : 'articles'}</span><span className="table-bottom-hint"><ArrowDownUp size={13} /> Ordered by latest first</span></div>
          </div>
        )}
      </section>
    </>
  );
}
