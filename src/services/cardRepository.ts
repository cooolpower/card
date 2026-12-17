import { INITIAL_USER_CARDS, SEED_CARD_CATALOG } from '../data/seedCards';
import { loadLocalCards, loadLocalLogs, saveLocalCards, saveLocalLogs } from '../lib/storage';
import { getSupabaseClient } from '../lib/supabase';
import type { BenefitRule, CardAccentTheme, SpendCategory, SpendingLog, UserCard } from '../types/card';

const DEFAULT_INITIAL_CARD_COUNT = 7;
const MAX_SPENDING_LOGS_LIMIT = 200;

export type DataSource = 'supabase' | 'local';

export interface CatalogFetchResult {
  readonly cards: readonly UserCard[];
  readonly source: DataSource;
}

export interface WalletSnapshot {
  readonly cards: readonly UserCard[];
  readonly logs: readonly SpendingLog[];
  readonly catalogCards: readonly UserCard[];
  readonly source: DataSource;
  readonly catalogSource: DataSource;
}

interface SupabaseCardCatalogRow {
  readonly id: string;
  readonly name: string;
  readonly issuer: string;
  readonly annual_fee: number;
  readonly min_monthly_spend: number;
  readonly total_monthly_benefit_limit: number | null;
  readonly accent_theme: CardAccentTheme;
  readonly rules: readonly BenefitRule[];
}

interface SupabaseUserCardRow {
  readonly id: string;
  readonly user_id: string;
  readonly template_id: string | null;
  readonly name: string;
  readonly issuer: string;
  readonly annual_fee: number;
  readonly min_monthly_spend: number;
  readonly base_monthly_spend: number;
  readonly total_monthly_benefit_limit: number | null;
  readonly accent_theme: CardAccentTheme;
  readonly rules: readonly BenefitRule[];
  readonly is_active: boolean;
}

interface SupabaseSpendingLogRow {
  readonly id: string;
  readonly user_id: string;
  readonly card_id: string;
  readonly card_name: string;
  readonly category: SpendCategory;
  readonly merchant: string;
  readonly amount: number;
  readonly applied_benefit: number;
  readonly matched_rule_title: string;
  readonly spent_at: string;
}

function mapCatalogRowToUserCard(row: SupabaseCardCatalogRow): UserCard {
  return {
    id: row.id,
    templateId: row.id,
    name: row.name,
    issuer: row.issuer,
    annualFee: row.annual_fee,
    minMonthlySpend: row.min_monthly_spend,
    baseMonthlySpend: 0,
    totalMonthlyBenefitLimit: row.total_monthly_benefit_limit,
    accentTheme: row.accent_theme,
    rules: row.rules,
    isActive: true,
  };
}

function mapRowToUserCard(row: SupabaseUserCardRow): UserCard {
  return {
    id: row.id,
    templateId: row.template_id,
    name: row.name,
    issuer: row.issuer,
    annualFee: row.annual_fee,
    minMonthlySpend: row.min_monthly_spend,
    baseMonthlySpend: row.base_monthly_spend,
    totalMonthlyBenefitLimit: row.total_monthly_benefit_limit,
    accentTheme: row.accent_theme,
    rules: row.rules,
    isActive: row.is_active,
  };
}

function mapUserCardToRow(card: UserCard, userId: string): SupabaseUserCardRow {
  return {
    id: card.id,
    user_id: userId,
    template_id: card.templateId,
    name: card.name,
    issuer: card.issuer,
    annual_fee: card.annualFee,
    min_monthly_spend: card.minMonthlySpend,
    base_monthly_spend: card.baseMonthlySpend,
    total_monthly_benefit_limit: card.totalMonthlyBenefitLimit,
    accent_theme: card.accentTheme,
    rules: card.rules,
    is_active: card.isActive,
  };
}

function mapRowToSpendingLog(row: SupabaseSpendingLogRow): SpendingLog {
  return {
    id: row.id,
    cardId: row.card_id,
    cardName: row.card_name,
    category: row.category,
    merchant: row.merchant,
    amount: row.amount,
    appliedBenefit: row.applied_benefit,
    matchedRuleTitle: row.matched_rule_title,
    spentAt: row.spent_at,
  };
}

