import { Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, type ReactElement, useEffect, useId, useRef, useState } from 'react';
import { CARD_ACCENT_OPTIONS, SPEND_CATEGORIES } from '../constants/categories';
import * as styles from '../styles/app.css';
import type {
  BenefitCalculationType,
  BenefitKind,
  BenefitRule,
  CardAccentTheme,
  NewCardDraft,
  SpendCategory,
  UserCard,
} from '../types/card';

interface CardFormModalProps {
  readonly isOpen: boolean;
  readonly editingCard?: UserCard | null;
  readonly onClose: () => void;
  readonly onSubmit: (draft: NewCardDraft) => void;
}

interface EditableRuleDraft {
  readonly id: string;
  readonly title: string;
  readonly category: SpendCategory;
  readonly merchantsText: string;
  readonly excludedMerchantsText: string;
  readonly kind: BenefitKind;
  readonly calculationType: BenefitCalculationType;
  readonly value: number;
  readonly minAmount: number;
  readonly maxPerTransaction: number | null;
  readonly monthlyLimit: string;
}

function createEmptyRuleDraft(): EditableRuleDraft {
  return {
    id: `rule-${crypto.randomUUID().slice(0, 8)}`,
    title: '주요 업종 할인',
    category: 'cafe',
    merchantsText: '',
    excludedMerchantsText: '',
    kind: 'discount',
    calculationType: 'percentage',
    value: 10,
    minAmount: 1000,
    maxPerTransaction: null,
    monthlyLimit: '10000',
  };
}

function mapRuleToDraft(rule: BenefitRule): EditableRuleDraft {
  return {
    id: rule.id,
    title: rule.title,
    category: rule.category,
    merchantsText: rule.merchants.join(', '),
    excludedMerchantsText: (rule.excludedMerchants ?? []).join(', '),
    kind: rule.kind,
    calculationType: rule.calculationType,
    value: rule.value,
    minAmount: rule.minAmount,
    maxPerTransaction: rule.maxPerTransaction,
    monthlyLimit: rule.monthlyLimit === null ? '' : String(rule.monthlyLimit),
  };
}

