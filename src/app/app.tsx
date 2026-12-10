import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../features/articles/presentation/components/app-shell';
import { AddArticlePage } from '../features/articles/presentation/pages/add-article-page';
import { AllPostsPage } from '../features/articles/presentation/pages/all-posts-page';
import { EditArticlePage } from '../features/articles/presentation/pages/edit-article-page';
import { PreviewPage } from '../features/articles/presentation/pages/preview-page';

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/all-posts" replace />} />
        <Route path="/all-posts" element={<AllPostsPage />} />
        <Route path="/add-new" element={<AddArticlePage />} />
        <Route path="/articles/:articleId/edit" element={<EditArticlePage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="*" element={<Navigate to="/all-posts" replace />} />
      </Routes>
    </AppShell>
  );
}
