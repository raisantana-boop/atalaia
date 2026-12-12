import { useEffect, useRef, useState } from 'react';
import { UF_NOMES, metros } from '../utils/util.js';
import { api } from '../services/api.js';
import { Badge } from '../components/Badge.jsx';
import { OpcoesPontos } from '../components/OpcoesPontos.jsx';

const PONTO_INICIAL = {
  nome: '',
  cidade: '',
  estado: '',
  latitude: '',
  longitude: '',
  nivel: '1.00',
  qualidade: 'Não avaliada',
};

const MEDICAO_INICIAL = {
  pontoId: '',
  nivel: '',
  variacao: '0',
  qualidade: 'Não avaliada',
};

function erroParaEstado(e) {
  const detalhes = e.detalhes || [];
  const campos = new Set(detalhes.map((d) => d.campo));
  const texto = e.status === 400 && detalhes.length
    ? `Corrija os campos: ${detalhes.map((d) => `${d.campo} (${d.mensagem})`).join('; ')}`
    : e.message;
  return { texto, campos, primeiroCampo: detalhes[0]?.campo };
}

export function AdminPage({
  pontos,
  pontoId,
  logado,
  coordSelecionada,
  onIniciarEscolhaCoord,
  onRecarregar,
  avisar,
}) {
  const [pontoForm, setPontoForm] = useState(PONTO_INICIAL);
  const [erroPonto, setErroPonto] = useState({ texto: '', campos: new Set() });
  const [medicaoForm, setMedicaoForm] = useState(MEDICAO_INICIAL);
  const [erroMedicao, setErroMedicao] = useState({ texto: '', campos: new Set() });

  const formPontoRef = useRef(null);
  const formMedicaoRef = useRef(null);

  useEffect(() => {
    if (!coordSelecionada) return;
    setPontoForm((prev) => ({
      ...prev,
      latitude: coordSelecionada.lat.toFixed(4),
      longitude: coordSelecionada.lng.toFixed(4),
    }));
  }, [coordSelecionada]);

  useEffect(() => {
    setMedicaoForm((prev) => {
      if (pontos.some((p) => p.id === Number(prev.pontoId))) return prev;
      const fallback = pontoId ?? pontos[0]?.id ?? null;
      return { ...prev, pontoId: fallback != null ? String(fallback) : '' };
    });
  }, [pontos, pontoId]);

  async function enviarPonto(ev) {
    ev.preventDefault();
    setErroPonto({ texto: '', campos: new Set() });
    const corpo = {};
    for (const [nome, valor] of Object.entries(pontoForm)) {
      const t = String(valor).trim();
      if (t === '') continue;
      corpo[nome] = ['latitude', 'longitude', 'nivel'].includes(nome) ? t.replace(',', '.') : t;
    }
    try {
      await api('POST', '/pontos', corpo);
      setPontoForm(PONTO_INICIAL);
      avisar('Ponto cadastrado.');
      await onRecarregar({ silencioso: true });
    } catch (e) {
      const info = erroParaEstado(e);
      setErroPonto({ texto: info.texto, campos: info.campos });
      if (info.primeiroCampo) formPontoRef.current?.elements[info.primeiroCampo]?.focus();
    }
  }

  async function enviarMedicao(ev) {
    ev.preventDefault();
    setErroMedicao({ texto: '', campos: new Set() });
    const corpo = {};
    for (const [nome, valor] of Object.entries(medicaoForm)) {
      const t = String(valor).trim();
      if (t === '') continue;
      corpo[nome] = ['nivel', 'variacao'].includes(nome) ? t.replace(',', '.') : t;
    }
    try {
      const r = await api('POST', '/medicoes', { ...corpo, pontoId: Number(corpo.pontoId) });
      avisar(`Medição registrada. Situação: ${r.risco || 'atualizada'}.`);
      setMedicaoForm((prev) => ({ ...prev, nivel: '' }));
      await onRecarregar({ silencioso: true });
    } catch (e) {
      const info = erroParaEstado(e);
      setErroMedicao({ texto: info.texto, campos: info.campos });
      if (info.primeiroCampo) formMedicaoRef.current?.elements[info.primeiroCampo]?.focus();
    }
  }

  async function excluirPonto(p) {
    if (!window.confirm(`Excluir "${p.nome}" e todo o seu histórico de medições e alertas?`)) return;
    try {
      await api('DELETE', `/pontos/${p.id}`);
      avisar(`${p.nome} excluído.`);
      await onRecarregar({ silencioso: true });
    } catch (e) {
      avisar(e.message, true);
    }
  }

  async function restaurarDemonstracao() {
    if (!window.confirm('Restaurar os dados de demonstração? Pontos, medições e alertas atuais serão apagados.')) return;
    try {
      await api('POST', '/restaurar');
      avisar('Dados de demonstração restaurados.');
      await onRecarregar({ silencioso: true });
    } catch (e) {
      avisar(e.message, true);
    }
  }

  return (
    <section id="administracao" className="bloco bloco-claro" aria-labelledby="h-admin" hidden={!logado}>
      <div className="contenedor">
        <div className="bloco-cab">
          <h2 id="h-admin">Administração</h2>
          <button type="button" className="btn btn-claro" id="btn-restaurar" onClick={restaurarDemonstracao}>
            Restaurar dados de demonstração
          </button>
        </div>

        <div className="admin-grade">
          <form ref={formPontoRef} id="form-ponto" className="form" noValidate onSubmit={enviarPonto}>
            <h3>Novo ponto de monitoramento</h3>
            <label>
              Nome do rio ou ponto
              <input
                name="nome"
                required
                placeholder="Rio Vermelho"
                value={pontoForm.nome}
                aria-invalid={erroPonto.campos.has('nome') ? 'true' : undefined}
                onChange={(e) => setPontoForm((prev) => ({ ...prev, nome: e.target.value }))}
              />
            </label>
            <div className="form-linha">
              <label>
                Cidade
                <input
                  name="cidade"
                  required
                  placeholder="Salvador"
                  value={pontoForm.cidade}
                  aria-invalid={erroPonto.campos.has('cidade') ? 'true' : undefined}
                  onChange={(e) => setPontoForm((prev) => ({ ...prev, cidade: e.target.value }))}
                />
              </label>
              <label>
                Estado
                <select
                  name="estado"
                  id="sel-uf"
                  required
                  value={pontoForm.estado}
                  aria-invalid={erroPonto.campos.has('estado') ? 'true' : undefined}
                  onChange={(e) => setPontoForm((prev) => ({ ...prev, estado: e.target.value }))}
                >
                  <option value="">Escolha</option>
                  {Object.keys(UF_NOMES).map((sigla) => (
                    <option key={sigla} value={sigla}>{`${sigla} · ${UF_NOMES[sigla]}`}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-linha">
              <label>
                Latitude
                <input
                  name="latitude"
                  required
                  inputMode="decimal"
                  placeholder="-12.9718"
                  value={pontoForm.latitude}
                  aria-invalid={erroPonto.campos.has('latitude') ? 'true' : undefined}
                  onChange={(e) => setPontoForm((prev) => ({ ...prev, latitude: e.target.value }))}
                />
              </label>
              <label>
                Longitude
                <input
                  name="longitude"
                  required
                  inputMode="decimal"
                  placeholder="-38.5011"
                  value={pontoForm.longitude}
                  aria-invalid={erroPonto.campos.has('longitude') ? 'true' : undefined}
                  onChange={(e) => setPontoForm((prev) => ({ ...prev, longitude: e.target.value }))}
                />
              </label>
            </div>
            <button type="button" className="link" id="btn-marcar" onClick={onIniciarEscolhaCoord}>
              Marcar o local no mapa
            </button>
            <div className="form-linha">
              <label>
                Nível inicial (m)
                <input
                  name="nivel"
                  inputMode="decimal"
                  value={pontoForm.nivel}
                  aria-invalid={erroPonto.campos.has('nivel') ? 'true' : undefined}
                  onChange={(e) => setPontoForm((prev) => ({ ...prev, nivel: e.target.value }))}
                />
              </label>
              <label>
                Qualidade da água
                <select
                  name="qualidade"
                  value={pontoForm.qualidade}
                  aria-invalid={erroPonto.campos.has('qualidade') ? 'true' : undefined}
                  onChange={(e) => setPontoForm((prev) => ({ ...prev, qualidade: e.target.value }))}
                >
                  <option>Não avaliada</option>
                  <option>Boa</option>
                  <option>Regular</option>
                  <option>Ruim</option>
                </select>
              </label>
            </div>
            <p className="form-erro" id="erro-ponto" role="alert" hidden={!erroPonto.texto}>
              {erroPonto.texto ? <span>{erroPonto.texto}</span> : null}
            </p>
            <button className="btn" type="submit">Cadastrar ponto</button>
          </form>

          <form ref={formMedicaoRef} id="form-medicao" className="form" noValidate onSubmit={enviarMedicao}>
            <h3>Registrar medição</h3>
            <label>
              Ponto
              <select
                name="pontoId"
                id="sel-medicao"
                value={medicaoForm.pontoId}
                aria-invalid={erroMedicao.campos.has('pontoId') ? 'true' : undefined}
                onChange={(e) => setMedicaoForm((prev) => ({ ...prev, pontoId: e.target.value }))}
              >
                <OpcoesPontos pontos={pontos} />
              </select>
            </label>
            <div className="form-linha">
              <label>
                Nível (m)
                <input
                  name="nivel"
                  required
                  inputMode="decimal"
                  placeholder="2.40"
                  value={medicaoForm.nivel}
                  aria-invalid={erroMedicao.campos.has('nivel') ? 'true' : undefined}
                  onChange={(e) => setMedicaoForm((prev) => ({ ...prev, nivel: e.target.value }))}
                />
              </label>
              <label>
                Variação (m)
                <input
                  name="variacao"
                  inputMode="decimal"
                  placeholder="0.15"
                  value={medicaoForm.variacao}
                  aria-invalid={erroMedicao.campos.has('variacao') ? 'true' : undefined}
                  onChange={(e) => setMedicaoForm((prev) => ({ ...prev, variacao: e.target.value }))}
                />
              </label>
            </div>
            <label>
              Qualidade da água
              <select
                name="qualidade"
                value={medicaoForm.qualidade}
                aria-invalid={erroMedicao.campos.has('qualidade') ? 'true' : undefined}
                onChange={(e) => setMedicaoForm((prev) => ({ ...prev, qualidade: e.target.value }))}
              >
                <option>Não avaliada</option>
                <option>Boa</option>
                <option>Regular</option>
                <option>Ruim</option>
              </select>
            </label>
            <p className="form-erro" id="erro-medicao" role="alert" hidden={!erroMedicao.texto}>
              {erroMedicao.texto ? <span>{erroMedicao.texto}</span> : null}
            </p>
            <button className="btn" type="submit">Registrar medição</button>
          </form>
        </div>

        <h3 className="admin-sub">Pontos cadastrados</h3>
        <div className="tabela-rolagem">
          <table id="tab-pontos">
            <thead>
              <tr>
                <th scope="col">Ponto</th>
                <th scope="col">Local</th>
                <th scope="col">Nível</th>
                <th scope="col">Situação</th>
                <th scope="col" />
              </tr>
            </thead>
            <tbody>
              {pontos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{`${p.cidade}/${p.estado}`}</td>
                  <td>{metros(p.nivel, p.limites)}</td>
                  <td><Badge risco={p.risco} /></td>
                  <td>
                    <button type="button" className="link link-perigo" onClick={() => excluirPonto(p)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
