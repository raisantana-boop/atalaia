import { useEffect, useState } from 'react';

export function useSecaoAtiva(containerRef, dependencia) {
  const [secaoAtual, setSecaoAtual] = useState('');

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !('IntersectionObserver' in window)) return undefined;

    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) setSecaoAtual(e.target.id);
      }
    }, { rootMargin: '-45% 0px -50% 0px' });

    const secoes = container.querySelectorAll('section[id]');
    secoes.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [containerRef, dependencia]);

  return secaoAtual;
}
