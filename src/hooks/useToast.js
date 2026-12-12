import { useCallback, useEffect, useRef, useState } from 'react';

export function useToast() {
  const [toast, setToast] = useState({ visivel: false, texto: '', erro: false });
  const timerRef = useRef(null);

  const avisar = useCallback((texto, erro = false) => {
    setToast({ visivel: true, texto, erro });
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setToast((t) => ({ ...t, visivel: false }));
    }, 6000);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { toast, avisar };
}
