// "Brasil por estado": cada estado é um quadrado posicionado de acordo com a geografia.
// Não depende de internet, então funciona mesmo se o mapa não carregar.
import { UF_NOMES, CLASSE, pior } from '../utils/util.js';

// [coluna, linha] de cada estado na grade de 7 colunas
export const GRADE = {
  RR: [1, 0], AP: [2, 0],
  AM: [1, 1], PA: [2, 1], MA: [3, 1], PI: [4, 1], CE: [5, 1], RN: [6, 1],
  AC: [0, 2], RO: [1, 2], MT: [2, 2], TO: [3, 2], BA: [4, 2], PE: [5, 2], PB: [6, 2],
  GO: [2, 3], DF: [3, 3], MG: [4, 3], AL: [5, 3], SE: [6, 3],
  MS: [2, 4], SP: [3, 4], RJ: [4, 4], ES: [5, 4],
  PR: [3, 5], SC: [4, 5],
  RS: [3, 6],
};

// Resumo por estado: { BA: { total: 5, pior: 'Evacuação' }, ... }
export function resumirPorEstado(pontos) {
  const grupos = {};
  for (const p of pontos) (grupos[p.estado] ??= []).push(p.risco);
  const resumo = {};
  for (const [uf, riscos] of Object.entries(grupos)) resumo[uf] = { total: riscos.length, pior: pior(riscos) };
  return resumo;
}

export function Cartograma({ pontos, ufSelecionada, aoEscolher }) {
  const resumo = resumirPorEstado(pontos);

  return (
    <div id="cartograma" className="cartograma" role="group" aria-label="Estados. Selecione um para filtrar.">
      {Object.entries(GRADE).map(([uf, [coluna, linha]]) => {
        const r = resumo[uf];
        const ativo = uf === ufSelecionada;
        const rotulo = r
          ? `${UF_NOMES[uf]}: ${r.total} ${r.total === 1 ? 'ponto' : 'pontos'}, situação mais grave: ${r.pior}`
          : `${UF_NOMES[uf]}: sem pontos cadastrados`;

        return (
          <button
            key={uf}
            type="button"
            className={`tile ${r ? `r-${CLASSE[r.pior]}` : 'tile-vazio'}${ativo ? ' tile-ativo' : ''}`}
            style={{ gridColumn: coluna + 1, gridRow: linha + 1 }}
            title={rotulo}
            aria-label={rotulo}
            aria-pressed={String(ativo)}
            onClick={() => aoEscolher(ativo ? null : uf)}
          >
            <span className="tile-uf">{uf}</span>
            {r ? <span className="tile-n">{String(r.total)}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
