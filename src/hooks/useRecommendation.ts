import { useMemo, useState } from 'react';
import { rankCardsForSpend } from '../domain/benefitEngine';
import type {
  CardRecommendation,
  SpendCategory,
  SpendSimulationInput,
  SpendingLog,
  UserCard,
} from '../types/card';

const DEFAULT_SPEND_AMOUNT = 12000;

export interface RecommendationHookResult {
  readonly input: SpendSimulationInput;
  readonly recommendations: readonly CardRecommendation[];
  readonly bestRecommendation: CardRecommendation | null;
  readonly setAmount: (amount: number) => void;
  readonly addQuickAmount: (delta: number) => void;
  readonly setCategory: (category: SpendCategory) => void;
  readonly setMerchant: (merchant: string) => void;
  readonly setAssumePerformanceMet: (value: boolean) => void;
}

export function useRecommendation(
  cards: readonly UserCard[],
  logs: readonly SpendingLog[],
): RecommendationHookResult {
  const [amount, setAmountState] = useState<number>(DEFAULT_SPEND_AMOUNT);
  const [category, setCategory] = useState<SpendCategory>('cafe');
  const [merchant, setMerchant] = useState<string>('스타벅스');
  const [assumePerformanceMet, setAssumePerformanceMet] = useState<boolean>(true);

  const input: SpendSimulationInput = useMemo(
    () => ({
      amount,
      category,
      merchant,
      assumePerformanceMet,
    }),
    [amount, category, merchant, assumePerformanceMet],
  );

  const recommendations = useMemo(
    () => rankCardsForSpend(cards, input, logs),
    [cards, input, logs],
  );

  const bestRecommendation = recommendations[0] ?? null;

  const setAmount = (nextAmount: number): void => {
    setAmountState(Math.max(0, Math.floor(nextAmount)));
  };

  const addQuickAmount = (delta: number): void => {
    setAmountState((prev) => Math.max(0, prev + delta));
  };

  const handleCategoryChange = (nextCategory: SpendCategory): void => {
    setCategory(nextCategory);
    setMerchant('');
  };

  return {
    input,
    recommendations,
    bestRecommendation,
    setAmount,
    addQuickAmount,
    setCategory: handleCategoryChange,
    setMerchant,
    setAssumePerformanceMet,
  };
}