function parseCommaList(text: string): readonly string[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function isPointerOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export function CardFormModal({
  isOpen,
  editingCard = null,
  onClose,
  onSubmit,
}: CardFormModalProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const cardNameInputRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();
  const isEditMode = editingCard !== null;

  const [name, setName] = useState<string>('');
  const [issuer, setIssuer] = useState<string>('');
  const [annualFee, setAnnualFee] = useState<number>(10000);
  const [minMonthlySpend, setMinMonthlySpend] = useState<number>(300000);
  const [baseMonthlySpend, setBaseMonthlySpend] = useState<number>(0);
  const [totalMonthlyLimit, setTotalMonthlyLimit] = useState<string>('30000');
  const [accentTheme, setAccentTheme] = useState<CardAccentTheme>('navy');
  const [rules, setRules] = useState<readonly EditableRuleDraft[]>([createEmptyRuleDraft()]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (editingCard) {
      setName(editingCard.name);
      setIssuer(editingCard.issuer);
      setAnnualFee(editingCard.annualFee);
      setMinMonthlySpend(editingCard.minMonthlySpend);
      setBaseMonthlySpend(editingCard.baseMonthlySpend);
      setTotalMonthlyLimit(
        editingCard.totalMonthlyBenefitLimit === null
          ? ''
          : String(editingCard.totalMonthlyBenefitLimit),
      );
      setAccentTheme(editingCard.accentTheme);
      setRules(
        editingCard.rules.length > 0
          ? editingCard.rules.map(mapRuleToDraft)
          : [createEmptyRuleDraft()],
      );
      return;
    }

    setName('');
    setIssuer('');
    setAnnualFee(10000);
    setMinMonthlySpend(300000);
    setBaseMonthlySpend(0);
    setTotalMonthlyLimit('30000');
    setAccentTheme('navy');
    setRules([createEmptyRuleDraft()]);
  }, [isOpen, editingCard]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      cardNameInputRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    let pressedOutside = false;
    const handlePointerDown = (event: PointerEvent): void => {
      pressedOutside = isPointerOutsideDialog(event, dialog);
    };
    const handlePointerUp = (event: PointerEvent): void => {
      if (pressedOutside && isPointerOutsideDialog(event, dialog)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const updateRule = (id: string, patch: Partial<EditableRuleDraft>): void => {
    setRules((prev) => prev.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)));
  };

  const addRule = (): void => {
    setRules((prev) => [...prev, createEmptyRuleDraft()]);
  };

  const removeRule = (id: string): void => {
    if (rules.length <= 1) {
      return;
    }
    setRules((prev) => prev.filter((rule) => rule.id !== id));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!name.trim() || !issuer.trim()) {
      return;
    }

    const parsedRules: readonly BenefitRule[] = rules.map((draft) => {
      const parsedLimit = Number(draft.monthlyLimit);
      const merchants = parseCommaList(draft.merchantsText);
      const excludedMerchants = parseCommaList(draft.excludedMerchantsText);

      return {
        id: draft.id,
        title: draft.title.trim() || '맞춤 혜택',
        category: draft.category,
        merchants,
        ...(excludedMerchants.length > 0 ? { excludedMerchants } : {}),
        kind: draft.kind,
        calculationType: draft.calculationType,
        value: Math.max(0, draft.value),
        minAmount: Math.max(0, draft.minAmount),
        maxPerTransaction: draft.maxPerTransaction,
        monthlyLimit:
          draft.monthlyLimit.trim() === '' || Number.isNaN(parsedLimit)
            ? null
            : Math.max(0, Math.floor(parsedLimit)),
      };
    });

    const parsedTotalLimit = Number(totalMonthlyLimit);

    onSubmit({
      name: name.trim(),
      issuer: issuer.trim(),
      annualFee: Math.max(0, Math.floor(annualFee)),
      minMonthlySpend: Math.max(0, Math.floor(minMonthlySpend)),
      baseMonthlySpend: Math.max(0, Math.floor(baseMonthlySpend)),
      totalMonthlyBenefitLimit:
        totalMonthlyLimit.trim() === '' || Number.isNaN(parsedTotalLimit)
          ? null
          : Math.max(0, Math.floor(parsedTotalLimit)),
      accentTheme,
      rules: parsedRules,
    });

    setName('');
    setIssuer('');
    setRules([createEmptyRuleDraft()]);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.modalDialog}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className={styles.modalHeader}>
        <h1 id={titleId} style={{ fontSize: '1.125rem', fontWeight: 700 }}>
          {isEditMode ? '카드 혜택 수정' : '내 카드 직접 등록'}
        </h1>
        <button
          type="button"
          className={styles.secondaryButton}
          aria-label="닫기"
          onClick={onClose}
          style={{ padding: '0.4rem' }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div className={styles.modalBody}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className={styles.fieldGroup}>
              <label htmlFor="card-name" className={styles.fieldLabel}>
                카드 이름
              </label>
              <input
                ref={cardNameInputRef}
                id="card-name"
                type="text"
                required
                placeholder="예: 현대카드 M"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="card-issuer" className={styles.fieldLabel}>
                카드사
              </label>
              <input
                id="card-issuer"
                type="text"
                required
                placeholder="예: 현대카드"
                value={issuer}
                onChange={(event) => setIssuer(event.target.value)}
                className={styles.textInput}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className={styles.fieldGroup}>
              <label htmlFor="card-min-spend" className={styles.fieldLabel}>
                전월 실적 기준 (원)
              </label>
              <input
                id="card-min-spend"
                type="number"
                min={0}
                step={10000}
                value={minMonthlySpend}
                onChange={(event) => setMinMonthlySpend(Number(event.target.value))}
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="card-base-spend" className={styles.fieldLabel}>
                현재 누적 실적 (원)
              </label>
              <input
                id="card-base-spend"
                type="number"
                min={0}
                step={10000}
                value={baseMonthlySpend}
                onChange={(event) => setBaseMonthlySpend(Number(event.target.value))}
                className={styles.textInput}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div className={styles.fieldGroup}>
              <label htmlFor="card-annual-fee" className={styles.fieldLabel}>
                연회비 (원)
              </label>
              <input
                id="card-annual-fee"
                type="number"
                min={0}
                step={1000}
                value={annualFee}
                onChange={(event) => setAnnualFee(Number(event.target.value))}
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="card-total-limit" className={styles.fieldLabel}>
                월 통합 한도 (비우면 무제한)
              </label>
              <input
                id="card-total-limit"
                type="number"
                min={0}
                step={5000}
                placeholder="무제한"
                value={totalMonthlyLimit}
                onChange={(event) => setTotalMonthlyLimit(event.target.value)}
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="card-theme" className={styles.fieldLabel}>
                카드 컬러
              </label>
              <select
                id="card-theme"
                value={accentTheme}
                onChange={(event) => setAccentTheme(event.target.value as CardAccentTheme)}
                className={styles.textInput}
              >
                {CARD_ACCENT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBlockStart: '0.5rem' }}>
            <div className={styles.sectionHeading}>
              <span>혜택 규칙 ({rules.length}개)</span>
              <button type="button" className={styles.secondaryButton} onClick={addRule}>
                <Plus size={15} aria-hidden="true" />
                <span>규칙 추가</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {rules.map((rule, index) => (
                <div
                  key={rule.id}
                  style={{
                    padding: '0.875rem',
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.625rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.85rem' }}>혜택 #{index + 1}</strong>
                    {rules.length > 1 && (
                      <button
                        type="button"
                        className={styles.ghostDangerButton}
                        onClick={() => removeRule(rule.id)}
                        aria-label={`혜택 ${index + 1} 삭제`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>삭제</span>
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      type="text"
                      aria-label="혜택명"
                      placeholder="예: 스타벅스 20% 할인"
                      value={rule.title}
                      onChange={(event) => updateRule(rule.id, { title: event.target.value })}
                      className={styles.textInput}
                    />
                    <select
                      aria-label="카테고리"
                      value={rule.category}
                      onChange={(event) =>
                        updateRule(rule.id, { category: event.target.value as SpendCategory })
                      }
                      className={styles.textInput}
                    >
                      {SPEND_CATEGORIES.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                    <select
                      aria-label="계산 방식"
                      value={rule.calculationType}
                      onChange={(event) =>
                        updateRule(rule.id, {
                          calculationType: event.target.value as BenefitCalculationType,
                        })
                      }
                      className={styles.textInput}
                    >
                      <option value="percentage">비율 (%)</option>
                      <option value="fixed">정액 (원)</option>
                    </select>

                    <input
                      type="number"
                      aria-label="혜택 수치"
                      min={0}
                      step={rule.calculationType === 'percentage' ? 0.5 : 500}
                      value={rule.value}
                      onChange={(event) => updateRule(rule.id, { value: Number(event.target.value) })}
                      className={styles.textInput}
                    />

                    <input
                      type="number"
                      aria-label="월 한도 (원)"
                      min={0}
                      step={1000}
                      placeholder="월 한도"
                      value={rule.monthlyLimit}
                      onChange={(event) => updateRule(rule.id, { monthlyLimit: event.target.value })}
                      className={styles.textInput}
                    />
                  </div>

                  <input
                    type="text"
                    aria-label="특정 가맹점 키워드"
                    placeholder="특정 가맹점만 해당 시 쉼표로 입력 (비우면 카테고리 전체 적용)"
                    value={rule.merchantsText}
                    onChange={(event) => updateRule(rule.id, { merchantsText: event.target.value })}
                    className={styles.textInput}
                  />

                  <input
                    type="text"
                    aria-label="제외 가맹점 키워드"
                    placeholder="제외할 가맹점 키워드 (선택, 예: 쿠팡, 쿠팡이츠, 공과금)"
                    value={rule.excludedMerchantsText}
                    onChange={(event) =>
                      updateRule(rule.id, { excludedMerchantsText: event.target.value })
                    }
                    className={styles.textInput}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose}>
            취소
          </button>
          <button type="submit" className={styles.primaryButton}>
            {isEditMode ? '혜택 저장' : '카드 저장'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
