import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpenText,
  FileText,
  Menu,
  Plus,
} from 'lucide-react';

const NavigationItems = [
  { label: 'All Posts', path: '/all-posts', icon: FileText },
  { label: 'Add New', path: '/add-new', icon: Plus },
  { label: 'Preview', path: '/preview', icon: BookOpenText },
];

function getPageTitle(CurrentPath: string): string {
  if (CurrentPath.startsWith('/articles/')) return 'Edit Article';
  if (CurrentPath === '/add-new') return 'Add New';
  if (CurrentPath === '/preview') return 'Preview';
  return 'All Posts';
}

export function AppShell({ children: Children }: { children: ReactNode }) {
  const [IsSidebarOpen, SetIsSidebarOpen] = useState(false);
  const CurrentLocation = useLocation();
  const PageTitle = getPageTitle(CurrentLocation.pathname);

  function closeSidebar() {
    SetIsSidebarOpen(false);
  }

  return (
    <div className="app-frame">
      {IsSidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={closeSidebar} />}

      <aside className={`sidebar ${IsSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true"><BookOpenText size={22} strokeWidth={1.9} /></div>
          <div className="brand-copy">
            <strong>POST ARTICLE</strong>
            <span>ARTICLE MANAGEMENT</span>
          </div>
        </div>

        <div className="sidebar-section-label">MENU</div>
        <nav className="primary-navigation" aria-label="Main navigation">
          {NavigationItems.map((NavigationItem) => {
            const NavigationIcon = NavigationItem.icon;
            return (
              <NavLink
                key={NavigationItem.path}
                to={NavigationItem.path}
                onClick={closeSidebar}
                className={({ isActive: IsActive }) => `navigation-link ${IsActive ? 'navigation-link-active' : ''}`}
              >
                <NavigationIcon size={19} strokeWidth={1.8} />
                <span>{NavigationItem.label}</span>
              </NavLink>
            );
          })}
        </nav>

        
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-title-row">
            <button className="icon-button mobile-menu-button" onClick={() => SetIsSidebarOpen(true)} aria-label="Open navigation" type="button"><Menu size={20} /></button>
            <h1>{PageTitle.toUpperCase()}</h1>
            <div className="topbar-right">
              <span className="topbar-status">Post Articles Web</span>
            </div>
          </div>
          <div className="breadcrumb"><span>Dashboard</span><span className="breadcrumb-divider">/</span><strong>{PageTitle}</strong></div>
        </header>

        <div className="page-content">{Children}</div>
        <footer className="app-footer"><span>Article Management System</span></footer>
      </main>
    </div>
  );
}
