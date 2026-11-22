import { useState, useEffect } from 'react';
import styles from './ModalContent.module.css';

interface ModalContentProps {
  initialTab: 'signin' | 'signup';
  titleId: string;
  onClose: () => void;
}

export function ModalContent({ initialTab, titleId, onClose }: ModalContentProps) {
  const [tab, setTab] = useState<'signin' | 'signup'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close dialog"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      <div className={styles.branding}>
        <span className={styles.logoMark}>GB</span>
        <h2 id={titleId} className={styles.title}>
          {tab === 'signin' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className={styles.subtitle}>
          {tab === 'signin' ? 'Sign in to your Green Basket account' : 'Join Green Basket today'}
        </p>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'signin'}
          className={`${styles.tab} ${tab === 'signin' ? styles.tabActive : ''}`}
          onClick={() => setTab('signin')}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'signup'}
          className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`}
          onClick={() => setTab('signup')}
        >
          Sign Up
        </button>
      </div>

      {tab === 'signin' ? <SignInForm /> : <SignUpForm />}
    </>
  );
}

function SignInForm() {
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <div className={styles.field}>
        <label htmlFor="modal-signin-email" className={styles.label}>Email address</label>
        <input id="modal-signin-email" type="email" className={styles.input} autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="modal-signin-password" className={styles.label}>Password</label>
        <input id="modal-signin-password" type="password" className={styles.input} autoComplete="current-password" required />
      </div>
      <button type="submit" className={styles.submitBtn}>Sign In</button>
    </form>
  );
}

function SignUpForm() {
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor="modal-signup-first" className={styles.label}>First name</label>
          <input id="modal-signup-first" type="text" className={styles.input} autoComplete="given-name" required />
        </div>
        <div className={styles.field}>
          <label htmlFor="modal-signup-last" className={styles.label}>Last name</label>
          <input id="modal-signup-last" type="text" className={styles.input} autoComplete="family-name" required />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor="modal-signup-email" className={styles.label}>Email address</label>
        <input id="modal-signup-email" type="email" className={styles.input} autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="modal-signup-password" className={styles.label}>Password</label>
        <input id="modal-signup-password" type="password" className={styles.input} autoComplete="new-password" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="modal-signup-confirm" className={styles.label}>Confirm password</label>
        <input id="modal-signup-confirm" type="password" className={styles.input} autoComplete="new-password" required />
      </div>
      <button type="submit" className={styles.submitBtn}>Create Account</button>
    </form>
  );
}
