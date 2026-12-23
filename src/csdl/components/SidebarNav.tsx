import {
  BookBookmark,
  BookOpen,
  Calculator,
  Database,
  Exam,
  House,
  Moon,
  Sun,
  WarningOctagon,
} from '@phosphor-icons/react';
import type { AppRoute, ThemeMode } from '../types/study';

interface SidebarNavProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  reviewCount: number;
  totalQuestions: number;
}

const NAV_ITEMS: Array<{
  id: AppRoute;
  label: string;
  shortLabel: string;
  icon: typeof House;
}> = [
  { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: House },
  { id: 'practice', label: 'Luyện câu hỏi', shortLabel: 'Luyện tập', icon: BookOpen },
  { id: 'exam', label: 'Thi thử PTIT (30 câu)', shortLabel: 'Thi thử', icon: Exam },
  { id: 'review', label: 'Ôn câu sai & Đánh dấu', shortLabel: 'Ôn sai', icon: WarningOctagon },
  { id: 'fd-lab', label: 'Máy tính PTH & Chuẩn', shortLabel: 'Máy tính PTH', icon: Calculator },
  { id: 'cheatsheet', label: 'Sổ tay 5 nhóm thi', shortLabel: 'Sổ tay', icon: BookBookmark },
];

export function SidebarNav({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  reviewCount,
  totalQuestions,
}: SidebarNavProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Điều hướng chính">
        <div className="brand-box">
          <div className="brand-mark" aria-hidden="true">
            <Database size={20} weight="bold" />
          </div>
          <div>
            <div className="brand-title">CSDL PTIT</div>
            <div className="brand-sub">INT1313 · {totalQuestions} câu offline</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={18} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
                <span>{item.id === 'practice' ? `Luyện ${totalQuestions} câu` : item.label}</span>
                {item.id === 'review' && reviewCount > 0 && (
                  <span className="nav-badge danger">{reviewCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn"
            style={{ width: '100%', justifyContent: 'flex-start' }}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? (
              <>
                <Sun size={16} aria-hidden="true" />
                Chuyển giao diện Sáng
              </>
            ) : (
              <>
                <Moon size={16} aria-hidden="true" />
                Chuyển giao diện Tối
              </>
            )}
          </button>
          <div className="text-sm muted" style={{ padding: '0 4px', fontSize: 12 }}>
            Nguồn: N1 2026, N1 p2 &amp; onthiptit ({totalQuestions} câu)
          </div>
        </div>
      </aside>

      {/* Mobile Header + Nav Strip */}
      <div className="mobile-bar">
        <div className="row" style={{ gap: 8 }}>
          <div className="brand-mark" style={{ width: 28, height: 28 }} aria-hidden="true">
            <Database size={16} weight="bold" />
          </div>
          <div>
            <div className="brand-title" style={{ fontSize: 14 }}>
              CSDL PTIT (INT1313)
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      <nav className="mobile-nav-strip" aria-label="Điều hướng di động">
        {NAV_ITEMS.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`btn btn-sm ${active ? 'btn-accent' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.shortLabel}
              {item.id === 'review' && reviewCount > 0 ? ` (${reviewCount})` : ''}
            </button>
          );
        })}
      </nav>
    </>
  );
}
