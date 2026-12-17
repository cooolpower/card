import type {
  BenefitRule,
  CardRecommendation,
  SpendCategory,
  SpendSimulationInput,
  SpendingLog,
  UserCard,
} from '../types/card';

const PERCENT_DIVISOR = 100;
const RATE_PRECISION_FACTOR = 100;

interface MerchantIssuerRestriction {
  readonly keywords: readonly string[];
  readonly allowedIssuers: readonly string[];
  readonly reason: string;
}

const MERCHANT_ISSUER_RESTRICTIONS: readonly MerchantIssuerRestriction[] = [
  {
    keywords: ['코스트코', 'costco'],
    allowedIssuers: ['현대카드'],
    reason: '코스트코는 국내 매장 기준 현대카드 전용 가맹점입니다.',
  },
];

const INCHEON_EUM_TEMPLATE_ID = 'incheon-eum-card';
const INCHEON_EUM_UNUSABLE_CATEGORIES: ReadonlySet<SpendCategory> = new Set([
  'shopping',
  'delivery_sub',
  'travel',
  'telecom',
]);

interface RegionalCardMerchantBlock {
  readonly keywords: readonly string[];
  readonly allowedExceptions?: readonly string[];
  readonly reason: string;
}

const INCHEON_EUM_BLOCKED_MERCHANTS: readonly RegionalCardMerchantBlock[] = [
  {
    keywords: [
      '이마트',
      '홈플러스',
      '롯데마트',
      '코스트코',
      'costco',
      '이마트 에브리데이',
      '롯데슈퍼',
      '홈플러스 익스프레스',
      'GS더프레시',
      '백화점',
    ],
    allowedExceptions: ['이마트24'],
    reason: '인천e음은 대형마트·SSM·백화점·창고형 매장에서 사용할 수 없습니다.',
  },
  {
    keywords: [
      '스타벅스',
      '올리브영',
      '아웃백',
      '빕스',
      '이케아',
      '삼성스토어',
      'LG베스트샵',
      'LG전자 구독',
      'CGV',
      '롯데시네마',
      '메가박스',
      '교보문고',
      '예스24',
      '인터파크 티켓',
      '에버랜드',
      '롯데월드',
      '인강',
      '클래스101',
    ],
    reason: '대기업 직영 프랜차이즈·전국 온라인몰은 인천e음 사용이 제한됩니다.',
  },
  {
    keywords: ['배달의민족', '쿠팡이츠', '요기요'],
    reason: '일반 배달앱에서는 인천e음 결제가 제한됩니다. (배달e음 이용 시 가능)',
  },
  {
    keywords: ['티머니', '캐시비', '후불교통', '지하철', '버스', '카카오T', 'KTX', 'SRT', '전기차 충전', '하이패스'],
    reason: '인천e음 카드는 후불 대중교통·앱 택시·철도·하이패스 결제를 지원하지 않습니다.',
  },
  {
    keywords: ['대학 등록금', '등록금', '보험료'],
    reason: '대학 등록금·보험료는 인천e음 결제 및 캐시백 대상이 아닙니다.',
  },
];