function buildDefaultWalletCards(catalogCards: readonly UserCard[]): readonly UserCard[] {
  if (catalogCards.length === 0) {
    return INITIAL_USER_CARDS;
  }

  const initialCardById = new Map(INITIAL_USER_CARDS.map((card) => [card.id, card]));
  const preferredDefaults = catalogCards
    .filter((card) => initialCardById.has(card.id))
    .map((card) => {
      const seedPreset = initialCardById.get(card.id);
      return {
        ...card,
        baseMonthlySpend: seedPreset?.baseMonthlySpend ?? card.baseMonthlySpend,
        isActive: true,
      };
    });

  if (preferredDefaults.length > 0) {
    return preferredDefaults;
  }

  return catalogCards.slice(0, DEFAULT_INITIAL_CARD_COUNT);
}

export async function fetchCardCatalog(): Promise<CatalogFetchResult> {
  const client = getSupabaseClient();
  if (!client) {
    return { cards: SEED_CARD_CATALOG, source: 'local' };
  }

  const { data, error } = await client
    .from('card_catalog')
    .select(
      'id, name, issuer, annual_fee, min_monthly_spend, total_monthly_benefit_limit, accent_theme, rules',
    )
    .order('id', { ascending: true });

  if (error || !data || data.length === 0) {
    return { cards: SEED_CARD_CATALOG, source: 'local' };
  }

  const catalogCards = (data as readonly SupabaseCardCatalogRow[]).map(mapCatalogRowToUserCard);
  return { cards: catalogCards, source: 'supabase' };
}

export async function fetchWalletSnapshot(userId: string | null): Promise<WalletSnapshot> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    const catalogResult = await fetchCardCatalog();
    const localCards = loadLocalCards() ?? buildDefaultWalletCards(catalogResult.cards);
    const localLogs = loadLocalLogs();
    return {
      cards: localCards,
      logs: localLogs,
      catalogCards: catalogResult.cards,
      source: 'local',
      catalogSource: catalogResult.source,
    };
  }

  const [catalogResult, cardsRes, logsRes] = await Promise.all([
    fetchCardCatalog(),
    client
      .from('user_cards')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
    client
      .from('spending_logs')
      .select('*')
      .eq('user_id', userId)
      .order('spent_at', { ascending: false })
      .limit(MAX_SPENDING_LOGS_LIMIT),
  ]);

  if (cardsRes.error || logsRes.error) {
    const fallbackCards = loadLocalCards() ?? buildDefaultWalletCards(catalogResult.cards);
    return {
      cards: fallbackCards,
      logs: loadLocalLogs(),
      catalogCards: catalogResult.cards,
      source: 'local',
      catalogSource: catalogResult.source,
    };
  }

  const remoteCards = (cardsRes.data as readonly SupabaseUserCardRow[]).map(mapRowToUserCard);
  const remoteLogs = (logsRes.data as readonly SupabaseSpendingLogRow[]).map(mapRowToSpendingLog);

  if (remoteCards.length === 0) {
    return {
      cards: buildDefaultWalletCards(catalogResult.cards),
      logs: remoteLogs,
      catalogCards: catalogResult.cards,
      source: 'supabase',
      catalogSource: catalogResult.source,
    };
  }

  return {
    cards: remoteCards,
    logs: remoteLogs,
    catalogCards: catalogResult.cards,
    source: 'supabase',
    catalogSource: catalogResult.source,
  };
}

export async function persistUserCard(card: UserCard, userId: string | null): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    return;
  }

  await client.from('user_cards').upsert(mapUserCardToRow(card, userId));
}

export async function removeUserCard(cardId: string, userId: string | null): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    return;
  }

  await client.from('user_cards').delete().eq('id', cardId).eq('user_id', userId);
}

export async function persistSpendingLog(log: SpendingLog, userId: string | null): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    return;
  }

  const row: SupabaseSpendingLogRow = {
    id: log.id,
    user_id: userId,
    card_id: log.cardId,
    card_name: log.cardName,
    category: log.category,
    merchant: log.merchant,
    amount: log.amount,
    applied_benefit: log.appliedBenefit,
    matched_rule_title: log.matchedRuleTitle,
    spent_at: log.spentAt,
  };

  await client.from('spending_logs').insert(row);
}

export async function removeSpendingLog(logId: string, userId: string | null): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    return;
  }

  await client.from('spending_logs').delete().eq('id', logId).eq('user_id', userId);
}

export function syncLocalCache(
  cards: readonly UserCard[],
  logs: readonly SpendingLog[],
): void {
  saveLocalCards(cards);
  saveLocalLogs(logs);
}
