export function Header({ secaoAtual, logado, onAbrirLogin, onSair }) {
  return (
    <header className="topo">
      <div className="topo-in">
        <a className="marca" href="#inicio" aria-label="Atalaia, página inicial">
          <svg className="marca-simbolo" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="9" y="3" width="14" height="26" rx="2" className="ms-placa" />
            <path d="M9 9h5M9 14h8M9 19h5M9 24h8" className="ms-marcas" />
            <path d="M9 18.5c3.2-2.2 6.2 2.2 9.4 0s3.6.4 4.6-.3V27a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" className="ms-agua" />
          </svg>
          <span className="marca-texto">
            <strong>Atalaia</strong>
            <small>Vigia dos rios do Brasil</small>
          </span>
        </a>

        <nav className="nav" id="nav" aria-label="Seções">
          <a href="#mapa" data-secao="mapa" className={secaoAtual === 'mapa' ? 'atual' : undefined}>Mapa</a>
          <a href="#nivel" data-secao="nivel" className={secaoAtual === 'nivel' ? 'atual' : undefined}>Nível da água</a>
          <a href="#alertas" data-secao="alertas" className={secaoAtual === 'alertas' ? 'atual' : undefined}>Alertas</a>
          <a href="#comunidade" data-secao="comunidade" className={secaoAtual === 'comunidade' ? 'atual' : undefined}>Comunidade</a>
          <a href="#simulacao" data-secao="simulacao" className={secaoAtual === 'simulacao' ? 'atual' : undefined}>Simulação</a>
          <a
            href="#administracao"
            data-secao="administracao"
            id="nav-admin"
            hidden={!logado}
            className={secaoAtual === 'administracao' ? 'atual' : undefined}
          >
            Administração
          </a>
        </nav>

        <div className="sessao">
          <span className="sessao-nome" id="sessao-nome" hidden={!logado}>Administrador</span>
          <button type="button" className="btn btn-contorno" id="btn-entrar" hidden={logado} onClick={onAbrirLogin}>
            Entrar
          </button>
          <button type="button" className="btn btn-contorno" id="btn-sair" hidden={!logado} onClick={onSair}>
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
