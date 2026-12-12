export function Toast({ visivel, texto, erro }) {
  return (
    <div
      className={erro ? 'toast toast-erro' : 'toast'}
      id="toast"
      role="status"
      aria-live="polite"
      hidden={!visivel}
    >
      {texto}
    </div>
  );
}
