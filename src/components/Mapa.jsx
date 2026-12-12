// Mapa nacional com Leaflet. Se o Leaflet não carregar (sem internet), o mapa fica indisponível
// e o app continua funcionando com a lista e o "Brasil por estado".
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { UF_NOMES, CLASSE, ICONE, metros } from '../utils/util.js';
import { resumirPorEstado } from './Cartograma.jsx';

const BRASIL = [[-33.9, -73.9], [5.4, -34.7]];

// Malha oficial dos estados (IBGE). Só é carregada quando há internet.
const IBGE_ESTADOS = 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR'
  + '?formato=application/vnd.geo+json&qualidade=minima&intrarregiao=UF';

const COD_UF = {
  11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE',
  24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP',
  41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF',
};

const COR = { Seguro: '#2E9E6B', 'Atenção': '#E0A800', Alerta: '#E8691A', 'Evacuação': '#C8222B' };
const OPACIDADE = { Seguro: 0.14, 'Atenção': 0.42, Alerta: 0.5, 'Evacuação': 0.58 };
const TAMANHO = { Seguro: 16, 'Atenção': 20, Alerta: 24, 'Evacuação': 28 };

function criarConteudoPopup(p, aoVerNivel) {
  const wrap = document.createElement('div');
  wrap.className = 'popup';

  const nome = document.createElement('strong');
  nome.textContent = p.nome;

  const local = document.createElement('span');
  local.className = 'popup-local';
  local.textContent = `${p.cidade}/${p.estado}`;

  const linha = document.createElement('div');
  linha.className = 'popup-linha';

  const badge = document.createElement('span');
  badge.className = `badge r-${CLASSE[p.risco]}`;
  const icone = document.createElement('span');
  icone.className = 'badge-icone';
  icone.setAttribute('aria-hidden', 'true');
  icone.textContent = ICONE[p.risco];
  badge.append(icone, p.risco);

  const nivel = document.createElement('span');
  nivel.textContent = metros(p.nivel, p.limites);
  linha.append(badge, nivel);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'link';
  btn.textContent = 'Ver nível da água';
  btn.addEventListener('click', () => aoVerNivel(p.id));

  wrap.append(nome, local, linha, btn);
  return wrap;
}

