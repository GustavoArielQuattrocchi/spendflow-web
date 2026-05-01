import { useEffect, useState } from 'react';

type SnackbarProps = {
  message: string | null;
  duration?: number;
  onDismiss: () => void;
};

export function Snackbar({ message, duration = 2200, onDismiss }: SnackbarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [message, duration, onDismiss]);

  if (!visible || !message) return null;

  return (
    <div role="status" aria-live="polite" className="snackbar">
      {message}
    </div>
  );
}

export function useSnackbar() {
  const [message, setMessage] = useState<string | null>(null);
  return {
    message,
    show: (msg: string) => setMessage(msg),
    dismiss: () => setMessage(null),
  };
}
