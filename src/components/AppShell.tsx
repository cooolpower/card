import {
  Cloud,
  CloudOff,
  CreditCard,
  History,
  LogIn,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import * as styles from '../styles/app.css';

export type ActiveTab = 'recommend' | 'wallet' | 'history';

interface AppShellProps {
  readonly activeTab: ActiveTab;
  readonly onSelectTab: (tab: ActiveTab) => void;
  readonly syncSource: 'supabase' | 'local';
  readonly userEmail: string | null;
  readonly onOpenAuthModal: () => void;
  readonly children: ReactNode;
}

const NAV_ITEMS: readonly {
  readonly id: ActiveTab;
  readonly label: string;
  readonly shortLabel: string;
  readonly Icon: typeof Sparkles;
}[] = [
  { id: 'recommend', label: '실시간 카드 추천', shortLabel: '추천', Icon: Sparkles },
  { id: 'wallet', label: '내 지갑 · 카드 관리', shortLabel: '내 지갑', Icon: Wallet },
  { id: 'history', label: '소비 · 혜택 리포트', shortLabel: '리포트', Icon: History },
];

export function AppShell({
  activeTab,
  onSelectTab,
  syncSource,
  userEmail,
  onOpenAuthModal,
  children,
}: AppShellProps): ReactElement {
  return (
    <div className={styles.appLayout}>
      <aside className={styles.sidebar} aria-label="주 메뉴">
        <div>
          <div className={styles.brandRow}>
            <div className={styles.brandMark} aria-hidden="true">
              <CreditCard size={20} />
            </div>
            <div>
              <div className={styles.brandTitle}>카드픽</div>
              <div className={styles.brandSubtitle}>CardPick SaaS</div>
            </div>
          </div>

          <nav className={styles.sidebarNav} aria-label="데스크톱 내비게이션">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={isActive ? styles.navButtonActive : styles.navButton}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectTab(id)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className={styles.syncStatusBox}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', fontWeight: 700 }}>
            {syncSource === 'supabase' ? (
              <>
                <Cloud size={15} color="#059669" aria-hidden="true" />
                <span>클라우드 동기화됨</span>
              </>
            ) : (
              <>
                <CloudOff size={15} color="#64748b" aria-hidden="true" />
                <span>로컬 저장 모드</span>
              </>
            )}
          </div>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
            {userEmail ? userEmail : '로그인하면 PC·모바일에서 내 카드가 동기화됩니다.'}
          </p>
          <button type="button" className={styles.secondaryButton} onClick={onOpenAuthModal}>
            <LogIn size={15} aria-hidden="true" />
            <span>{userEmail ? '계정 관리' : '로그인 / 동기화'}</span>
          </button>
        </div>
      </aside>

      <div className={styles.mainColumn}>
        <header className={styles.mobileHeader}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark} aria-hidden="true">
              <CreditCard size={18} />
            </div>
            <span className={styles.brandTitle}>카드픽</span>
          </div>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onOpenAuthModal}
            aria-label="계정 및 동기화 설정 열기"
          >
            {syncSource === 'supabase' ? (
              <Cloud size={15} color="#059669" aria-hidden="true" />
            ) : (
              <CloudOff size={15} color="#64748b" aria-hidden="true" />
            )}
            <span>{userEmail ? '동기화 중' : '로그인'}</span>
          </button>
        </header>

        <main className={styles.mainContent}>{children}</main>
      </div>

      <nav className={styles.bottomNav} aria-label="모바일 하단 메뉴">
        {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={isActive ? styles.bottomNavButtonActive : styles.bottomNavButton}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(id)}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
