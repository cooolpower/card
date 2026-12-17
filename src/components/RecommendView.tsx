import { AlertTriangle, CheckCircle2, CreditCard, Sparkles, TrendingUp, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { QUICK_AMOUNTS, SPEND_CATEGORIES } from '../constants/categories';
import type { RecommendationHookResult } from '../hooks/useRecommendation';
import { formatCurrency, formatKoreanCompactCurrency, formatPercent } from '../lib/format';
import * as styles from '../styles/app.css';
import type { CardRecommendation } from '../types/card';

interface RecommendViewProps {
  readonly recommendationState: RecommendationHookResult;
  readonly onRecordSpend: (recommendation: CardRecommendation) => void;
  readonly onGoToWallet: () => void;
}

export function RecommendView({
  recommendationState,
  onRecordSpend,
  onGoToWallet,
}: RecommendViewProps): ReactElement {
  const {
    input,
    recommendations,
    bestRecommendation,
    setAmount,
    addQuickAmount,
    setCategory,
    setMerchant,
    setAssumePerformanceMet,
  } = recommendationState;

  const activeCategoryMeta = SPEND_CATEGORIES.find((item) => item.id === input.category);
  const sampleMerchants = activeCategoryMeta?.sampleMerchants ?? [];

  return (
    <div>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>지금 결제할 최고의 카드</h1>
          <p className={styles.pageDescription}>
            금액·카테고리·브랜드를 선택하면 가장 혜택이 큰 카드를 바로 계산합니다.
          </p>
        </div>
      </header>

      <div className={styles.splitGrid}>
        <section className={styles.inputPanelSticky} aria-label="소비 조건 입력">
          <div className={styles.compactFieldGroup}>
            <div className={styles.fieldHeaderRow}>
              <label htmlFor="spend-amount" className={styles.fieldLabel}>
                결제 예정 금액
              </label>
              <label className={styles.checkboxLabel} style={{ fontSize: '0.78rem' }}>
                <input
                  type="checkbox"
                  checked={input.assumePerformanceMet}
                  onChange={(event) => setAssumePerformanceMet(event.target.checked)}
                />
                <span>전월 실적 충족 가정</span>
              </label>
            </div>

            <div className={styles.amountInputWrapper}>
              <input
                id="spend-amount"
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={input.amount === 0 ? '' : input.amount}
                placeholder="0"
                onChange={(event) => setAmount(Number(event.target.value) || 0)}
                className={styles.amountInput}
              />
              <span style={{ fontWeight: 700, color: '#475569', flexShrink: 0 }}>원</span>
              {input.amount > 0 && (
                <button
                  type="button"
                  className={styles.inlineClearButton}
                  aria-label="결제 금액 초기화"
                  onClick={() => setAmount(0)}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className={styles.chipRail}>
              {QUICK_AMOUNTS.map((quickValue) => (
                <button
                  key={quickValue}
                  type="button"
                  className={styles.chipButton}
                  onClick={() => addQuickAmount(quickValue)}
                >
                  +{formatKoreanCompactCurrency(quickValue)}
                </button>
              ))}
            </div>
          </div>

          <fieldset
            className={styles.compactFieldGroup}
            style={{ border: 'none', padding: 0, margin: 0, minInlineSize: 0 }}
          >
            <div className={styles.fieldHeaderRow}>
              <legend className={styles.fieldLabel} style={{ padding: 0 }}>
                소비 카테고리
              </legend>
              {activeCategoryMeta && (
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  {activeCategoryMeta.label}
                </span>
              )}
            </div>
            <div className={styles.chipRail}>
              {SPEND_CATEGORIES.map((category) => {
                const isSelected = input.category === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={isSelected ? styles.chipButtonActive : styles.chipButton}
                    aria-pressed={isSelected}
                    onClick={() => setCategory(category.id)}
                  >
                    {category.shortLabel}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className={styles.compactFieldGroup}>
            <div className={styles.fieldHeaderRow}>
              <label htmlFor="spend-merchant" className={styles.fieldLabel}>
                가맹점 · 브랜드 (선택)
              </label>
              {input.merchant && (
                <button
                  type="button"
                  onClick={() => setMerchant('')}
                  style={{
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    minBlockSize: 'auto',
                    minInlineSize: 'auto',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#2563eb',
                    cursor: 'pointer',
                  }}
                >
                  선택 해제
                </button>
              )}
            </div>

            <input
              id="spend-merchant"
              type="text"
              placeholder={
                activeCategoryMeta?.description
                  ? `${activeCategoryMeta.description} 직접 입력`
                  : '예: 스타벅스, 쿠팡, 배달의민족, GS25'
              }
              value={input.merchant}
              onChange={(event) => setMerchant(event.target.value)}
              className={styles.textInput}
            />

            {sampleMerchants.length > 0 && (
              <div className={styles.chipRail}>
                {sampleMerchants.map((merchantName) => {
                  const isSelected = input.merchant === merchantName;
                  return (
                    <button
                      key={merchantName}
                      type="button"
                      className={isSelected ? styles.chipButtonActive : styles.chipButton}
                      aria-pressed={isSelected}
                      onClick={() => setMerchant(isSelected ? '' : merchantName)}
                    >
                      {merchantName}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section aria-label="추천 카드 결과" style={{ minInlineSize: 0 }}>
          {!bestRecommendation ? (
            <div className={styles.surfaceCard} style={{ textAlign: 'center', paddingBlock: '3rem' }}>
              <CreditCard size={36} color="#94a3b8" aria-hidden="true" />
              <h2 style={{ fontSize: '1.125rem', marginBlockStart: '0.75rem' }}>
                활성화된 보유 카드가 없습니다
              </h2>
              <p style={{ color: '#64748b', marginBlock: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                내 지갑에서 보유 중인 카드를 추가하거나 활성화해 주세요.
              </p>
              <button type="button" className={styles.primaryButton} onClick={onGoToWallet}>
                내 지갑으로 이동
              </button>
            </div>
          ) : (
            <>
              <article
                className={`${styles.heroRecommendation} ${styles.cardAccentBg[bestRecommendation.card.accentTheme]}`}
              >
                <div className={styles.heroTopRow}>
                  <span className={styles.badgeLight}>
                    <Sparkles size={14} aria-hidden="true" />
                    <span>
                      {bestRecommendation.isUsable ? '1순위 추천 카드' : '결제 가능 카드 없음'}
                    </span>
                  </span>
                  <span className={styles.badgeLight}>
                    실효 혜택률 {formatPercent(bestRecommendation.effectiveRate)}
                  </span>
                </div>

                <div style={{ marginBlockStart: '0.75rem' }}>
                  <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                    {bestRecommendation.card.issuer}
                  </div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {bestRecommendation.card.name}
                  </h2>
                </div>

                <div className={styles.heroBenefitAmount}>
                  예상 {formatCurrency(bestRecommendation.estimatedBenefit)} 혜택
                </div>

                <p style={{ fontSize: '0.85rem', opacity: 0.92 }}>
                  {bestRecommendation.reasons[0] ?? '기본 혜택 적용'}
                </p>

                {bestRecommendation.warnings.length > 0 && (
                  <p
                    style={{
                      fontSize: '0.78rem',
                      opacity: 0.9,
                      marginBlockStart: '0.4rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>{bestRecommendation.warnings[0]}</span>
                  </p>
                )}

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.65rem',
                    marginBlockStart: '1rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', opacity: 0.88 }}>
                    {bestRecommendation.remainingMonthlyLimit !== null
                      ? `잔여 월 한도: ${formatCurrency(bestRecommendation.remainingMonthlyLimit)}`
                      : '월 혜택 한도 제한 없음'}
                  </div>

                  <button
                    type="button"
                    className={styles.secondaryButton}
                    disabled={input.amount <= 0 || !bestRecommendation.isUsable}
                    onClick={() => onRecordSpend(bestRecommendation)}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>
                      {bestRecommendation.isUsable ? '이 카드로 결제 기록하기' : '결제 불가 가맹점'}
                    </span>
                  </button>
                </div>
              </article>

              <div className={styles.surfaceCard}>
                <h2 className={styles.sectionHeading}>
                  <span>보유 카드 전체 비교 ({recommendations.length}장)</span>
                  <TrendingUp size={16} color="#64748b" aria-hidden="true" />
                </h2>

                <div className={styles.recommendationList}>
                  {recommendations.map((item, index) => (
                    <article
                      key={item.card.id}
                      className={styles.comparisonCard}
                      style={{ opacity: item.isUsable ? 1 : 0.58 }}
                    >
                      <div className={styles.comparisonCardTop}>
                        <div className={styles.comparisonCardIdentity}>
                          <div className={styles.comparisonCardTitleRow}>
                            <span
                              className={
                                item.isUsable && index === 0
                                  ? styles.badgeSuccess
                                  : styles.badgeNeutral
                              }
                            >
                              {item.isUsable ? `${index + 1}위` : '결제 불가'}
                            </span>
                            <strong className={styles.comparisonCardName}>{item.card.name}</strong>
                          </div>
                          <span className={styles.comparisonCardIssuer}>{item.card.issuer}</span>
                        </div>

                        <div className={styles.comparisonCardBenefit}>
                          <strong
                            className={styles.comparisonCardAmount}
                            style={{ color: item.estimatedBenefit > 0 ? '#059669' : '#64748b' }}
                          >
                            {formatCurrency(item.estimatedBenefit)}
                          </strong>
                          <span className={styles.comparisonCardRate}>
                            {item.isUsable ? formatPercent(item.effectiveRate) : '사용 불가'}
                          </span>
                        </div>
                      </div>

                      <div className={styles.comparisonCardBody}>
                        <p className={styles.comparisonCardReason}>
                          {item.reasons[0] ?? '적용 가능한 혜택 없음'}
                        </p>
                        {item.warnings.length > 0 && (
                          <p className={styles.comparisonCardWarning}>{item.warnings[0]}</p>
                        )}
                      </div>

                      <div className={styles.comparisonCardFooter}>
                        <span className={styles.comparisonCardMeta}>
                          {item.isUsable
                            ? `실적 ${
                                item.isPerformanceMet
                                  ? '충족'
                                  : `${formatCurrency(item.remainingSpendForPerformance)} 부족`
                              }`
                            : '사용 제한 가맹점'}
                        </span>
                        <button
                          type="button"
                          className={styles.comparisonRecordButton}
                          disabled={input.amount <= 0 || !item.isUsable}
                          onClick={() => onRecordSpend(item)}
                        >
                          {item.isUsable ? '이 카드로 기록' : '결제 불가'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
