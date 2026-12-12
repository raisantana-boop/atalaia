import { ORDEM, cat, plural, metros } from '../utils/util.js';
import { Badge } from '../components/Badge.jsx';
import { Cartograma } from '../components/Cartograma.jsx';
import { Mapa } from '../components/Mapa.jsx';

export function MapaPage({
  mapaRef,
  pontos,
  visiveis,
  carregado,
  pontoId,
  uf,
  busca,
  filtroRisco,
  reenquadrarChave,
  escolhendoCoord,
  mapaIndisponivel,
  notaMapa,
  onBuscaChange,
  onLimparFiltros,
  onEscolherEstado,
  onEscolherPonto,
  onVerNivel,
  onFocarPonto,
  onClicarMapa,
  onCancelarCoord,
  onMapaIndisponivel,
  onEstadosIndisponiveis,
}) {
  const filtrado = Boolean(filtroRisco || uf || busca.trim());
  const listaOrdenada = [...visiveis].sort(
    (a, b) => ORDEM[b.risco] - ORDEM[a.risco] || a.nome.localeCompare(b.nome),
  );

  return (
    <section id="mapa" className="bloco-mapa" aria-labelledby="h-mapa">
      <div className="contenedor">
        <h2 id="h-mapa" className="so-leitor">Mapa do Brasil com os pontos de monitoramento</h2>
        <div className="mapa-grade">
          <div className={`mapa-caixa${mapaIndisponivel ? ' sem-mapa' : ''}`}>
            <Mapa
              ref={mapaRef}
              todos={pontos}
              visiveis={visiveis}
              ufSelecionada={uf}
              selecionadoId={pontoId}
              reenquadrarChave={reenquadrarChave}
              escolhendoCoord={escolhendoCoord}
              indisponivel={mapaIndisponivel}
              aoEscolherPonto={onEscolherPonto}
              aoEscolherEstado={onEscolherEstado}
              aoVerNivel={onVerNivel}
              aoClicarMapa={onClicarMapa}
              aoMapaIndisponivel={onMapaIndisponivel}
              aoEstadosIndisponiveis={onEstadosIndisponiveis}
            />
            <p className="mapa-nota" id="mapa-nota" hidden={!notaMapa}>{notaMapa}</p>
            <div className="mapa-aviso" id="mapa-aviso" hidden={!escolhendoCoord}>
              Clique no mapa para escolher o local do novo ponto.{' '}
              <button type="button" className="link" id="cancelar-coord" onClick={onCancelarCoord}>
                Cancelar
              </button>
            </div>
          </div>

          <aside className="lateral" aria-label="Filtros e lista de pontos">
            <label className="busca">
              <span className="so-leitor">Buscar rio ou cidade</span>
              <input
                type="search"
                id="busca"
                placeholder="Buscar rio ou cidade"
                autoComplete="off"
                value={busca}
                onChange={(e) => onBuscaChange(e.target.value)}
              />
            </label>

            <div className="cartograma-bloco">
              <div className="lateral-cab">
                <h3>Brasil por estado</h3>
                <button
                  type="button"
                  className="link"
                  id="limpar-filtros"
                  hidden={!filtrado}
                  onClick={onLimparFiltros}
                >
                  Limpar filtros
                </button>
              </div>
              <Cartograma pontos={pontos} ufSelecionada={uf} aoEscolher={onEscolherEstado} />
            </div>

            <div className="lista-bloco">
              <h3 id="lista-titulo">
                {!carregado
                  ? 'Pontos'
                  : filtrado
                    ? plural(visiveis.length, 'ponto encontrado', 'pontos encontrados')
                    : `${plural(pontos.length, 'ponto', 'pontos')} em todo o Brasil`}
              </h3>
              <ul id="lista-pontos" className="lista-pontos">
                {carregado && !listaOrdenada.length && (
                  <li className="vazio">Nenhum ponto com esses filtros. Limpe os filtros para ver todos.</li>
                )}
                {listaOrdenada.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={`item-ponto ${cat(p.risco)}${p.id === pontoId ? ' ativo' : ''}`}
                      onClick={() => onFocarPonto(p)}
                    >
                      <span className="item-barra" aria-hidden="true" />
                      <span className="item-texto">
                        <strong>{p.nome}</strong>
                        <small>{`${p.cidade}/${p.estado}`}</small>
                      </span>
                      <span className="item-nivel">
                        {metros(p.nivel, p.limites)}
                        <Badge risco={p.risco} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
