import { useCallback, useEffect, useState } from 'react';
import { INITIAL_USER_CARDS, SEED_CARD_CATALOG } from '../data/seedCards';
import {
  type DataSource,
  fetchWalletSnapshot,
  persistSpendingLog,
  persistUserCard,
  removeSpendingLog,
  removeUserCard,
  syncLocalCache,
} from '../services/cardRepository';
import type {
  CardRecommendation,
  NewCardDraft,
  SpendCategory,
  SpendingLog,
  UserCard,
} from '../types/card';

export interface WalletHookResult {
  readonly cards: readonly UserCard[];
  readonly logs: readonly SpendingLog[];
  readonly catalogCards: readonly UserCard[];
  readonly syncSource: DataSource;
  readonly catalogSource: DataSource;
  readonly isLoading: boolean;
  readonly addCustomCard: (draft: NewCardDraft) => void;
  readonly updateCard: (cardId: string, draft: NewCardDraft) => void;
  readonly addCatalogCard: (templateId: string) => void;
  readonly toggleCardActive: (cardId: string) => void;
  readonly updateBaseSpend: (cardId: string, baseMonthlySpend: number) => void;
  readonly deleteCard: (cardId: string) => void;
  readonly recordSpend: (params: {
    readonly recommendation: CardRecommendation;
    readonly amount: number;
    readonly category: SpendCategory;
    readonly merchant: string;
  }) => void;
  readonly deleteLog: (logId: string) => void;
}

export function useCardWallet(userId: string | null): WalletHookResult {
  const [cards, setCards] = useState<readonly UserCard[]>(INITIAL_USER_CARDS);
  const [logs, setLogs] = useState<readonly SpendingLog[]>([]);
  const [catalogCards, setCatalogCards] = useState<readonly UserCard[]>(SEED_CARD_CATALOG);
  const [syncSource, setSyncSource] = useState<DataSource>('local');
  const [catalogSource, setCatalogSource] = useState<DataSource>('local');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchWalletSnapshot(userId).then((snapshot) => {
      if (!isMounted) {
        return;
      }
      setCards(snapshot.cards);
      setLogs(snapshot.logs);
      setCatalogCards(snapshot.catalogCards);
      setSyncSource(snapshot.source);
      setCatalogSource(snapshot.catalogSource);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (isLoading) {
      return;
    }
    syncLocalCache(cards, logs);
  }, [cards, logs, isLoading]);

  const addCustomCard = useCallback(
    (draft: NewCardDraft): void => {
      const newCard: UserCard = {
        id: `custom-${crypto.randomUUID()}`,
        templateId: null,
        name: draft.name.trim(),
        issuer: draft.issuer.trim(),
        annualFee: draft.annualFee,
        minMonthlySpend: draft.minMonthlySpend,
        baseMonthlySpend: draft.baseMonthlySpend,
        totalMonthlyBenefitLimit: draft.totalMonthlyBenefitLimit,
        accentTheme: draft.accentTheme,
        rules: draft.rules,
        isActive: true,
      };

      setCards((prev) => [newCard, ...prev]);
      void persistUserCard(newCard, userId);
    },
    [userId],
  );

  const updateCard = useCallback(
    (cardId: string, draft: NewCardDraft): void => {
      let updatedCard: UserCard | null = null;
      setCards((prev) =>
        prev.map((card) => {
          if (card.id !== cardId) {
            return card;
          }
          updatedCard = {
            ...card,
            name: draft.name.trim(),
            issuer: draft.issuer.trim(),
            annualFee: draft.annualFee,
            minMonthlySpend: draft.minMonthlySpend,
            baseMonthlySpend: draft.baseMonthlySpend,
            totalMonthlyBenefitLimit: draft.totalMonthlyBenefitLimit,
            accentTheme: draft.accentTheme,
            rules: draft.rules,
          };
          return updatedCard;
        }),
      );
      if (updatedCard) {
        void persistUserCard(updatedCard, userId);
      }
    },
    [userId],
  );

  const addCatalogCard = useCallback(
    (templateId: string): void => {
      const template = catalogCards.find((item) => item.id === templateId);
      if (!template) {
        return;
      }

      const clonedCard: UserCard = {
        ...template,
        id: `${template.id}-${crypto.randomUUID().slice(0, 8)}`,
        isActive: true,
      };

      setCards((prev) => [clonedCard, ...prev]);
      void persistUserCard(clonedCard, userId);
    },
    [catalogCards, userId],
  );

  const toggleCardActive = useCallback(
    (cardId: string): void => {
      let updatedCard: UserCard | null = null;
      setCards((prev) =>
        prev.map((card) => {
          if (card.id !== cardId) {
            return card;
          }
          updatedCard = { ...card, isActive: !card.isActive };
          return updatedCard;
        }),
      );
      if (updatedCard) {
        void persistUserCard(updatedCard, userId);
      }
    },
    [userId],
  );

  const updateBaseSpend = useCallback(
    (cardId: string, baseMonthlySpend: number): void => {
      const sanitized = Math.max(0, Math.floor(baseMonthlySpend));
      let updatedCard: UserCard | null = null;
      setCards((prev) =>
        prev.map((card) => {
          if (card.id !== cardId) {
            return card;
          }
          updatedCard = { ...card, baseMonthlySpend: sanitized };
          return updatedCard;
        }),
      );
      if (updatedCard) {
        void persistUserCard(updatedCard, userId);
      }
    },
    [userId],
  );

  const deleteCard = useCallback(
    (cardId: string): void => {
      setCards((prev) => prev.filter((card) => card.id !== cardId));
      void removeUserCard(cardId, userId);
    },
    [userId],
  );

  const recordSpend = useCallback(
    (params: {
      readonly recommendation: CardRecommendation;
      readonly amount: number;
      readonly category: SpendCategory;
      readonly merchant: string;
    }): void => {
      const { recommendation, amount, category, merchant } = params;
      if (amount <= 0) {
        return;
      }

      const newLog: SpendingLog = {
        id: `log-${crypto.randomUUID()}`,
        cardId: recommendation.card.id,
        cardName: recommendation.card.name,
        category,
        merchant: merchant.trim() || '일반 가맹점',
        amount,
        appliedBenefit: recommendation.estimatedBenefit,
        matchedRuleTitle: recommendation.matchedRule?.title ?? '혜택 미적용 결제',
        spentAt: new Date().toISOString(),
      };

      setLogs((prev) => [newLog, ...prev]);
      void persistSpendingLog(newLog, userId);
    },
    [userId],
  );

  const deleteLog = useCallback(
    (logId: string): void => {
      setLogs((prev) => prev.filter((item) => item.id !== logId));
      void removeSpendingLog(logId, userId);
    },
    [userId],
  );

  return {
    cards,
    logs,
    catalogCards,
    syncSource,
    catalogSource,
    isLoading,
    addCustomCard,
    updateCard,
    addCatalogCard,
    toggleCardActive,
    updateBaseSpend,
    deleteCard,
    recordSpend,
    deleteLog,
  };
}
