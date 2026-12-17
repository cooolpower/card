import { ReceiptText, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { getCategoryLabel } from '../constants/categories';
import { formatCurrency, formatPercent, formatShortDate } from '../lib/format';
import * as styles from '../styles/app.css';
import type { SpendingLog } from '../types/card';

interface HistoryViewProps {
  readonly logs: readonly SpendingLog[];
  readonly onDeleteLog: (logId: string) => void;
}

const PERCENT_SCALE = 100;

export function HistoryView({ logs, onDeleteLog }: HistoryViewProps): ReactElement {
  const totalSpend = logs.reduce((sum, item) => sum + item.amount, 0);
  const totalBenefit = logs.reduce((sum, item) => sum + item.appliedBenefit, 0);
  const averagePickingRate =
    totalSpend > 0 ? (totalBenefit / totalSpend) * PERCENT_SCALE : 0;

  return (
    <div>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>소비 · 혜택 리포트</h1>
          <p className={styles.pageDescription}>
            추천받은 카드로 기록한 결제 내역과 누적 피킹률을 한눈에 확인합니다.
          </p>
        </div>
      </header>

      <section className={styles.kpiGrid} aria-label="이번 달 요약 지표">
        <div className={styles.surfaceCard}>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>기록된 총 소비</div>
          <div className={styles.kpiValue}>{formatCurrency(totalSpend)}</div>
        </div>
        <div className={styles.surfaceCard}>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>누적 절약 혜택</div>
          <div className={styles.kpiValue} style={{ color: '#059669' }}>
            {formatCurrency(totalBenefit)}
          </div>
        </div>
        <div className={styles.surfaceCard}>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>실효 피킹률</div>
          <div className={styles.kpiValue} style={{ color: '#2563eb' }}>
            {formatPercent(averagePickingRate)}
          </div>
        </div>
      </section>

      <section className={styles.surfaceCard} aria-label="결제 기록 목록">
        <h2 className={styles.sectionHeading}>
          <span>최근 결제 내역 ({logs.length}건)</span>
        </h2>

        {logs.length === 0 ? (
          <div style={{ textAlign: 'center', paddingBlock: '2.5rem', color: '#64748b' }}>
            <ReceiptText size={32} aria-hidden="true" />
            <p style={{ marginBlockStart: '0.75rem', fontSize: '0.9rem' }}>
              아직 기록된 결제가 없습니다. 추천 화면에서 &lsquo;이 카드로 결제 기록하기&rsquo;를 눌러보세요.
            </p>
          </div>
        ) : (
          <div className={styles.recommendationList}>
            {logs.map((log) => (
              <div key={log.id} className={styles.recommendationRow}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>{log.merchant}</strong>
                    <span className={styles.badgeNeutral}>{getCategoryLabel(log.category)}</span>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {formatShortDate(log.spentAt)}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#475569', marginBlockStart: '0.25rem' }}>
                    {log.cardName} · {log.matchedRuleTitle}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ textAlign: 'end' }}>
                    <div style={{ fontWeight: 700 }}>{formatCurrency(log.amount)}</div>
                    <div style={{ fontSize: '0.82rem', color: '#059669', fontWeight: 700 }}>
                      +{formatCurrency(log.appliedBenefit)} 혜택
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.ghostDangerButton}
                    aria-label={`${log.merchant} 결제 기록 삭제`}
                    onClick={() => onDeleteLog(log.id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
