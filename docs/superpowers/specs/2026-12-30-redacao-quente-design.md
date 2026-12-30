# Redação Quente (30/12/2026)

> **Decisão final (30/12, 8h15):** o Felipe pediu de volta a publicação sozinha. Modos: desligada, rascunhos e sozinha (padrão), com freio próprio.
>
> **Antes disso (Felipe):** nada é publicado sozinho. Modos: desligada e rascunhos; portal, X e e-mail dependem da aprovação dele. TNT Sports entrou na lista, e quando o Radar traz só um portal o sistema procura a confirmação nos outros.

**Por quê:** o Felipe quer que a Redação publique sozinha a notícia muito quente confirmada por grandes portais.

**Regras aprovadas:** interesse 4+; 2 grandes portais diferentes (ge, ESPN, UOL, Lance!, Gazeta Esportiva, CNN, Band, Placar, Folha, Estadão; ge e G1 contam como um); fato consumado; assunto não coberto em 48 h; nunca boato, base ou assunto delicado; até 2 por dia, das 6h às 23h; 1.500 palavras ou mais, texto lúcido e criativo; segunda leitura da IA; na dúvida, rascunho; "Tirar do ar"; X e newsletter esperam 30 min; respeita a pausa da rede.

**Caminho:** `quente-regras.ts` (puro) → lê as matérias completas → IA confere → IA escreve → travas do texto → IA revisa → ensaio, rascunho ou publicação (`redacao-quente.ts`).

**Modos:** desligada, ensaio (padrão) e ligada, no painel do Radar. Sem Redis, fica desligada.

**Limites conhecidos:** a manchete do Google Notícias não traz o endereço da matéria; ele é procurado no Bing Notícias, que não achou ge e Band no teste. Post no X e e-mail já enviados não voltam.

**Nota mínima 60:** com 2 portais, uma notícia de mercado com interesse 4 fica entre 63 e 65. Quem segura é a exigência dos portais e do fato consumado.
