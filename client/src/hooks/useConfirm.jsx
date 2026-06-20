import { useState, useCallback, useRef } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';

export const useConfirm = () => {
  const [options, setOptions] = useState(null);
  const [loading, setLoading] = useState(false);
  const resolveRef = useRef(null);

  const confirm = useCallback((opts) => {
    const config = typeof opts === 'string' ? { message: opts } : opts;
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setOptions(config);
    });
  }, []);

  const close = (result) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setOptions(null);
    setLoading(false);
  };

  const handleConfirm = async () => {
    if (options?.onConfirm) {
      setLoading(true);
      try {
        await options.onConfirm();
        close(true);
      } catch {
        setLoading(false);
      }
      return;
    }
    close(true);
  };

  const dialog = (
    <ConfirmDialog
      open={!!options}
      title={options?.title}
      message={options?.message}
      confirmLabel={options?.confirmLabel}
      cancelLabel={options?.cancelLabel}
      loading={loading}
      onClose={() => close(false)}
      onConfirm={handleConfirm}
    />
  );

  return { confirm, dialog };
};
