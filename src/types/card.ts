export type SpendCategory =
  | 'dining'
  | 'cafe'
  | 'mart'
  | 'shopping'
  | 'delivery_sub'
  | 'transit'
  | 'telecom'
  | 'medical_beauty'
  | 'culture'
  | 'travel'
  | 'education'
  | 'all';

export type BenefitKind = 'discount' | 'points' | 'cashback';

export type BenefitCalculationType = 'percentage' | 'fixed';

export interface BenefitRule {
  readonly id: string;
  readonly title: string;
  readonly category: SpendCategory;
  readonly merchants: readonly string[];
  /** 해당 규칙을 적용하지 않을 제외 가맹점 키워드 (공과금, 배달앱, 대중교통 등) */
  readonly excludedMerchants?: readonly string[];
  readonly kind: BenefitKind;
  readonly calculationType: BenefitCalculationType;
  /** percentage일 때는 0~100 (예: 10 = 10%), fixed일 때는 정액 원화 */
  readonly value: number;
  /** 건당 최소 결제 금액 (원) */
  readonly minAmount: number;
  /** 건당 최대 혜택 한도 (원, null이면 건당 제한 없음) */
  readonly maxPerTransaction: number | null;
  /** 해당 규칙의 월 최대 혜택 한도 (원, null이면 무제한) */
  readonly monthlyLimit: number | null;
}

export type CardAccentTheme =
  | 'navy'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'slate';

export interface UserCard {
  readonly id: string;
  readonly templateId: string | null;
  readonly name: string;
  readonly issuer: string;
  readonly annualFee: number;
  /** 혜택 적용을 위한 전월 실적 기준 (원) */
  readonly minMonthlySpend: number;
  /** 사용자가 직접 입력한 기존 누적 실적 (원) */
  readonly baseMonthlySpend: number;
  /** 카드 전체 월 통합 혜택 한도 (원, null이면 규칙별 한도만 적용) */
  readonly totalMonthlyBenefitLimit: number | null;
  readonly accentTheme: CardAccentTheme;
  readonly rules: readonly BenefitRule[];
  readonly isActive: boolean;
}

export interface SpendingLog {
  readonly id: string;
  readonly cardId: string;
  readonly cardName: string;
  readonly category: SpendCategory;
  readonly merchant: string;
  readonly amount: number;
  readonly appliedBenefit: number;
  readonly matchedRuleTitle: string;
  readonly spentAt: string;
}

export interface SpendSimulationInput {
  readonly amount: number;
  readonly category: SpendCategory;
  readonly merchant: string;
  readonly assumePerformanceMet: boolean;
}

export interface CardRecommendation {
  readonly card: UserCard;
  readonly isUsable: boolean;
  readonly unusableReason: string | null;
  readonly estimatedBenefit: number;
  readonly effectiveRate: number;
  readonly matchedRule: BenefitRule | null;
  readonly isPerformanceMet: boolean;
  readonly currentMonthSpend: number;
  readonly remainingSpendForPerformance: number;
  readonly usedBenefitThisMonth: number;
  readonly remainingMonthlyLimit: number | null;
  readonly reasons: readonly string[];
  readonly warnings: readonly string[];
}

export interface NewCardDraft {
  readonly name: string;
  readonly issuer: string;
  readonly annualFee: number;
  readonly minMonthlySpend: number;
  readonly baseMonthlySpend: number;
  readonly totalMonthlyBenefitLimit: number | null;
  readonly accentTheme: CardAccentTheme;
  readonly rules: readonly BenefitRule[];
}
