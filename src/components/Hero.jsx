import { useMemo } from 'react';
import { CATEGORIAS, cat, plural } from '../utils/util.js';

export function Hero({ pontos, carregado, filtroRisco, onAlternarRisco }) {
  const contagem = useMemo(
    () => Object.fromEntries(CATEGORIAS.map((c) => [c, pontos.filter((p) => p.risco === c).length])),
    [pontos],
  );

  let titulo = 'Carregando a situação dos rios…';
  let sub = '';
  if (carregado) {
    const criticos = contagem['Evacuação'] + contagem.Alerta;
    const atencao = contagem['Atenção'];
    if (!pontos.length) {
      titulo = 'Nenhum ponto de monitoramento cadastrado';
      sub = 'Entre na administração para cadastrar o primeiro rio.';
    } else if (contagem['Evacuação']) {
      titulo = `${plural(contagem['Evacuação'], 'ponto pede', 'pontos pedem')} evacuação agora`;
      sub = 'Siga as orientações da Defesa Civil (199) se estiver perto de um rio em evacuação.';
    } else if (criticos) {
      titulo = `${plural(criticos, 'rio está', 'rios estão')} em alerta`;
      sub = 'Afaste-se das margens e acompanhe a central de alertas.';
    } else if (atencao) {
      titulo = `${plural(atencao, 'rio pede', 'rios pedem')} atenção`;
      sub = 'O nível está acima do normal. Evite áreas próximas ao rio.';
    } else {
      titulo = 'Todos os rios monitorados estão seguros';
      sub = `${plural(pontos.length, 'ponto', 'pontos')} em ${plural(new Set(pontos.map((p) => p.estado)).size, 'estado', 'estados')}, sem risco no momento.`;
    }
  }

  return (
    <section className="hero" aria-labelledby="titulo-situacao">
      <div className="contenedor hero-in">
        <div className="hero-texto">
          <h1 id="titulo-situacao">{titulo}</h1>
          <p id="sub-situacao" className="hero-sub">{sub}</p>
        </div>
        <div className="placar" id="placar" role="group" aria-label="Pontos por situação. Clique para filtrar o mapa.">
          {carregado && CATEGORIAS.map((c) => {
            const ativo = filtroRisco === c;
            return (
              <button
                key={c}
                type="button"
                className={`placar-item ${cat(c)}${ativo ? ' ativo' : ''}`}
                aria-pressed={String(ativo)}
                onClick={() => onAlternarRisco(ativo ? null : c)}
              >
                <span className="placar-n">{String(contagem[c])}</span>
                <span className="placar-nome">{c}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
