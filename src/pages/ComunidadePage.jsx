import { useMemo, useState } from 'react';
import { cat, metros, haQuanto, distanciaKm } from '../utils/util.js';
import { Badge } from '../components/Badge.jsx';
import { OpcoesPontos } from '../components/OpcoesPontos.jsx';

const ORIENTACOES = {
  Seguro: {
    titulo: 'Situação normal',
    frases: ['Nível da água dentro do normal.', 'Nenhuma ação especial é necessária.', 'Acompanhe atualizações da Defesa Civil.'],
  },
  'Atenção': {
    titulo: 'Fique atento',
    frases: ['Nível da água acima do normal.', 'Evite áreas próximas ao rio.', 'Acompanhe atualizações da Defesa Civil.'],
  },
  Alerta: {
    titulo: 'Prepare-se para sair',
    frases: ['O rio está subindo e pode transbordar.', 'Afaste-se das margens e de áreas alagáveis.', 'Separe documentos, remédios e água. Fique atento ao 199.'],
  },
  'Evacuação': {
    titulo: 'Saia da área de risco',
    frases: ['Risco de inundação agora.', 'Vá para um local alto e seguro, sem atravessar áreas alagadas.', 'Em caso de emergência, ligue 199 (Defesa Civil) ou 193 (Bombeiros).'],
  },
};

export function ComunidadePage({ pontos, comId, ponto, onSelecionarPonto, avisar }) {
  const [localizando, setLocalizando] = useState(false);

  const vizinhos = useMemo(
    () => (ponto ? pontos.filter((x) => x.estado === ponto.estado && x.id !== ponto.id) : []),
    [pontos, ponto],
  );

  function usarLocalizacao() {
    if (!navigator.geolocation) return avisar('Este navegador não permite obter a localização.', true);
    setLocalizando(true);
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocalizando(false);
      const { latitude, longitude } = pos.coords;
      const proximo = [...pontos]
        .map((p) => ({ p, km: distanciaKm(latitude, longitude, p.latitude, p.longitude) }))
        .sort((a, b) => a.km - b.km)[0];
      if (!proximo) return;
      onSelecionarPonto(proximo.p.id);
      avisar(`Ponto mais próximo: ${proximo.p.nome}, a ${Math.round(proximo.km)} km.`);
    }, () => {
      setLocalizando(false);
      avisar('Não foi possível obter sua localização. Escolha o rio ou a cidade na lista.', true);
    }, { timeout: 8000 });
  }

  return (
    <section id="comunidade" className="bloco bloco-comunidade" aria-labelledby="h-comunidade">
      <div className="contenedor">
        <div className="bloco-cab">
          <h2 id="h-comunidade">Área comunitária</h2>
          <div className="com-controles">
            <label className="seletor">
              <span>Rio ou cidade</span>
              <select
                id="sel-comunidade"
                value={comId != null ? String(comId) : ''}
                onChange={(e) => onSelecionarPonto(Number(e.target.value))}
              >
                <OpcoesPontos pontos={pontos} />
              </select>
            </label>
            <button
              type="button"
              className="btn btn-claro"
              id="btn-local"
              disabled={localizando}
              onClick={usarLocalizacao}
            >
              Usar minha localização
            </button>
          </div>
        </div>
        <div className="com-grade">
          <div
            id="com-situacao"
            className={`com-situacao${ponto ? ` ${cat(ponto.risco)}` : ''}`}
            aria-live="polite"
          >
            {ponto && (() => {
              const o = ORIENTACOES[ponto.risco];
              return (
                <>
                  <p className="com-local">{`${ponto.nome}, ${ponto.cidade}/${ponto.estado}`}</p>
                  <h3 className="com-titulo">{o.titulo}</h3>
                  <ul className="com-frases">
                    {o.frases.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                  <p className="com-rodape">
                    {`Nível atual: ${metros(ponto.nivel, ponto.limites)} · atualizado ${haQuanto(ponto.atualizado_em)}`}
                  </p>
                </>
              );
            })()}
          </div>
          <div className="com-lado">
            <div>
              <h3>Outros pontos no mesmo estado</h3>
              <ul id="com-outros" className="com-outros">
                {ponto && !vizinhos.length && (
                  <li className="vazio">Não há outros pontos neste estado.</li>
                )}
                {vizinhos.map((v) => (
                  <li key={v.id}>
                    <button type="button" className="item-mini" onClick={() => onSelecionarPonto(v.id)}>
                      <span>
                        {v.nome}
                        <small>{` ${v.cidade}`}</small>
                      </span>
                      <Badge risco={v.risco} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="com-ajuda">
              <h3>Em caso de emergência</h3>
              <p><strong>199</strong> Defesa Civil</p>
              <p><strong>193</strong> Corpo de Bombeiros</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