export const Mapa = forwardRef(function Mapa(
  {
    todos,
    visiveis,
    ufSelecionada,
    selecionadoId,
    reenquadrarChave,
    escolhendoCoord,
    indisponivel,
    aoEscolherPonto,
    aoEscolherEstado,
    aoVerNivel,
    aoClicarMapa,
    aoMapaIndisponivel,
    aoEstadosIndisponiveis,
  },
  ref,
) {
  const containerRef = useRef(null);
  const mapaRef = useRef(null);
  const camadaPontosRef = useRef(null);
  const camadaEstadosRef = useRef(null);
  const marcadoresRef = useRef(new Map());
  const resumoRef = useRef({});
  const ufAtivaRef = useRef(null);
  const selecionadoIdRef = useRef(selecionadoId);

  const callbacksRef = useRef({
    aoEscolherPonto,
    aoEscolherEstado,
    aoVerNivel,
    aoClicarMapa,
    aoMapaIndisponivel,
    aoEstadosIndisponiveis,
  });
  callbacksRef.current = {
    aoEscolherPonto,
    aoEscolherEstado,
    aoVerNivel,
    aoClicarMapa,
    aoMapaIndisponivel,
    aoEstadosIndisponiveis,
  };
  selecionadoIdRef.current = selecionadoId;

  useImperativeHandle(ref, () => ({
    focar(ponto) {
      const mapa = mapaRef.current;
      if (!mapa || !ponto) return;
      mapa.flyTo([ponto.latitude, ponto.longitude], Math.max(mapa.getZoom(), 8), { duration: 0.9 });
      const marcador = marcadoresRef.current.get(ponto.id);
      if (marcador) setTimeout(() => marcador.openPopup(), 700);
    },
    disponivel() {
      return Boolean(mapaRef.current);
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    const L = window.L;
    if (!container || !L) {
      callbacksRef.current.aoMapaIndisponivel?.();
      return undefined;
    }

    let desmontado = false;

    const mapa = L.map(container, {
      minZoom: 3, maxZoom: 15, scrollWheelZoom: false,
      maxBounds: [[-46, -86], [16, -20]], maxBoundsViscosity: 0.7,
    });
    mapa.fitBounds(BRASIL);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);

    mapa.createPane('estados');
    mapa.getPane('estados').style.zIndex = 350;

    const camadaPontos = L.layerGroup().addTo(mapa);
    mapaRef.current = mapa;
    camadaPontosRef.current = camadaPontos;

    // A roda do mouse só dá zoom depois de clicar no mapa; assim ela não "prende" a rolagem da página
    mapa.on('click', (e) => {
      mapa.scrollWheelZoom.enable();
      callbacksRef.current.aoClicarMapa?.(e.latlng);
    });
    const desabilitarScroll = () => mapa.scrollWheelZoom.disable();
    container.addEventListener('mouseleave', desabilitarScroll);

    let obs = null;
    if (window.ResizeObserver) {
      obs = new ResizeObserver(() => mapa.invalidateSize());
      obs.observe(container);
    }

    function estiloEstado(feature) {
      const uf = COD_UF[Number(feature.properties.codarea)];
      const r = resumoRef.current[uf];
      const selecionado = uf === ufAtivaRef.current;
      if (!r) return { fillColor: '#8FA5AA', fillOpacity: 0.06, color: '#FFFFFF', weight: 1 };
      return {
        fillColor: COR[r.pior],
        fillOpacity: OPACIDADE[r.pior],
        color: selecionado ? '#0C2B36' : '#FFFFFF',
        weight: selecionado ? 2.5 : 1,
      };
    }

    (async () => {
      try {
        const resposta = await fetch(IBGE_ESTADOS);
        if (!resposta.ok) throw new Error(`IBGE respondeu ${resposta.status}`);
        const dados = await resposta.json();
        if (desmontado) return;
        const camadaEstados = L.geoJSON(dados, {
          pane: 'estados',
          style: estiloEstado,
          onEachFeature(feature, camada) {
            const uf = COD_UF[Number(feature.properties.codarea)];
            if (!uf) return;
            camada.bindTooltip(() => {
              const r = resumoRef.current[uf];
              return r
                ? `${UF_NOMES[uf]}: ${r.total} ${r.total === 1 ? 'ponto' : 'pontos'} · ${r.pior}`
                : `${UF_NOMES[uf]}: sem pontos`;
            }, { sticky: true, className: 'dica-estado' });
            camada.on('click', (e) => {
              if (e.originalEvent) L.DomEvent.stopPropagation(e);
              callbacksRef.current.aoEscolherEstado?.(uf === ufAtivaRef.current ? null : uf);
            });
          },
        }).addTo(mapa);
        camadaEstados.setStyle(estiloEstado);
        camadaEstadosRef.current = camadaEstados;
      } catch (erro) {
        if (!desmontado) {
          console.warn('Limites estaduais indisponíveis:', erro.message);
          callbacksRef.current.aoEstadosIndisponiveis?.();
        }
      }
    })();

    return () => {
      desmontado = true;
      container.removeEventListener('mouseleave', desabilitarScroll);
      obs?.disconnect();
      mapa.remove();
      mapaRef.current = null;
      camadaPontosRef.current = null;
      camadaEstadosRef.current = null;
      marcadoresRef.current.clear();
    };
  }, []);

  // Atualiza camada de estados e pinos quando os pontos ou filtros mudam
  useEffect(() => {
    const L = window.L;
    const camadaPontos = camadaPontosRef.current;
    if (!L || !camadaPontos) return;

    resumoRef.current = resumirPorEstado(todos);
    ufAtivaRef.current = ufSelecionada;
    if (camadaEstadosRef.current) {
      camadaEstadosRef.current.setStyle((feature) => {
        const uf = COD_UF[Number(feature.properties.codarea)];
        const r = resumoRef.current[uf];
        const selecionado = uf === ufAtivaRef.current;
        if (!r) return { fillColor: '#8FA5AA', fillOpacity: 0.06, color: '#FFFFFF', weight: 1 };
        return {
          fillColor: COR[r.pior],
          fillOpacity: OPACIDADE[r.pior],
          color: selecionado ? '#0C2B36' : '#FFFFFF',
          weight: selecionado ? 2.5 : 1,
        };
      });
    }

    camadaPontos.clearLayers();
    marcadoresRef.current.clear();

    // Os mais graves por último, para ficarem por cima
    const ordenados = [...visiveis].sort((a, b) => Object.keys(COR).indexOf(a.risco) - Object.keys(COR).indexOf(b.risco));
    for (const p of ordenados) {
      const tamanho = TAMANHO[p.risco];
      const icone = L.divIcon({
        className: 'pino-caixa',
        iconSize: [tamanho, tamanho],
        iconAnchor: [tamanho / 2, tamanho / 2],
        popupAnchor: [0, -tamanho / 2],
        html: `<span class="pino r-${CLASSE[p.risco]}${p.id === selecionadoIdRef.current ? ' pino-ativo' : ''}" style="width:${tamanho}px;height:${tamanho}px">`
          + `${p.risco === 'Seguro' ? '' : `<i aria-hidden="true">${ICONE[p.risco]}</i>`}`
          + `${p.risco === 'Evacuação' ? '<b class="pulso"></b>' : ''}</span>`,
      });
      const marcador = L.marker([p.latitude, p.longitude], {
        icon: icone,
        title: `${p.nome}, ${p.cidade}/${p.estado}: ${p.risco}`,
        alt: `${p.nome}: ${p.risco}`,
        riseOnHover: true,
      });
      marcador.bindPopup(() => criarConteudoPopup(p, (id) => callbacksRef.current.aoVerNivel?.(id)));
      marcador.on('click', () => callbacksRef.current.aoEscolherPonto?.(p.id));
      marcador.addTo(camadaPontos);
      marcadoresRef.current.set(p.id, marcador);
    }
  }, [todos, visiveis, ufSelecionada]);

  // Destaca o pino selecionado sem fechar o popup que acabou de abrir
  useEffect(() => {
    for (const [id, marcador] of marcadoresRef.current.entries()) {
      const el = marcador.getElement();
      const pino = el?.querySelector('.pino');
      if (pino) pino.classList.toggle('pino-ativo', id === selecionadoId);
    }
  }, [selecionadoId]);

  // Enquadra os pontos do estado escolhido, ou o Brasil inteiro
  useEffect(() => {
    if (!reenquadrarChave) return;
    const L = window.L;
    const mapa = mapaRef.current;
    if (!L || !mapa) return;

    const doEstado = ufSelecionada ? visiveis.filter((p) => p.estado === ufSelecionada) : [];
    if (doEstado.length) {
      mapa.fitBounds(L.latLngBounds(doEstado.map((p) => [p.latitude, p.longitude])), { padding: [60, 60], maxZoom: 9 });
    } else {
      mapa.fitBounds(BRASIL);
    }
  }, [reenquadrarChave]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={containerRef}
      id="mapa-brasil"
      className={`mapa-brasil${escolhendoCoord ? ' escolhendo' : ''}`}
      hidden={indisponivel}
      aria-label="Mapa do Brasil com os pontos de monitoramento"
    />
  );
});
