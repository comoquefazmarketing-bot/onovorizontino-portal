# Cérebro dos agentes do escritório

**Por quê:** só 8 dos 37 agentes conversavam de verdade; nenhum lembrava, media resultado ou tomava iniciativa. O Felipe quer todos trabalhando, com inteligência própria, senso crítico, iniciativa e evolução.

**Etapa 1 (esta):** a base, com a Redação (9) e o Tigre FC (6). Depois: Conteúdo, Apuração e Diretoria; por fim, os 8 especialistas.

## Caminhos avaliados
- **Base única no site (escolhido):** ficha + leitura do banco por agente, mesma memória, conversa e avaliação para todos. Agente novo = uma ficha e uma leitura.
- Um fluxo no n8n por agente: 37 rotinas, mais IA e mais banco, difícil de manter.
- Só melhorar os textos das personas: rápido, mas ninguém passaria a lembrar nem a medir.

## O que cada agente ganha
1. **Ficha** (`src/data/agentes-fichas.ts`): missão, método, do que desconfia, o que cria, como é medido.
2. **Dados próprios** (`src/lib/agents/leituras.ts`): consulta ao banco da área dele. Sem nome, e-mail ou texto de torcedor.
3. **Memória pessoal:** correções, preferências, decisões e aprendizados. O Felipe vê e pode mandar esquecer.
4. **Conversa** guardada no banco.
5. **Iniciativas:** ideia, problema ou pergunta, sempre com o dado que a sustenta. Aprovar vira tarefa no quadro de direções; recusar ou responder vira memória.
6. **Meta:** fixa quando o certo é óbvio (0 alerta velho); senão, a média dele nas últimas 7 medições (a partir de 3). O Felipe pode trocar.
7. **Nível:** Treino, Titular, Elite, Hard. Em 7 dias com pelo menos 5 medições: 80% das metas sobe, 30% ou menos desce, no máximo uma mudança por semana.

## Limites
- Nível dá mais memória e mais espaço para propor, **nunca** mais autonomia. Publicar, enviar, gastar e apagar seguem as regras da rede.
- Sem dado, aparece "sem medição". Nota nunca é inventada; o número vem do banco, nunca da IA.
- Avaliação às 5h, em lotes de 5 agentes (4 chamadas de IA por noite). Às 8h, repete só quem ficou sem análise.
- Nada aparece no `/escritorio` público.

## Etapa 2 (30/12): Conteúdo, Apuração e Diretoria
- 29 agentes, 8 lotes por noite, dois por vez.
- Quem trabalha pelas rotinas do Claude também lê a própria última ronda e entrega. De Nina e Pedro vão só título genérico e hora: o resumo pode citar agenda e e-mails.
- Comentário do Instagram entra só como contagem. Nati e Zeca analisam mesmo com o envio desligado.

## Etapa 3 (30/12): os 8 especialistas
- Marketing, Game Studio e Financeiro: 37 agentes no total, 11 lotes por noite. O chat de cada setor continua o mesmo e passa a levar memória, iniciativas e o fim da conversa anterior.
- Financeiro isolado: IA só no Gemini, sem reserva; análise e títulos não chegam aos outros agentes; tarefa aprovada vai ao quadro sem valores em dinheiro.
