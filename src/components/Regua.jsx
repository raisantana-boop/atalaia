// Régua linimétrica: a régua graduada que se instala nos rios para medir o nível da água.
// As faixas coloridas ao lado mostram onde começam Atenção, Alerta e Evacuação.
import { useEffect, useId, useRef, useState } from 'react';
import { metros, unidadeDe } from '../utils/util.js';

const LARGURA = 260;
const ALTURA = 440;
const TOPO = 20;
const BASE = 420;
const X_FAIXA = 48;     // faixa colorida das categorias
const X_PLACA = 58;     // placa da régua
const X_AGUA = 94;      // onde a água começa
const X_FIM = 252;

// Retorna a escala máxima na unidade de exibição do ponto (metros ou centímetros)
export function escalaPara(nivel, limites) {
  const { f } = unidadeDe(limites);
  const maior = Math.max(nivel, limites.nivel.evacuacao) * f;
  if (f === 1) return Math.max(4.5, Math.ceil((maior + 0.5) * 2) / 2);
  return Math.max(10, Math.ceil((maior + 3) / 5) * 5);
}

export function Regua({ pontoId, nivel, limites, escalaMax }) {
  const idBase = useId().replace(/:/g, '');
  const idRecorte = `regua-recorte-${idBase}`;

  const [nivelExibido, setNivelExibido] = useState(0);
  const [semTransicao, setSemTransicao] = useState(true);
  const chaveAnteriorRef = useRef('');

  useEffect(() => {
    const chaveAtual = `${pontoId}:${escalaMax}`;
    let raf1 = 0;
    let raf2 = 0;

    if (chaveAnteriorRef.current !== chaveAtual) {
      chaveAnteriorRef.current = chaveAtual;
      setSemTransicao(true);
      setNivelExibido(0);
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setSemTransicao(false);
          setNivelExibido(nivel);
        });
      });
    } else {
      setSemTransicao(false);
      setNivelExibido(nivel);
    }

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [pontoId, escalaMax, nivel]);

  const u = unidadeDe(limites);
  const k = (BASE - TOPO) / escalaMax;
  const y = (v) => BASE - v * k;

  // Tudo é desenhado na unidade de exibição (m ou cm); os valores recebidos continuam em metros
  const atencao = limites.nivel.atencao * u.f;
  const alerta = limites.nivel.alerta * u.f;
  const evacuacao = limites.nivel.evacuacao * u.f;
  const m = (v) => metros(v / u.f, limites);

  const emM = u.f === 1;
  const passos = emM ? escalaMax * 10 : escalaMax;
  const numeroCada = emM ? 5 : escalaMax <= 15 ? 1 : 5;
  const marcas = [];
  for (let marca = 0; marca <= passos + 0.001; marca += 1) {
    const v = emM ? marca / 10 : marca;
    const inteiro = marca % (emM ? 10 : 5) === 0;
    const meio = marca % numeroCada === 0;
    const comprimento = inteiro ? 22 : meio ? 14 : 7;
    marcas.push({ marca, v, inteiro, meio, comprimento });
  }

  const alvo = Math.min(Math.max(nivelExibido * u.f, 0), escalaMax);
  const aguaY = y(alvo) - TOPO;
  const marcadorY = y(alvo);

  return (
    <svg
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      className={`regua${semTransicao ? ' sem-transicao' : ''}`}
      role="img"
      aria-label={`Régua de nível da água marcando ${metros(nivelExibido, limites)}`}
    >
      <defs>
        <clipPath id={idRecorte}>
          <rect x={X_AGUA} y={TOPO} width={X_FIM - X_AGUA} height={BASE - TOPO} />
        </clipPath>
        <linearGradient id={`${idRecorte}-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="regua-grad-a" />
          <stop offset="1" className="regua-grad-b" />
        </linearGradient>
      </defs>

      {/* Fundo da calha */}
      <rect x={X_AGUA} y={TOPO} width={X_FIM - X_AGUA} height={BASE - TOPO} className="regua-ar" />

      {/* Água: um retângulo da altura toda, deslocado para baixo conforme o nível */}
      <g clipPath={`url(#${idRecorte})`}>
        <g className="regua-agua" style={{ transform: `translateY(${aguaY}px)` }}>
          <rect
            x={X_AGUA}
            y={TOPO}
            width={X_FIM - X_AGUA}
            height={BASE - TOPO + 30}
            fill={`url(#${idRecorte}-grad)`}
          />
          <path
            className="regua-onda"
            d={`M${X_AGUA} ${TOPO} q 10 -5 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 V ${TOPO + 6} H ${X_AGUA} Z`}
          />
        </g>
      </g>

      {/* Linhas dos limites */}
      {[
        [atencao, 'atencao', 'Atenção'],
        [alerta, 'alerta', 'Alerta'],
        [evacuacao, 'evacuacao', 'Evacuação'],
      ].map(([valor, classe, rotulo]) => (
        <g key={classe}>
          <line x1={X_AGUA} x2={X_FIM} y1={y(valor)} y2={y(valor)} className={`regua-limite z-${classe}`} />
          <text x={X_FIM - 2} y={y(valor) - 5} className={`regua-rotulo-limite t-${classe}`} textAnchor="end">
            {`${rotulo} ${m(valor)}`}
          </text>
        </g>
      ))}

      {/* Faixa de categorias */}
      {[
        [0, atencao, 'seguro'],
        [atencao, alerta, 'atencao'],
        [alerta, evacuacao, 'alerta'],
        [evacuacao, escalaMax, 'evacuacao'],
      ].map(([de, ate, classe]) => (
        <rect
          key={classe}
          x={X_FAIXA}
          y={y(ate)}
          width={X_PLACA - X_FAIXA}
          height={y(de) - y(ate)}
          className={`z-${classe}`}
        />
      ))}

      {/* Placa graduada */}
      <rect x={X_PLACA} y={TOPO} width={X_AGUA - X_PLACA} height={BASE - TOPO} className="regua-placa" />
      {marcas.map(({ marca, v, inteiro, meio, comprimento }) => (
        <g key={marca}>
          <line
            x1={X_AGUA}
            x2={X_AGUA - comprimento}
            y1={y(v)}
            y2={y(v)}
            className={inteiro ? 'regua-marca regua-marca-forte' : 'regua-marca'}
          />
          {meio ? (
            <text x={X_FAIXA - 5} y={y(v) + 4} className="regua-numero" textAnchor="end">
              {(emM ? v.toFixed(1) : String(v)).replace('.', ',')}
            </text>
          ) : null}
        </g>
      ))}
      <text x={X_PLACA + 2} y={12} className="regua-unidade">
        {u.extenso}
      </text>

      {/* Marcador do nível atual */}
      <g className="regua-marcador" style={{ transform: `translateY(${marcadorY}px)` }}>
        <polygon points={`${X_AGUA},0 ${X_AGUA + 11},-7 ${X_AGUA + 11},7`} className="regua-seta" />
        <rect x={X_AGUA + 11} y={-12} width={70} height={24} rx={6} className="regua-bolha" />
        <text x={138} y={5} className="regua-valor" textAnchor="middle">
          {metros(nivelExibido, limites)}
        </text>
      </g>
    </svg>
  );
}
