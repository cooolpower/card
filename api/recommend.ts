import { INITIAL_USER_CARDS } from '../src/data/seedCards';
import { rankCardsForSpend } from '../src/domain/benefitEngine';
import type { SpendCategory, SpendSimulationInput, SpendingLog, UserCard } from '../src/types/card';

interface RecommendRequestBody {
  readonly amount?: unknown;
  readonly category?: unknown;
  readonly merchant?: unknown;
  readonly assumePerformanceMet?: unknown;
  readonly cards?: readonly UserCard[];
  readonly logs?: readonly SpendingLog[];
}

const ALLOWED_CATEGORIES: ReadonlySet<SpendCategory> = new Set([
  'dining',
  'cafe',
  'mart',
  'shopping',
  'delivery_sub',
  'transit',
  'telecom',
  'medical_beauty',
  'culture',
  'travel',
  'education',
  'all',
]);

function isSpendCategory(value: unknown): value is SpendCategory {
  return typeof value === 'string' && ALLOWED_CATEGORIES.has(value as SpendCategory);
}

export async function POST(request: Request): Promise<Response> {
  let body: RecommendRequestBody;

  try {
    body = (await request.json()) as RecommendRequestBody;
  } catch {
    return Response.json(
      { error: '올바른 JSON 요청 본문이 필요합니다.' },
      { status: 400 },
    );
  }

  if (typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount <= 0) {
    return Response.json(
      { error: '결제 금액(amount)은 0보다 큰 숫자여야 합니다.' },
      { status: 400 },
    );
  }

  const category: SpendCategory = isSpendCategory(body.category) ? body.category : 'all';
  const merchant = typeof body.merchant === 'string' ? body.merchant : '';
  const assumePerformanceMet = Boolean(body.assumePerformanceMet);

  const input: SpendSimulationInput = {
    amount: Math.floor(body.amount),
    category,
    merchant,
    assumePerformanceMet,
  };

  const targetCards =
    Array.isArray(body.cards) && body.cards.length > 0 ? body.cards : INITIAL_USER_CARDS;
  const targetLogs = Array.isArray(body.logs) ? body.logs : [];

  const recommendations = rankCardsForSpend(targetCards, input, targetLogs);

  return Response.json(
    {
      input,
      bestRecommendation: recommendations[0] ?? null,
      recommendations,
    },
    { status: 200 },
  );
}
