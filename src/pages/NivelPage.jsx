import { cat, metros, variacao, tendencia, hora, haQuanto } from '../utils/util.js';
import { Badge } from '../components/Badge.jsx';
import { OpcoesPontos } from '../components/OpcoesPontos.jsx';
import { Regua, escalaPara } from '../components/Regua.jsx';
import { Grafico } from '../components/Grafico.jsx';

export function NivelPage({ pontos, pontoId, ponto, limites, historico, onSelecionarPonto }) {
  const t = ponto && limites ? tendencia(ponto.variacao, limites) : null;

  return (
    <section id="nivel" className="bloco" aria-labelledby="h-nivel">
      <div className="contenedor">
        <div className="bloco-cab">
          <h2 id="h-nivel">Nível da água</h2>
          <label className="seletor">
            <span>Ponto</span>
            <select
              id="sel-ponto"
              value={pontoId != null ? String(pontoId) : ''}
              onChange={(e) => onSelecionarPonto(Number(e.target.value))}
            >
              <OpcoesPontos pontos={pontos} />
            </select>
          </label>
        </div>

        <div className="nivel-grade">
          <div className="regua-area" id="regua-area">
            {ponto && limites && (
              <Regua
                pontoId={ponto.id}
                nivel={ponto.nivel}
                limites={limites}
                escalaMax={escalaPara(ponto.nivel, limites)}
              />
            )}
          </div>
          <div className="nivel-dados">
            <dl className="leituras" id="leituras">
              {ponto && limites && (
                <>
                  <div className={`leitura leitura-destaque ${cat(ponto.risco)}`}>
                    <dt>{`${ponto.nome}, ${ponto.cidade}/${ponto.estado}`}</dt>
                    <dd>
                      <span className="grande">{metros(ponto.nivel, limites)}</span>
                      <Badge risco={ponto.risco} />
                    </dd>
                  </div>
                  <div className="leitura">
                    <dt>Variação desde a última medição</dt>
                    <dd>{variacao(ponto.variacao, limites)}</dd>
                  </div>
                  <div className="leitura">
                    <dt>Tendência</dt>
                    <dd>
                      <span className={`tendencia ${t.classe}`}>
                        <b aria-hidden="true">{t.seta}</b>
                        {t.texto}
                      </span>
                    </dd>
                  </div>
                  <div className="leitura">
                    <dt>Qualidade da água</dt>
                    <dd>{ponto.qualidade}</dd>
                  </div>
                  <div className="leitura">
                    <dt>Atualizado</dt>
                    <dd>{haQuanto(ponto.atualizado_em)}</dd>
                  </div>
                </>
              )}
            </dl>
            <figure className="grafico">
              <figcaption>Últimas medições</figcaption>
              <div id="grafico">
                {ponto && limites && <Grafico medicoes={historico} limites={limites} />}
              </div>
            </figure>
            <div className="tabela-rolagem">
              <table id="tab-medicoes">
                {ponto && limites && (
                  <>
                    <thead>
                      <tr>
                        <th scope="col">Hora</th>
                        <th scope="col">Nível</th>
                        <th scope="col">Variação</th>
                        <th scope="col">Situação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...historico].reverse().map((m) => (
                        <tr key={m.id ?? m.criado_em}>
                          <td>
                            {hora(m.criado_em)}
                            {m.simulada ? <span className="tag-sim">simulada</span> : null}
                          </td>
                          <td>{metros(m.nivel, limites)}</td>
                          <td>{variacao(m.variacao, limites)}</td>
                          <td><Badge risco={m.risco} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
