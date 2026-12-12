import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { api } from '../services/api.js';

export const LoginDialog = forwardRef(function LoginDialog({ onSucesso }, ref) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const dlgRef = useRef(null);
  const usuarioInputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    abrir() {
      const d = dlgRef.current;
      setErro('');
      if (typeof d?.showModal === 'function') d.showModal();
      else d?.setAttribute('open', '');
      usuarioInputRef.current?.focus();
    },
  }));

  async function enviarLogin(ev) {
    ev.preventDefault();
    setErro('');
    try {
      await api('POST', '/login', { usuario: usuario.trim(), senha });
      setUsuario('');
      setSenha('');
      dlgRef.current?.close();
      onSucesso();
    } catch (e) {
      setErro(e.detalhes?.length ? e.detalhes.map((d) => d.mensagem).join(' ') : e.message);
    }
  }

  return (
    <dialog ref={dlgRef} id="dlg-login" aria-labelledby="dlg-titulo">
      <form id="form-login" noValidate onSubmit={enviarLogin}>
        <h2 id="dlg-titulo">Entrar na administração</h2>
        <p className="dlg-ajuda" id="dlg-ajuda">Acesso para a equipe responsável pelos pontos.</p>
        <label>
          Usuário
          <input
            ref={usuarioInputRef}
            name="usuario"
            autoComplete="username"
            required
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
          />
        </label>
        <label>
          Senha
          <input
            name="senha"
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </label>
        <p className="form-erro" id="erro-login" role="alert" hidden={!erro}>{erro}</p>
        <div className="dlg-acoes">
          <button
            type="button"
            className="btn btn-claro"
            id="btn-cancelar-login"
            onClick={() => dlgRef.current?.close()}
          >
            Cancelar
          </button>
          <button type="submit" className="btn">Entrar</button>
        </div>
      </form>
    </dialog>
  );
});
