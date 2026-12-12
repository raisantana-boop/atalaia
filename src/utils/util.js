// Funções pequenas usadas por todo o frontend.

export const CATEGORIAS = ['Seguro', 'Atenção', 'Alerta', 'Evacuação'];
export const CLASSE = { Seguro: 'seguro', 'Atenção': 'atencao', Alerta: 'alerta', 'Evacuação': 'evacuacao' };
export const ICONE = { Seguro: '✓', 'Atenção': '!', Alerta: '▲', 'Evacuação': '✖' };
export const ORDEM = { Seguro: 0, 'Atenção': 1, Alerta: 2, 'Evacuação': 3 };

export const UF_NOMES = {
  AC: 'Acre', AL: 'Alagoas', AM: 'Amazonas', AP: 'Amapá', BA: 'Bahia', CE: 'Ceará',
  DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MG: 'Minas Gerais',
  MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', PA: 'Pará', PB: 'Paraíba', PE: 'Pernambuco',
  PI: 'Piauí', PR: 'Paraná', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RO: 'Rondônia',
  RR: 'Roraima', RS: 'Rio Grande do Sul', SC: 'Santa Catarina', SE: 'Sergipe', SP: 'São Paulo', TO: 'Tocantins',
};

export const cat = (r) => `r-${CLASSE[r]}`;
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// ---------- Números e datas ----------
const fmt2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// "limites" é o perfil do ponto (p.limites): estações em escala de maquete (ESP32) usam "cm".
// Os valores continuam em metros; só a exibição muda (0,045 m -> "4,5 cm").
const emCm = (limites) => limites?.unidade === 'cm';
export const unidadeDe = (limites) => (emCm(limites) ? { f: 100, nome: 'cm', extenso: 'centímetros' } : { f: 1, nome: 'm', extenso: 'metros' });

export const metros = (n, limites) => {
  if (typeof n !== 'number') return '—';
  return emCm(limites) ? `${fmt1.format(n * 100)} cm` : `${fmt2.format(n)} m`;
};
export const decimal1 = (n) => fmt1.format(n);

export function variacao(n, limites) {
  if (typeof n !== 'number') return '—';
  const cm = emCm(limites);
  if (Math.abs(n) < (cm ? 0.00005 : 0.005)) return cm ? '0,0 cm' : '0,00 m';
  const texto = cm ? `${fmt1.format(Math.abs(n) * 100)} cm` : `${fmt2.format(Math.abs(n))} m`;
  return `${n > 0 ? '+' : '−'}${texto}`;
}

export function tendencia(v, limites) {
  const corte = emCm(limites) ? 0.0005 : 0.05; // 0,5 mm ou 5 cm por medição
  if (v >= corte) return { texto: 'Em elevação', seta: '↑', classe: 'sobe' };
  if (v <= -corte) return { texto: 'Em queda', seta: '↓', classe: 'desce' };
  return { texto: 'Estável', seta: '→', classe: 'estavel' };
}

// O SQLite guarda "2026-11-12 04:10:00" em UTC, sem indicar o fuso
export function paraData(texto) {
  return new Date(String(texto).replace(' ', 'T') + 'Z');
}

export function hora(texto) {
  return paraData(texto).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function haQuanto(texto) {
  const minutos = Math.round((Date.now() - paraData(texto).getTime()) / 60000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  return `há ${Math.round(horas / 24)} d`;
}

// Pior categoria de uma lista de riscos
export function pior(riscos) {
  return riscos.reduce((a, b) => (ORDEM[b] > ORDEM[a] ? b : a), 'Seguro');
}

export function distanciaKm(lat1, lon1, lat2, lon2) {
  const rad = (g) => (g * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const semAcento = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
