// Chamadas à API. Erros viram exceções com a mensagem e a lista de campos do Zod.
export async function api(metodo, caminho, corpo) {
  const resposta = await fetch(`/api${caminho}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    credentials: 'same-origin',
  });

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const erro = new Error(dados.erro || 'Não foi possível concluir a operação.');
    erro.status = resposta.status;
    erro.detalhes = dados.detalhes || [];
    throw erro;
  }
  return dados;
}
