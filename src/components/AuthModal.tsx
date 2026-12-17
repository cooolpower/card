import { CheckCircle2, Cloud, LogOut, Mail, X } from 'lucide-react';
import { type FormEvent, type ReactElement, useEffect, useId, useRef, useState } from 'react';
import type { AuthState } from '../hooks/useAuth';
import * as styles from '../styles/app.css';

interface AuthModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly auth: AuthState;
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

export function AuthModal({ isOpen, onClose, auth }: AuthModalProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();
  const [email, setEmail] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      emailInputRef.current?.focus();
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setIsSubmitting(true);
    await auth.signInWithMagicLink(email);
    setIsSubmitting(false);
  };

  const handleClose = (): void => {
    auth.clearMessage();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.modalDialog}
      aria-labelledby={titleId}
      onClose={handleClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className={styles.modalHeader}>
        <h1 id={titleId} style={{ fontSize: '1.125rem', fontWeight: 700 }}>
          클라우드 동기화 · 계정
        </h1>
        <button
          type="button"
          className={styles.secondaryButton}
          aria-label="닫기"
          onClick={handleClose}
          style={{ padding: '0.4rem' }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.modalBody}>
        {!auth.isConfigured ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <span className={styles.badgeWarning}>로컬 데모 모드</span>
            <p style={{ fontSize: '0.9rem', color: '#475569' }}>
              현재 Supabase 환경 변수가 설정되지 않아 브라우저 <code>LocalStorage</code>에 자동
              저장됩니다.
            </p>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
              SaaS 클라우드 동기화를 켜려면 <code>.env.local</code> 또는 Vercel 환경 변수에{' '}
              <code>VITE_SUPABASE_URL</code>과 <code>VITE_SUPABASE_ANON_KEY</code>를 설정하고{' '}
              <code>supabase/migrations/0001_init_schema.sql</code>을 실행해 주세요.
            </p>
          </div>
        ) : auth.user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={20} color="#059669" aria-hidden="true" />
              <strong>{auth.user.email}</strong>
            </div>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>
              내 카드 목록과 소비 기록이 Supabase PostgreSQL에 실시간 동기화되고 있습니다.
            </p>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => void auth.signOut()}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>로그아웃</span>
            </button>
          </div>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBlockEnd: '0.75rem' }}>
              <Cloud size={18} color="#2563eb" aria-hidden="true" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                이메일 매직링크로 5초 로그인
              </span>
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="auth-email" className={styles.fieldLabel}>
                이메일 주소
              </label>
              <input
                ref={emailInputRef}
                id="auth-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={styles.textInput}
              />
            </div>

            {auth.authMessage && (
              <p style={{ fontSize: '0.85rem', color: '#1e40af', marginBlockEnd: '0.75rem' }}>
                {auth.authMessage}
              </p>
            )}

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={isSubmitting}
              style={{ width: '100%' }}
            >
              <Mail size={16} aria-hidden="true" />
              <span>{isSubmitting ? '전송 중...' : '로그인 링크 받기'}</span>
            </button>
          </form>
        )}
      </div>

      <div className={styles.modalFooter}>
        <button type="button" className={styles.secondaryButton} onClick={handleClose}>
          닫기
        </button>
      </div>
    </dialog>
  );
}
