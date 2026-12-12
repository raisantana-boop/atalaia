import { useEffect, useRef, useState } from 'react';
import { metros, variacao } from '../utils/util.js';
import { api } from '../services/api.js';
import { OpcoesPontos } from '../components/OpcoesPontos.jsx';
import { Regua, escalaPara } from '../components/Regua.jsx';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export function SimulacaoPage({
  pontos,
  simId,
  ponto,
  historico,
  limites,
  logado,
  ocupado,
  onOcupadoChange,
  onSelecionarPonto,
  onAbrirLogin,
  onRecarregar,
  avisar,
}) {
  const [simLog, setSimLog] = useState([]);
  const [simNivelOverride, setSimNivelOverride] = useState(null);
  const [simEncerrarForcado, setSimEncerrarForcado] = useState(false);
  const simLogRef = useRef(null);

  useEffect(() => {
    simLogRef.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }, [simLog]);

  const ativa = ponto ? historico.some((m) => m.simulada) : false;
  const nivelExibido = simNivelOverride ?? ponto?.nivel ?? 0;
  const nivelCritico = limites?.simulacao?.nivel ?? 3.8;

  function registrarPasso(texto, tipo = '') {
    setSimLog((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, hora: new Date().toLocaleTimeString('pt-BR'), texto, tipo },
    ]);
  }

  async function simular() {
    if (!logado) return onAbrirLogin();
    if (!ponto || ocupado) return;
    onOcupadoChange(true);
    setSimEncerrarForcado(false);
    setSimLog([]);
    try {
      registrarPasso(`Simulação iniciada em ${ponto.nome}, ${ponto.cidade}/${ponto.estado}.`);
      await esperar(600);
      registrarPasso(`Nível real: ${metros(ponto.nivel, ponto.limites)} (${ponto.risco}).`);
      await esperar(700);
      registrarPasso('Enviando uma medição crítica de teste…');
      const r = await api('POST', '/simulacoes', { pontoId: ponto.id });
      setSimNivelOverride(r.ponto.nivel);
      registrarPasso(
        `Nível sobe para ${metros(r.ponto.nivel, r.ponto.limites)}, subindo ${variacao(r.ponto.variacao, r.ponto.limites)} por medição.`,
        'sobe',
      );
      await esperar(1100);
      registrarPasso(`Situação do ponto: ${r.risco}.`, 'critico');
      await esperar(600);
      registrarPasso('Alerta de evacuação criado e marcado como simulado.', 'critico');
      onOcupadoChange(false);
      await onRecarregar({ silencioso: true });
      setSimNivelOverride(null);
      registrarPasso('Central de alertas e mapa atualizados. Ao terminar, encerre a simulação.');
      setSimEncerrarForcado(true);
    } catch (e) {
      registrarPasso(`Não foi possível simular: ${e.message}`, 'erro');
      avisar(e.message, true);
    } finally {
      onOcupadoChange(false);
    }
  }

  async function encerrarSimulacao() {
    if (!ponto) return;
    try {
      await api('DELETE', `/simulacoes/${ponto.id}`);
      setSimEncerrarForcado(false);
      setSimNivelOverride(null);
      registrarPasso('Simulação encerrada. O ponto voltou à última medição real.');
      await onRecarregar({ silencioso: true });
      avisar('Simulação encerrada.');
    } catch (e) {
      avisar(e.message, true);
    }
  }

  return (
    <section id="simulacao" className="bloco" aria-labelledby="h-simulacao">
      <div className="contenedor">
        <div className="bloco-cab">
          <h2 id="h-simulacao">Simulação de emergência</h2>
        </div>
        <div className="sim-grade">
          <div className="sim-controles">
            <p className="sim-aviso">
              Modo de treinamento. A simulação leva o ponto escolhido a 3,80 m, aciona o alerta de evacuação e aparece como <strong>simulada</strong> na central de alertas. Ao encerrar, o ponto volta à última medição real.
            </p>
            <label className="seletor seletor-cheio">
              <span>Ponto</span>
              <select
                id="sel-simulacao"
                value={simId != null ? String(simId) : ''}
                onChange={(e) => {
                  onSelecionarPonto(Number(e.target.value));
                  setSimLog([]);
                  setSimNivelOverride(null);
                  setSimEncerrarForcado(false);
                }}
              >
                <OpcoesPontos pontos={pontos} />
              </select>
            </label>
            <div className="sim-acoes">
              <button
                type="button"
                className="btn btn-perigo"
                id="btn-simular"
                disabled={!logado || ocupado}
                onClick={simular}
              >
                Simular elevação crítica
              </button>
              <button
                type="button"
                className="btn btn-claro"
                id="btn-encerrar-sim"
                hidden={!(ativa || simEncerrarForcado)}
                onClick={encerrarSimulacao}
              >
                Encerrar simulação
              </button>
            </div>
            <p className="sim-ajuda" id="sim-ajuda">
              {!logado
                ? 'Entre na administração para simular. Visitantes só acompanham.'
                : ativa
                  ? 'Simulação em andamento neste ponto. Encerre para voltar à última medição real.'
                  : ''}
            </p>
          </div>
          <div className="sim-palco" aria-live="polite">
            <div className="sim-regua" id="sim-regua">
              {ponto && limites && (
                <Regua
                  pontoId={ponto.id}
                  nivel={nivelExibido}
                  limites={limites}
                  escalaMax={escalaPara(Math.max(nivelExibido, nivelCritico), limites)}
                />
              )}
            </div>
            <ol className="sim-log" id="sim-log" ref={simLogRef}>
              {simLog.map((item) => (
                <li key={item.id} className={item.tipo || undefined}>
                  <time>{item.hora}</time>
                  {item.texto}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