interface RuleEvaluation {
  readonly rule: BenefitRule;
  readonly estimatedBenefit: number;
  readonly remainingRuleLimit: number | null;
  readonly reasons: readonly string[];
  readonly warnings: readonly string[];
  readonly isMerchantSpecific: boolean;
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function matchesAnyKeyword(target: string, keywords: readonly string[]): boolean {
  const normalizedTarget = normalizeText(target);
  if (!normalizedTarget) {
    return false;
  }

  return keywords.some((keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    return normalizedKeyword.length > 0 && normalizedTarget.includes(normalizedKeyword);
  });
}

function getRegionalCardUnusableReason(
  card: UserCard,
  input: SpendSimulationInput,
): string | null {
  const isIncheonEum =
    card.templateId === INCHEON_EUM_TEMPLATE_ID ||
    card.id.startsWith(INCHEON_EUM_TEMPLATE_ID) ||
    card.name.includes('인천e음');
  if (!isIncheonEum) {
    return null;
  }

  if (INCHEON_EUM_UNUSABLE_CATEGORIES.has(input.category)) {
    return '인천e음은 전국 온라인몰·항공/해외·통신/공과금 결제에 사용할 수 없습니다.';
  }

  const blocked = INCHEON_EUM_BLOCKED_MERCHANTS.find(
    (rule) =>
      matchesAnyKeyword(input.merchant, rule.keywords) &&
      !(rule.allowedExceptions && matchesAnyKeyword(input.merchant, rule.allowedExceptions)),
  );
  return blocked ? blocked.reason : null;
}

function getMerchantUnusableReason(card: UserCard, input: SpendSimulationInput): string | null {
  const regionalReason = getRegionalCardUnusableReason(card, input);
  if (regionalReason !== null) {
    return regionalReason;
  }

  const normalizedMerchant = normalizeText(input.merchant);
  if (!normalizedMerchant) {
    return null;
  }

  const restriction = MERCHANT_ISSUER_RESTRICTIONS.find((item) =>
    matchesAnyKeyword(normalizedMerchant, item.keywords),
  );
  if (!restriction) {
    return null;
  }

  const normalizedIssuer = normalizeText(card.issuer);
  const isAllowed = restriction.allowedIssuers.some(
    (allowed) => normalizeText(allowed) === normalizedIssuer,
  );

  return isAllowed ? null : restriction.reason;
}

function isRuleMatchingSpend(rule: BenefitRule, input: SpendSimulationInput): boolean {
  const categoryMatches = rule.category === 'all' || rule.category === input.category;
  if (!categoryMatches) {
    return false;
  }

  if (
    rule.excludedMerchants &&
    rule.excludedMerchants.length > 0 &&
    matchesAnyKeyword(input.merchant, rule.excludedMerchants)
  ) {
    return false;
  }

  if (rule.merchants.length === 0) {
    return true;
  }

  return matchesAnyKeyword(input.merchant, rule.merchants);
}

function calculateUsedBenefitForRule(
  cardId: string,
  ruleTitle: string,
  logs: readonly SpendingLog[],
): number {
  return logs
    .filter((log) => log.cardId === cardId && log.matchedRuleTitle === ruleTitle)
    .reduce((sum, log) => sum + log.appliedBenefit, 0);
}

function calculateCardMonthlyStats(
  card: UserCard,
  logs: readonly SpendingLog[],
): { readonly currentMonthSpend: number; readonly usedBenefitThisMonth: number } {
  const cardLogs = logs.filter((log) => log.cardId === card.id);
  const loggedSpend = cardLogs.reduce((sum, log) => sum + log.amount, 0);
  const usedBenefitThisMonth = cardLogs.reduce((sum, log) => sum + log.appliedBenefit, 0);

  return {
    currentMonthSpend: card.baseMonthlySpend + loggedSpend,
    usedBenefitThisMonth,
  };
}

function evaluateSingleRule(
  card: UserCard,
  rule: BenefitRule,
  input: SpendSimulationInput,
  logs: readonly SpendingLog[],
  remainingCardTotalLimit: number | null,
): RuleEvaluation {
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (input.amount < rule.minAmount) {
    warnings.push(`건당 최소 결제 금액 ${rule.minAmount.toLocaleString('ko-KR')}원 미달`);
    return {
      rule,
      estimatedBenefit: 0,
      remainingRuleLimit: rule.monthlyLimit,
      reasons,
      warnings,
      isMerchantSpecific: rule.merchants.length > 0,
    };
  }

  const rawBenefit =
    rule.calculationType === 'percentage'
      ? Math.floor((input.amount * rule.value) / PERCENT_DIVISOR)
      : rule.value;

  let cappedBenefit = Math.min(rawBenefit, input.amount);

  if (rule.calculationType === 'percentage') {
    reasons.push(`${rule.title} (${rule.value}%) 적용`);
  } else {
    reasons.push(`${rule.title} (정액 ${rule.value.toLocaleString('ko-KR')}원) 적용`);
  }

  if (rule.maxPerTransaction !== null && cappedBenefit > rule.maxPerTransaction) {
    cappedBenefit = rule.maxPerTransaction;
    warnings.push(`건당 최대 한도 ${rule.maxPerTransaction.toLocaleString('ko-KR')}원 적용`);
  }

  let remainingRuleLimit: number | null = null;
  if (rule.monthlyLimit !== null) {
    const usedForRule = calculateUsedBenefitForRule(card.id, rule.title, logs);
    remainingRuleLimit = Math.max(0, rule.monthlyLimit - usedForRule);

    if (remainingRuleLimit === 0) {
      cappedBenefit = 0;
      warnings.push('해당 영역 월 혜택 한도 소진');
    } else if (cappedBenefit > remainingRuleLimit) {
      cappedBenefit = remainingRuleLimit;
      warnings.push(`영역 잔여 한도 ${remainingRuleLimit.toLocaleString('ko-KR')}원까지만 적용`);
    }
  }

  if (remainingCardTotalLimit !== null) {
    if (remainingCardTotalLimit === 0) {
      cappedBenefit = 0;
      warnings.push('카드 월 통합 혜택 한도 소진');
    } else if (cappedBenefit > remainingCardTotalLimit) {
      cappedBenefit = remainingCardTotalLimit;
      warnings.push(
        `월 통합 잔여 한도 ${remainingCardTotalLimit.toLocaleString('ko-KR')}원까지만 적용`,
      );
    }
  }

  return {
    rule,
    estimatedBenefit: cappedBenefit,
    remainingRuleLimit,
    reasons,
    warnings,
    isMerchantSpecific: rule.merchants.length > 0,
  };
}

function pickBestRuleEvaluation(
  evaluations: readonly RuleEvaluation[],
): RuleEvaluation | null {
  if (evaluations.length === 0) {
    return null;
  }

  const sorted = [...evaluations].sort((a, b) => {
    if (b.estimatedBenefit !== a.estimatedBenefit) {
      return b.estimatedBenefit - a.estimatedBenefit;
    }
    if (a.isMerchantSpecific !== b.isMerchantSpecific) {
      return a.isMerchantSpecific ? -1 : 1;
    }
    return b.rule.value - a.rule.value;
  });

  return sorted[0] ?? null;
}

export function evaluateCardForSpend(
  card: UserCard,
  input: SpendSimulationInput,
  logs: readonly SpendingLog[],
): CardRecommendation {
  const { currentMonthSpend, usedBenefitThisMonth } = calculateCardMonthlyStats(card, logs);
  const remainingSpendForPerformance = Math.max(0, card.minMonthlySpend - currentMonthSpend);
  const isPerformanceMet =
    card.minMonthlySpend === 0 || currentMonthSpend >= card.minMonthlySpend;

  const remainingCardTotalLimit =
    card.totalMonthlyBenefitLimit === null
      ? null
      : Math.max(0, card.totalMonthlyBenefitLimit - usedBenefitThisMonth);

  const unusableReason = getMerchantUnusableReason(card, input);
  if (unusableReason !== null) {
    return {
      card,
      isUsable: false,
      unusableReason,
      estimatedBenefit: 0,
      effectiveRate: 0,
      matchedRule: null,
      isPerformanceMet,
      currentMonthSpend,
      remainingSpendForPerformance,
      usedBenefitThisMonth,
      remainingMonthlyLimit: remainingCardTotalLimit,
      reasons: [unusableReason],
      warnings: ['해당 가맹점에서 결제할 수 없는 카드입니다.'],
    };
  }

  if (input.amount <= 0) {
    return {
      card,
      isUsable: true,
      unusableReason: null,
      estimatedBenefit: 0,
      effectiveRate: 0,
      matchedRule: null,
      isPerformanceMet,
      currentMonthSpend,
      remainingSpendForPerformance,
      usedBenefitThisMonth,
      remainingMonthlyLimit: remainingCardTotalLimit,
      reasons: ['결제 금액을 입력하면 예상 혜택이 계산됩니다.'],
      warnings: [],
    };
  }

  const matchingRules = card.rules.filter((rule) => isRuleMatchingSpend(rule, input));
  const ruleEvaluations = matchingRules.map((rule) =>
    evaluateSingleRule(card, rule, input, logs, remainingCardTotalLimit),
  );
  const bestEvaluation = pickBestRuleEvaluation(ruleEvaluations);

  if (!bestEvaluation) {
    return {
      card,
      isUsable: true,
      unusableReason: null,
      estimatedBenefit: 0,
      effectiveRate: 0,
      matchedRule: null,
      isPerformanceMet,
      currentMonthSpend,
      remainingSpendForPerformance,
      usedBenefitThisMonth,
      remainingMonthlyLimit: remainingCardTotalLimit,
      reasons: ['선택한 업종·가맹점에 해당하는 혜택 규칙이 없습니다.'],
      warnings: isPerformanceMet
        ? []
        : [`전월 실적까지 ${remainingSpendForPerformance.toLocaleString('ko-KR')}원 부족`],
    };
  }

  const warnings = [...bestEvaluation.warnings];
  const reasons = [...bestEvaluation.reasons];

  let finalBenefit = bestEvaluation.estimatedBenefit;
  if (!isPerformanceMet && !input.assumePerformanceMet) {
    finalBenefit = 0;
    warnings.unshift(
      `실적 기준(${card.minMonthlySpend.toLocaleString('ko-KR')}원)까지 ${remainingSpendForPerformance.toLocaleString('ko-KR')}원 부족하여 혜택 미적용`,
    );
  } else if (!isPerformanceMet && input.assumePerformanceMet) {
    warnings.unshift(
      `실적 충족 가정 기준 계산 (현재 ${remainingSpendForPerformance.toLocaleString('ko-KR')}원 부족)`,
    );
  }

  const effectiveRate =
    input.amount > 0
      ? Math.round((finalBenefit / input.amount) * PERCENT_DIVISOR * RATE_PRECISION_FACTOR) /
        RATE_PRECISION_FACTOR
      : 0;

  const remainingMonthlyLimit =
    remainingCardTotalLimit !== null && bestEvaluation.remainingRuleLimit !== null
      ? Math.min(remainingCardTotalLimit, bestEvaluation.remainingRuleLimit)
      : (bestEvaluation.remainingRuleLimit ?? remainingCardTotalLimit);

  return {
    card,
    isUsable: true,
    unusableReason: null,
    estimatedBenefit: finalBenefit,
    effectiveRate,
    matchedRule: bestEvaluation.rule,
    isPerformanceMet,
    currentMonthSpend,
    remainingSpendForPerformance,
    usedBenefitThisMonth,
    remainingMonthlyLimit,
    reasons,
    warnings,
  };
}

export function rankCardsForSpend(
  cards: readonly UserCard[],
  input: SpendSimulationInput,
  logs: readonly SpendingLog[],
): readonly CardRecommendation[] {
  const activeCards = cards.filter((card) => card.isActive);

  return activeCards
    .map((card) => evaluateCardForSpend(card, input, logs))
    .sort((a, b) => {
      if (a.isUsable !== b.isUsable) {
        return a.isUsable ? -1 : 1;
      }
      if (b.estimatedBenefit !== a.estimatedBenefit) {
        return b.estimatedBenefit - a.estimatedBenefit;
      }
      if (b.effectiveRate !== a.effectiveRate) {
        return b.effectiveRate - a.effectiveRate;
      }
      if (a.isPerformanceMet !== b.isPerformanceMet) {
        return a.isPerformanceMet ? -1 : 1;
      }
      return a.card.annualFee - b.card.annualFee;
    });
}
