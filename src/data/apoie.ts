// Planos de apoio e chave Pix do Portal (usados na página /apoie e no chamado do fim das matérias).
// Chave aleatória (EVP) do Mercado Pago do Portal, publicada com autorização do Felipe em 14/12/2026.
export const CHAVE_PIX = '938b370e-cbeb-478c-b659-cfc849c6f545';

export const PLANOS_APOIO = [
  { id: 'apoiador', nome: 'Apoiador', preco: 'R$ 5', destaque: false },
  { id: 'resenha', nome: 'Sócio da Resenha', preco: 'R$ 10', destaque: true },
  { id: 'camisa12', nome: 'Camisa 12', preco: 'R$ 20', destaque: false },
] as const;
