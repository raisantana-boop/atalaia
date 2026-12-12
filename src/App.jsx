// Atalaia: ponto de entrada do frontend em React.
// Orquestra hooks, estado compartilhado e compõe cabeçalho, páginas, rodapé e diálogos.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UF_NOMES, semAcento } from './utils/util.js';
import { api } from './services/api.js';
import { useToast } from './hooks/useToast.js';
import { useSecaoAtiva } from './hooks/useSecaoAtiva.js';
import { useDashboard } from './hooks/useDashboard.js';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Footer } from './components/Footer.jsx';
import { LoginDialog } from './components/LoginDialog.jsx';
import { Toast } from './components/Toast.jsx';
import { MapaPage } from './pages/MapaPage.jsx';
import { NivelPage } from './pages/NivelPage.jsx';
import { AlertasPage } from './pages/AlertasPage.jsx';
import { ComunidadePage } from './pages/ComunidadePage.jsx';
import { SimulacaoPage } from './pages/SimulacaoPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

export default function App() {
  const [filtroRisco, setFiltroRisco] = useState(null);
  const [uf, setUf] = useState(null);
  const [busca, setBusca] = useState('');
  const [reenquadrarChave, setReenquadrarChave] = useState(0);

  const [ocupado, setOcupado] = useState(false);
  const [escolhendoCoord, setEscolhendoCoord] = useState(false);
  const [coordSelecionada, setCoordSelecionada] = useState(null);
  const [mapaIndisponivel, setMapaIndisponivel] = useState(false);
  const [notaMapa, setNotaMapa] = useState('');

  const mainRef = useRef(null);
  const mapaRef = useRef(null);
  const loginDlgRef = useRef(null);

  const { toast, avisar } = useToast();
  const {
    dados, logado, setLogado, pontoId, setPontoId, comId, setComId, simId, setSimId, carregar,
  } = useDashboard({ ocupado, avisar });
  const secaoAtual = useSecaoAtiva(mainRef, logado);

  const irPara = useCallback((id) => {
    mainRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    const aoTeclar = (e) => {
      if (e.key === 'Escape' && escolhendoCoord) {
        setEscolhendoCoord(false);
        irPara('administracao');
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [escolhendoCoord, irPara]);

  const { pontos, alertas, historicos, limites, carregado } = dados;
  const porId = useCallback((id) => pontos.find((p) => p.id === Number(id)), [pontos]);

  const visiveis = useMemo(() => {
    const q = semAcento(busca.trim());
    return pontos.filter((p) =>
      (!filtroRisco || p.risco === filtroRisco)
      && (!uf || p.estado === uf)
      && (!q || semAcento(`${p.nome} ${p.cidade} ${UF_NOMES[p.estado] || ''}`).includes(q)));
  }, [pontos, filtroRisco, uf, busca]);

  const terminarEscolhaCoord = useCallback(() => {
    setEscolhendoCoord(false);
    irPara('administracao');
  }, [irPara]);

  const aoClicarMapa = useCallback((ll) => {
    if (!escolhendoCoord) return;
    setCoordSelecionada({ lat: ll.lat, lng: ll.lng, seq: Date.now() });
    terminarEscolhaCoord();
    avisar('Local escolhido. Complete o cadastro.');
  }, [escolhendoCoord, terminarEscolhaCoord, avisar]);

  const iniciarEscolhaCoord = useCallback(() => {
    if (!mapaRef.current?.disponivel()) {
      return avisar('O mapa não está disponível. Digite a latitude e a longitude.', true);
    }
    setEscolhendoCoord(true);
    irPara('mapa');
  }, [avisar, irPara]);

  const sair = useCallback(async () => {
    try {
      await api('POST', '/logout');
    } catch {
      /* a sessão já terminou */
    }
    setLogado(false);
    avisar('Você saiu da administração.');
  }, [setLogado, avisar]);

  const pontoNivel = porId(pontoId);
  const pontoCom = porId(comId);
  const pontoSim = porId(simId);

  return (
    <>
      <a className="pular" href="#mapa">Ir para o conteúdo</a>

      <Header
        secaoAtual={secaoAtual}
        logado={logado}
        onAbrirLogin={() => loginDlgRef.current?.abrir()}
        onSair={sair}
      />

      <main ref={mainRef} id="inicio">
        <Hero
          pontos={pontos}
          carregado={carregado}
          filtroRisco={filtroRisco}
          onAlternarRisco={(novoFiltro) => {
            setFiltroRisco(novoFiltro);
            irPara('mapa');
          }}
        />

        <MapaPage
          mapaRef={mapaRef}
          pontos={pontos}
          visiveis={visiveis}
          carregado={carregado}
          pontoId={pontoId}
          uf={uf}
          busca={busca}
          filtroRisco={filtroRisco}
          reenquadrarChave={reenquadrarChave}
          escolhendoCoord={escolhendoCoord}
          mapaIndisponivel={mapaIndisponivel}
          notaMapa={notaMapa}
          onBuscaChange={(valor) => {
            setBusca(valor);
            setReenquadrarChave((k) => k + 1);
          }}
          onLimparFiltros={() => {
            setFiltroRisco(null);
            setUf(null);
            setBusca('');
            setReenquadrarChave((k) => k + 1);
          }}
          onEscolherEstado={(novaUf) => {
            setUf(novaUf);
            setReenquadrarChave((k) => k + 1);
          }}
          onEscolherPonto={(id) => {
            setPontoId(id);
            setComId(id);
            setSimId(id);
          }}
          onVerNivel={(id) => {
            setPontoId(id);
            irPara('nivel');
          }}
          onFocarPonto={(p) => {
            setPontoId(p.id);
            setComId(p.id);
            setSimId(p.id);
            mapaRef.current?.focar(p);
          }}
          onClicarMapa={aoClicarMapa}
          onCancelarCoord={terminarEscolhaCoord}
          onMapaIndisponivel={() => {
            setMapaIndisponivel(true);
            setNotaMapa('O mapa não carregou (verifique a conexão). A lista e o quadro “Brasil por estado” continuam funcionando.');
          }}
          onEstadosIndisponiveis={() => {
            setNotaMapa('Limites estaduais indisponíveis agora. Os pontos continuam no mapa.');
          }}
        />

        <NivelPage
          pontos={pontos}
          pontoId={pontoId}
          ponto={pontoNivel}
          limites={pontoNivel?.limites ?? limites}
          historico={pontoNivel ? (historicos[pontoNivel.id] || []) : []}
          onSelecionarPonto={setPontoId}
        />

        <AlertasPage
          alertas={alertas}
          onVerPonto={(id) => {
            setPontoId(id);
            irPara('nivel');
          }}
        />

        <ComunidadePage
          pontos={pontos}
          comId={comId}
          ponto={pontoCom}
          onSelecionarPonto={setComId}
          avisar={avisar}
        />

        <SimulacaoPage
          pontos={pontos}
          simId={simId}
          ponto={pontoSim}
          historico={pontoSim ? (historicos[pontoSim.id] || []) : []}
          limites={pontoSim?.limites ?? limites}
          logado={logado}
          ocupado={ocupado}
          onOcupadoChange={setOcupado}
          onSelecionarPonto={setSimId}
          onAbrirLogin={() => loginDlgRef.current?.abrir()}
          onRecarregar={carregar}
          avisar={avisar}
        />

        <AdminPage
          pontos={pontos}
          pontoId={pontoId}
          logado={logado}
          coordSelecionada={coordSelecionada}
          onIniciarEscolhaCoord={iniciarEscolhaCoord}
          onRecarregar={carregar}
          avisar={avisar}
        />
      </main>

      <Footer />

      <LoginDialog
        ref={loginDlgRef}
        onSucesso={() => {
          setLogado(true);
          avisar('Login feito. A administração está disponível.');
        }}
      />

      <Toast {...toast} />
    </>
  );
}
