// Gráfico de linha em SVG (sem biblioteca): histórico do nível com as faixas de risco ao fundo.
import { metros, hora, CLASSE, unidadeDe } from '../utils/util.js';

const L = 640;
const A = 280;
const M = { e: 46, d: 18, t: 16, b: 34 };

export function Grafico({ medicoes, limites }) {
  if (!medicoes.length) {
    return (
      <svg
        viewBox={`0 0 ${L} ${A}`}
        className="grafico-svg"
        role="img"
        aria-label="Gráfico com o nível da água nas últimas medições"
      />
    );
  }

  const u = unidadeDe(limites);
  const atencao = limites.nivel.atencao * u.f;
  const alerta = limites.nivel.alerta * u.f;
  const evacuacao = limites.nivel.evacuacao * u.f;
  const nv = (m) => m.nivel * u.f; // nível na unidade de exibição
  const maior = Math.max(...medicoes.map(nv), evacuacao);
  const maxY = u.f === 1 ? Math.ceil((maior + 0.3) * 2) / 2 : Math.ceil((maior + 1) / 2) * 2;
  const largura = L - M.e - M.d;
  const altura = A - M.t - M.b;
  const x = (i) => M.e + (medicoes.length === 1 ? largura / 2 : (largura * i) / (medicoes.length - 1));
  const y = (v) => M.t + altura - (altura * v) / maxY;

  const faixas = [
    [0, atencao, 'seguro', 'Seguro'],
    [atencao, alerta, 'atencao', 'Atenção'],
    [alerta, evacuacao, 'alerta', 'Alerta'],
    [evacuacao, maxY, 'evacuacao', 'Evacuação'],
  ];

  const passoY = u.f === 1 || maxY <= 12 ? 1 : 5;
  const ticksY = [];
  for (let v = 0; v <= maxY; v += passoY) ticksY.push(v);

  const marcasX = [...new Set([0, Math.floor((medicoes.length - 1) / 2), medicoes.length - 1])];
  const caminho = medicoes.map((m, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(nv(m)).toFixed(1)}`).join(' ');

  const ultima = medicoes[medicoes.length - 1];
  const dentro = x(medicoes.length - 1) > L - 90;

  return (
    <svg
      viewBox={`0 0 ${L} ${A}`}
      className="grafico-svg"
      role="img"
      aria-label="Gráfico com o nível da água nas últimas medições"
    >
      {/* Faixas de risco ao fundo */}
      {faixas.map(([de, ate, classe, nome]) => (
        <g key={classe}>
          <rect x={M.e} y={y(ate)} width={largura} height={y(de) - y(ate)} className={`faixa f-${classe}`} />
          <text x={L - M.d - 6} y={y(ate) + 15} className={`faixa-nome t-${classe}`} textAnchor="end">
            {nome}
          </text>
        </g>
      ))}

      {/* Grade e eixo Y */}
      {ticksY.map((v) => (
        <g key={v}>
          <line x1={M.e} x2={L - M.d} y1={y(v)} y2={y(v)} className="grade" />
          <text x={M.e - 8} y={y(v) + 4} className="eixo" textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      <text x={M.e - 8} y={M.t - 4} className="eixo" textAnchor="end">
        {u.nome}
      </text>

      {/* Eixo X: primeira, do meio e última hora */}
      {marcasX.map((i) => {
        const ancora = i === 0 && marcasX.length > 1 ? 'start' : i === medicoes.length - 1 && marcasX.length > 1 ? 'end' : 'middle';
        return (
          <text key={i} x={x(i)} y={A - 10} className="eixo" textAnchor={ancora}>
            {hora(medicoes[i].criado_em)}
          </text>
        );
      })}

      {/* Linha e pontos */}
      <path d={caminho} className="linha" />

      {medicoes.map((m, i) => {
        const ultimo = i === medicoes.length - 1;
        return (
          <circle
            key={m.id ?? i}
            cx={x(i)}
            cy={y(nv(m))}
            r={ultimo ? 6 : 3.5}
            className={`ponto${ultimo ? ` ponto-atual p-${CLASSE[m.risco]}` : ''}${m.simulada ? ' ponto-simulado' : ''}`}
          >
            <title>{`${hora(m.criado_em)} · ${metros(m.nivel, limites)} · ${m.risco}${m.simulada ? ' (simulação)' : ''}`}</title>
          </circle>
        );
      })}

      <text
        x={x(medicoes.length - 1) + (dentro ? -10 : 10)}
        y={y(nv(ultima)) - 10}
        className="rotulo-ponto"
        textAnchor={dentro ? 'end' : 'start'}
      >
        {metros(ultima.nivel, limites)}
      </text>
    </svg>
  );
}
