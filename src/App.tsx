import { type ReactElement, useCallback, useEffect, useState } from 'react';
import { type ActiveTab, AppShell } from './components/AppShell';
import { AuthModal } from './components/AuthModal';
import { CardFormModal } from './components/CardFormModal';
import { HistoryView } from './components/HistoryView';
import { RecommendView } from './components/RecommendView';
import { WalletView } from './components/WalletView';
import { useAuth } from './hooks/useAuth';
import { useCardWallet } from './hooks/useCardWallet';
import { useRecommendation } from './hooks/useRecommendation';
import { formatCurrency } from './lib/format';
import * as styles from './styles/app.css';
import type { CardRecommendation, UserCard } from './types/card';

const TOAST_DURATION_MS = 2800;

export function App(): ReactElement {
  const [activeTab, setActiveTab] = useState<ActiveTab>('recommend');
  const [isCardModalOpen, setIsCardModalOpen] = useState<boolean>(false);
  const [editingCard, setEditingCard] = useState<UserCard | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const auth = useAuth();
  const wallet = useCardWallet(auth.user?.id ?? null);
  const recommendationState = useRecommendation(wallet.cards, wallet.logs);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timer = window.setTimeout(() => setToastMessage(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleRecordSpend = useCallback(
    (recommendation: CardRecommendation): void => {
      wallet.recordSpend({
        recommendation,
        amount: recommendationState.input.amount,
        category: recommendationState.input.category,
        merchant: recommendationState.input.merchant,
      });

      setToastMessage(
        `${recommendation.card.name} 결제 기록 완료 (+${formatCurrency(recommendation.estimatedBenefit)} 혜택)`,
      );
    },
    [wallet, recommendationState.input],
  );

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        syncSource={wallet.syncSource}
        userEmail={auth.user?.email ?? null}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      >
        {activeTab === 'recommend' && (
          <RecommendView
            recommendationState={recommendationState}
            onRecordSpend={handleRecordSpend}
            onGoToWallet={() => setActiveTab('wallet')}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            wallet={wallet}
            onOpenCreateModal={() => {
              setEditingCard(null);
              setIsCardModalOpen(true);
            }}
            onOpenEditModal={(card) => {
              setEditingCard(card);
              setIsCardModalOpen(true);
            }}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView logs={wallet.logs} onDeleteLog={wallet.deleteLog} />
        )}
      </AppShell>

      <CardFormModal
        isOpen={isCardModalOpen}
        editingCard={editingCard}
        onClose={() => {
          setIsCardModalOpen(false);
          setEditingCard(null);
        }}
        onSubmit={(draft) => {
          if (editingCard) {
            wallet.updateCard(editingCard.id, draft);
            setToastMessage(`${draft.name} 카드 혜택이 수정되었습니다.`);
          } else {
            wallet.addCustomCard(draft);
            setToastMessage(`${draft.name} 카드가 내 지갑에 등록되었습니다.`);
          }
          setEditingCard(null);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        auth={auth}
      />

      {toastMessage && (
        <output className={styles.toastBanner} aria-live="polite">
          {toastMessage}
        </output>
      )}
    </>
  );
}
