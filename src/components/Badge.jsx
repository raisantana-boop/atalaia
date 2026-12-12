import { CLASSE, ICONE } from '../utils/util.js';

export function Badge({ risco, extra = '' }) {
  return (
    <span className={`badge r-${CLASSE[risco]} ${extra}`.trim()}>
      <span className="badge-icone" aria-hidden="true">{ICONE[risco]}</span>
      {risco}
    </span>
  );
}
