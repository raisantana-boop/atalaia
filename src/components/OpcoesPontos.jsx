import { UF_NOMES } from '../utils/util.js';

export function OpcoesPontos({ pontos }) {
  const grupos = {};
  for (const p of pontos) (grupos[p.estado] ??= []).push(p);
  const ufsOrdenadas = Object.keys(grupos).sort((a, b) => UF_NOMES[a].localeCompare(UF_NOMES[b]));

  return ufsOrdenadas.map((uf) => (
    <optgroup key={uf} label={UF_NOMES[uf]}>
      {grupos[uf].map((p) => (
        <option key={p.id} value={String(p.id)}>
          {`${p.nome} (${p.cidade})`}
        </option>
      ))}
    </optgroup>
  ));
}
