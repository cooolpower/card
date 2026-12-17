import { Pencil, Plus, Power, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import type { WalletHookResult } from '../hooks/useCardWallet';
import { formatCurrency } from '../lib/format';
import * as styles from '../styles/app.css';
import type { BenefitRule, SpendingLog, UserCard } from '../types/card';

interface WalletViewProps {
  readonly wallet: WalletHookResult;
  readonly onOpenCreateModal: () => void;
  readonly onOpenEditModal: (card: UserCard) => void;
}

const BENEFIT_KIND_LABEL: Readonly<Record<BenefitRule['kind'], string>> = {
  discount: '할인',
  points: '적립',
  cashback: '캐시백',
};

function formatRuleBadge(rule: BenefitRule): string {
  const kindLabel = BENEFIT_KIND_LABEL[rule.kind];
  if (rule.calculationType === 'percentage') {
    return `${rule.value}% ${kindLabel}`;
  }
  return `${formatCurrency(rule.value)} ${kindLabel}`;
}

function getCardSpendProgress(card: UserCard, logs: readonly SpendingLog[]): {
  readonly totalSpend: number;
  readonly usedBenefit: number;
  readonly ratioPercent: number;
} {
  const cardLogs = logs.filter((log) => log.cardId === card.id);
  const loggedSpend = cardLogs.reduce((sum, log) => sum + log.amount, 0);
  const usedBenefit = cardLogs.reduce((sum, log) => sum + log.appliedBenefit, 0);
  const totalSpend = card.baseMonthlySpend + loggedSpend;

  if (card.minMonthlySpend <= 0) {
    return { totalSpend, usedBenefit, ratioPercent: 100 };
  }

  const ratioPercent = Math.min(100, Math.round((totalSpend / card.minMonthlySpend) * 100));
  return { totalSpend, usedBenefit, ratioPercent };
}

export function WalletView({
  wallet,
  onOpenCreateModal,
  onOpenEditModal,
}: WalletViewProps): ReactElement {
  const ownedTemplateIds = new Set(
    wallet.cards.map((card) => card.templateId).filter((id): id is string => id !== null),
  );

  const availableCatalogCards = wallet.catalogCards.filter(
    (template) => !ownedTemplateIds.has(template.id),
  );

  return (
    <div className={styles.walletContainer}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>내 지갑 · 보유 카드 관리</h1>
          <p className={styles.pageDescription}>
            보유 카드를 등록하고 이번 달 누적 실적과 혜택 한도를 관리하세요.
          </p>
        </div>

        <button type="button" className={styles.primaryButton} onClick={onOpenCreateModal}>
          <Plus size={18} aria-hidden="true" />
          <span>내 카드 직접 등록</span>
        </button>
      </header>

      <section aria-label="보유 카드 목록" style={{ marginBlockEnd: '2rem' }}>
        <div className={styles.cardGrid}>
          {wallet.cards.map((card) => {
            const { totalSpend, usedBenefit, ratioPercent } = getCardSpendProgress(
              card,
              wallet.logs,
            );

            return (
              <article
                key={card.id}
                className={styles.surfaceCard}
                style={{ padding: 0, overflow: 'hidden', opacity: card.isActive ? 1 : 0.62 }}
              >
                <div
                  className={styles.cardAccentBg[card.accentTheme]}
                  style={{ padding: '1.15rem', color: '#ffffff' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>{card.issuer}</span>
                    <span className={styles.badgeLight}>
                      {card.isActive ? '추천 포함' : '비활성'}
                    </span>
                  </div>

                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBlockStart: '0.4rem' }}>
                    {card.name}
                  </h2>

                  <div style={{ marginBlockStart: '0.9rem', fontSize: '0.8rem', opacity: 0.92 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>실적 달성 ({ratioPercent}%)</span>
                      <span>
                        {formatCurrency(totalSpend)} /{' '}
                        {card.minMonthlySpend > 0 ? formatCurrency(card.minMonthlySpend) : '무실적'}
                      </span>
                    </div>
                    <div className={styles.progressTrack}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${ratioPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569' }}>
                    <span>이번 달 누적 혜택</span>
                    <strong style={{ color: '#059669' }}>
                      {formatCurrency(usedBenefit)}
                      {card.totalMonthlyBenefitLimit !== null
                        ? ` / ${formatCurrency(card.totalMonthlyBenefitLimit)}`
                        : ''}
                    </strong>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', marginBlockEnd: '0.45rem' }}>
                      등록된 전체 혜택 ({card.rules.length})
                    </div>
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                      }}
                    >
                      {card.rules.map((rule) => (
                        <li
                          key={rule.id}
                          style={{
                            padding: '0.45rem 0.6rem',
                            borderRadius: '0.5rem',
                            backgroundColor: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            fontSize: '0.8rem',
                            color: '#334155',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.4rem',
                              marginBlockEnd: '0.2rem',
                            }}
                          >
                            <span className={styles.badgeSuccess} style={{ fontSize: '0.72rem' }}>
                              {formatRuleBadge(rule)}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                              {rule.monthlyLimit !== null
                                ? `월 한도 ${formatCurrency(rule.monthlyLimit)}`
                                : '한도 무제한'}
                            </span>
                          </div>
                          <div style={{ lineHeight: 1.4 }}>{rule.title}</div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label
                      htmlFor={`base-spend-${card.id}`}
                      style={{ fontSize: '0.78rem', color: '#64748b', flexShrink: 0 }}
                    >
                      기존 실적
                    </label>
                    <input
                      id={`base-spend-${card.id}`}
                      type="number"
                      min={0}
                      step={10000}
                      value={card.baseMonthlySpend}
                      onChange={(event) =>
                        wallet.updateBaseSpend(card.id, Number(event.target.value) || 0)
                      }
                      className={styles.textInput}
                      style={{ padding: '0.35rem 0.6rem', fontSize: '0.82rem' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', paddingBlockStart: '0.35rem', borderBlockStart: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={() => wallet.toggleCardActive(card.id)}
                        style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem' }}
                      >
                        <Power size={14} aria-hidden="true" />
                        <span>{card.isActive ? '추천 제외' : '추천 포함'}</span>
                      </button>

                      <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={() => onOpenEditModal(card)}
                        style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem' }}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>혜택 수정</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      className={styles.ghostDangerButton}
                      onClick={() => wallet.deleteCard(card.id)}
                      aria-label={`${card.name} 삭제`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>삭제</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {availableCatalogCards.length > 0 && (
        <section className={styles.surfaceCard} aria-label="인기 카드 시드 카탈로그">
          <h2 className={styles.sectionHeading}>
            <span>인기 카드 카탈로그에서 빠르게 추가</span>
            <span className={styles.badgeNeutral}>
              {wallet.catalogSource === 'supabase' ? 'Supabase DB' : '샘플 시드 DB'}
            </span>
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBlockEnd: '1rem' }}>
            카드사 약관은 수시로 변동되므로 추가 후 실제 보유 카드 조건에 맞게 조정해 사용하세요.
          </p>

          <div className={styles.recommendationList}>
            {availableCatalogCards.map((template) => (
              <div key={template.id} className={styles.recommendationRow}>
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>{template.name}</strong>
                  <span style={{ fontSize: '0.82rem', color: '#64748b', marginInlineStart: '0.5rem' }}>
                    {template.issuer} · 전월실적{' '}
                    {template.minMonthlySpend > 0
                      ? formatCurrency(template.minMonthlySpend)
                      : '없음'}
                  </span>
                  <p style={{ fontSize: '0.8rem', color: '#475569', marginBlockStart: '0.25rem' }}>
                    {template.rules.map((rule) => rule.title).join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => wallet.addCatalogCard(template.id)}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>내 지갑에 추가</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
