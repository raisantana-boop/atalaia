import { useCallback, useEffect, useRef, useState } from 'react';
import { ORDEM } from '../utils/util.js';
import { api } from '../services/api.js';

export function useDashboard({ ocupado, avisar }) {
  const [dados, setDados] = useState({
    pontos: [],
    alertas: [],
    historicos: {},
    limites: null,
    carregado: false,
  });
  const [logado, setLogado] = useState(false);
  const [pontoId, setPontoId] = useState(null);
  const [comId, setComId] = useState(null);
  const [simId, setSimId] = useState(null);

  const ocupadoRef = useRef(ocupado);
  ocupadoRef.current = ocupado;

  const carregar = useCallback(async ({ silencioso = false } = {}) => {
    try {
      const d = await api('GET', '/dashboard');
      const maisGrave = [...d.pontos].sort((a, b) => ORDEM[b.risco] - ORDEM[a.risco] || b.nivel - a.nivel)[0];
      const fallbackId = maisGrave?.id ?? null;

      setDados({
        pontos: d.pontos,
        alertas: d.alertas,
        historicos: d.historicos,
        limites: d.limites,
        carregado: true,
      });

      setPontoId((prev) => (d.pontos.some((p) => p.id === Number(prev)) ? prev : fallbackId));
      setComId((prev) => (d.pontos.some((p) => p.id === Number(prev)) ? prev : fallbackId));
      setSimId((prev) => (d.pontos.some((p) => p.id === Number(prev)) ? prev : fallbackId));
    } catch (e) {
      if (!silencioso) avisar(`Não foi possível carregar os dados. ${e.message}`, true);
    }
  }, [avisar]);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const status = await api('GET', '/status');
        if (ativo) setLogado(status.autenticado);
      } catch {
        if (ativo) setLogado(false);
      }
      if (ativo) await carregar();
    })();

    const intervalo = setInterval(() => {
      if (!document.hidden && !ocupadoRef.current) carregar({ silencioso: true });
    }, 15000);

    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [carregar]);

  return {
    dados,
    logado,
    setLogado,
    pontoId,
    setPontoId,
    comId,
    setComId,
    simId,
    setSimId,
    carregar,
  };
}
