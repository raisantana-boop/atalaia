import { useMemo, useState } from 'react';
import { CATEGORIAS, cat, haQuanto } from '../utils/util.js';
import { Badge } from '../components/Badge.jsx';

export function AlertasPage({ alertas, onVerPonto }) {
  const [filtroAlerta, setFiltroAlerta] = useState(null);

  const filtrados = useMemo(
    () => alertas.filter((a) => !filtroAlerta || a.categoria === filtroAlerta),
    [alertas, filtroAlerta],
  );

  return (
    <section id="alertas" className="bloco bloco-claro" aria-labelledby="h-alertas">
      <div className="contenedor">
        <div className="bloco-cab">
          <h2 id="h-alertas">Central de alertas</h2>
          <div className="filtros" id="filtros-alertas" role="group" aria-label="Filtrar alertas por categoria">
            {[null, ...CATEGORIAS].map((c) => {
              const n = c ? alertas.filter((a) => a.categoria === c).length : alertas.length;
              const ativo = filtroAlerta === c;
              return (
                <button
                  key={c || 'todos'}
                  type="button"
                  className={`filtro${c ? ` ${cat(c)}` : ''}${ativo ? ' ativo' : ''}`}
                  aria-pressed={String(ativo)}
                  onClick={() => setFiltroAlerta(c)}
                >
                  {c || 'Todos'}
                  <span className="filtro-n">{String(n)}</span>
                </button>
              );
            })}
          </div>
        </div>
        <ol id="lista-alertas" className="alertas">
          {!filtrados.length ? (
            <li className="vazio">
              {alertas.length
                ? 'Nenhum alerta nesta categoria.'
                : 'Nenhum alerta emitido ainda. Os alertas aparecem quando a situação de um rio muda.'}
            </li>
          ) : filtrados.map((a) => (
            <li key={a.id} className={`alerta ${cat(a.categoria)}`}>
              <div className="alerta-lado">
                <Badge risco={a.categoria} />
                <time>{haQuanto(a.criado_em)}</time>
              </div>
              <div className="alerta-corpo">
                <h3>
                  {a.titulo}
                  {a.simulado ? <span className="tag-sim">simulação</span> : null}
                </h3>
                <p>{a.mensagem}</p>
                <button
                  type="button"
                  className="link"
                  onClick={() => onVerPonto(a.ponto_id)}
                >
                  {`${a.ponto_nome}, ${a.cidade}/${a.estado}`}
                </button>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
