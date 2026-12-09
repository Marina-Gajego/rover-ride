# Relatório de execução com IA

Cenários de `docs/kiosk/` executados no navegador com o Playwright MCP, seguindo a skill `qa-test-executor` (`.agents/skills/qa-test-executor/`) e o prompt `.agents/prompts/test-executor.md`.

- **Ambiente:** http://localhost:3000 (app do pacote do aluno, `yarn start`, banco no Supabase do projeto)
- **Navegador:** Google Chrome, modo gráfico, via Playwright MCP
- **Data:** 02/12/2026

## Resumo

| # | Cenário | Status |
|---|---|---|
| 1 | Confirmar a reserva com dados válidos | Passou |
| 2 | Exigir 18 anos completos na data da reserva, linha "completo 18 anos amanhã" | Passou |
| 3 | Rover com reserva confirmada aparece como indisponível | Passou |
| 4 | Recusar passaporte que já tem reserva confirmada mantendo os dados | Passou |
| 5 | Recusar e-mail com formato inválido | Passou |
| 6 | Validar o tamanho do nome completo, linha "2 caracteres" | Passou |
| 7 | Exigir o preenchimento do campo de busca | Passou |
| 8 | Ver o recibo da reserva encontrada | Passou |
| 9 | Ignorar maiúsculas, minúsculas e espaços nas pontas, linhas 1 e 4 | Passou |
| 10 | Não encontrar reserva sem correspondência exata, linha 1 | Passou |

Os cenários 3, 4, 8, 9 e 10 usam como pré-condição a reserva LR-8E249T criada pela interface no cenário 1. Nenhuma pré-condição foi preparada pelo banco.

---

# Relatório de execução

- **Cenário:** Confirmar a reserva com dados válidos (`docs/kiosk/03-dados-e-confirmacao.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:00, horário local
- **Duração:** cerca de 1 minuto

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Rover disponível escolhido com 2 diárias | Rover disponível e 2 diárias | Pela interface: "Quero alugar um Rover" → Tycho XR (USD 50.00 por diária, disponível) → 2 diárias (total USD 100.00) → Continuar | ok |
| Contexto | Cheguei ao preenchimento dos dados | Etapa de dados | Tela "Seus dados", passo 3 de 4, resumo "Tycho XR · 2 diárias × USD 50.00 · Total USD 100.00" | ok |
| Quando | Confirmo com nome, e-mail, passaporte e data de nascimento válidos | Ação executada | Nome "Ana Teste Executor", e-mail "ana.executor@example.com", passaporte "qaexec001", nascimento 15/04/1990 → "Confirmar reserva" | ok |
| Então | Minha reserva é confirmada | Reserva confirmada | Título "Reserva confirmada!" e código da reserva "LR-8E249T" | atendido |
| E | O recibo é apresentado no Kiosk | Recibo na tela | Recibo com data, código, rover (Tycho XR, RVR-001), "2 diárias × USD 50.00", total USD 100.00, "Pagamento na retirada", Piloto "Ana Teste Executor", passaporte "QAEXEC001" e "Apresente este código na retirada."; passo 4 de 4 · Recibo | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/confirmar-reserva-com-dados-validos/01-catalogo.png`
- `output/confirmar-reserva-com-dados-validos/02-diarias-2-escolhidas.png`
- `output/confirmar-reserva-com-dados-validos/03-dados-preenchidos.png`
- `output/confirmar-reserva-com-dados-validos/04-reserva-confirmada-recibo.png`

## Observações e limitações

- O Contexto cita um rover com diária de USD 149,99. Esse valor é ilustrativo (ver `docs/kiosk/README.md`) e nenhum rover do catálogo tem esse preço. Usei o Tycho XR (USD 50.00), primeiro rover disponível do catálogo. Os resultados validados neste cenário não dependem do preço.
- O cenário pede "dados válidos" sem definir valores. Usei dados de teste dentro das regras da seção 4.2 (nome com 18 caracteres, e-mail com formato comum, passaporte com 9 caracteres, 36 anos).
- O passaporte digitado em minúsculas apareceu em maiúsculas já no campo ("QAEXEC001").
- Textos observados que a especificação deixava em aberto: valores no formato "USD 50.00" (L4), código da reserva "LR-8E249T" (L17), orientação "Apresente este código na retirada." (L19) e contagem "Voltando ao início em 60 s" no recibo.
- O recibo mostrou "02/12/2026 14:01" para uma reserva feita às 11:01 no horário local do computador, uma diferença de 3 horas (horário UTC). Registrado para a lacuna L17 (formato e fuso da data e hora do recibo).
- **Achado para o Produto:** o recibo mostra o horário em UTC, e não no horário local do Kiosk. O cenário não verifica a hora, por isso continua "Passou", mas um cliente que reserva às 11:01 veria 14:01 no recibo. Fica como pendência na L17.
- Após a reserva, o Tycho XR apareceu no catálogo sem preço, na mesma posição da lista.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, a listagem de abas do Playwright MCP retornou "No open tabs"

---

# Relatório de execução

- **Cenário:** Exigir 18 anos completos na data da reserva, linha de Exemplos "completo 18 anos amanhã" (`docs/kiosk/03-dados-e-confirmacao.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:01, horário local
- **Duração:** cerca de 30 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Rover disponível escolhido com 2 diárias | Rover disponível e 2 diárias | Pela interface: catálogo → Vega S (USD 52.00 por diária, disponível) → 2 diárias (total USD 104.00) → Continuar | ok |
| Contexto | Cheguei ao preenchimento dos dados | Etapa de dados | Tela "Seus dados", passo 3 de 4 | ok |
| Quando | Confirmo com nascimento em que completo 18 anos amanhã e dados válidos nos demais campos | Ação executada | Hoje é 02/12/2026; nascimento 03/12/2008. Nome "Bruno Teste Executor", e-mail "bruno.executor@example.com", passaporte "qaexec002" → "Confirmar reserva" | ok |
| Então | Recusa, com mensagem de idade mínima | Reserva não confirmada e mensagem de idade mínima | Permaneceu em "Seus dados" (passo 3 de 4), sem recibo. Campo de data de nascimento marcado como inválido com o alerta "O piloto precisa ter 18 anos ou mais." Os demais dados continuaram preenchidos | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/exigir-18-anos-completos-linha-2-completa-amanha/01-dados-preenchidos.png`
- `output/exigir-18-anos-completos-linha-2-completa-amanha/02-recusa-idade-minima.png`

## Observações e limitações

- Mesma observação do cenário 1 sobre o preço ilustrativo de USD 149,99: usei o Vega S (USD 52.00).
- A mensagem observada usa o termo temático "Piloto", como a seção 1 do `requirements.md` indica: "O piloto precisa ter 18 anos ou mais." O texto exato estava em aberto (L15).
- A recusa foi indicada no próprio campo de data de nascimento, antes de qualquer reserva ser registrada.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, a listagem de abas do Playwright MCP retornou "No open tabs"

---

# Relatório de execução

- **Cenário:** Rover com reserva confirmada aparece como indisponível (`docs/kiosk/01-catalogo.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:05, horário local
- **Duração:** cerca de 10 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Dado | Um rover tem uma reserva confirmada | Rover com reserva confirmada | Tycho XR, reservado no cenário 1 (LR-8E249T) | ok |
| Quando | Consulto o catálogo | Ação executada | Abri o catálogo de rovers | ok |
| Então | O rover continua visível e identificado como "Indisponível" | Visível com "Indisponível" | Tycho XR na lista com o rótulo "Indisponível" | atendido |
| E | Ele não mostra preço | Sem preço | Card mostra só nome, lugares e autonomia, sem "USD ... por diária" | atendido |
| E | Não consigo selecioná-lo | Sem seleção | O card não é um link. Ao tocar nele, continuei no catálogo | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/rover-com-reserva-confirmada-aparece-como-indisponivel/01-tycho-xr-indisponivel.png`

## Observações e limitações

- O Tycho XR continua no topo da lista, na posição da sua diária (L3).

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Recusar passaporte que já tem reserva confirmada mantendo os dados (`docs/kiosk/03-dados-e-confirmacao.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:05, horário local
- **Duração:** cerca de 15 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Rover disponível com 2 diárias, na etapa de dados | Etapa de dados | Vega S (USD 52.00), 2 diárias, tela "Seus dados" | ok |
| Dado | Meu passaporte já tem reserva confirmada | Passaporte com reserva | QAEXEC001, da reserva LR-8E249T (cenário 1) | ok |
| Quando | Confirmo uma nova reserva com esse passaporte | Ação executada | Nome "Carla Teste Executor", e-mail "carla.executor@example.com", passaporte "QAEXEC001", nascimento 20/08/1992 → "Confirmar reserva" | ok |
| Então | Reserva recusada com mensagem que explica o motivo | Recusa com motivo | Continuei em "Seus dados", sem recibo, com o alerta "Este passaporte já possui uma locação." | atendido |
| E | Os dados preenchidos continuam na tela | Dados mantidos | Nome, e-mail, passaporte e data continuaram preenchidos | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/recusar-passaporte-que-ja-tem-reserva-confirmada/01-dados-preenchidos.png`
- `output/recusar-passaporte-que-ja-tem-reserva-confirmada/02-recusa-passaporte-com-reserva.png`

## Observações e limitações

- Diferente da idade e dos formatos, essa recusa veio do servidor: o console mostrou a resposta 409 da chamada `create_order`. É o comportamento esperado de recusa, não um erro da tela.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Recusar e-mail com formato inválido (`docs/kiosk/03-dados-e-confirmacao.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:05, horário local
- **Duração:** cerca de 10 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Rover disponível com 2 diárias, na etapa de dados | Etapa de dados | Vega S, 2 diárias, tela "Seus dados" | ok |
| Quando | Confirmo com o e-mail "joao.exemplo.com" e dados válidos nos demais campos | Ação executada | Nome "Diego Teste Executor", e-mail "joao.exemplo.com", passaporte "QAEXEC004", nascimento 10/01/1995 → "Confirmar reserva" | ok |
| Então | O campo de e-mail é indicado como incorreto | Campo indicado | Campo de e-mail marcado como inválido com "Informe um e-mail válido" | atendido |
| E | A reserva não é confirmada | Sem confirmação | Continuei em "Seus dados", sem recibo | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/recusar-email-com-formato-invalido/01-email-indicado-como-incorreto.png`

## Observações e limitações

Nenhuma.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Validar o tamanho do nome completo, linha de Exemplos "2 caracteres" (`docs/kiosk/03-dados-e-confirmacao.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:05, horário local
- **Duração:** cerca de 10 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Rover disponível com 2 diárias, na etapa de dados | Etapa de dados | Vega S, 2 diárias, tela "Seus dados" | ok |
| Quando | Confirmo com um nome de 2 caracteres e dados válidos nos demais campos | Ação executada | Nome "Al", e-mail "al.executor@example.com", passaporte "QAEXEC005", nascimento 10/01/1995 → "Confirmar reserva" | ok |
| Então | Recusa, com o campo de nome indicado como incorreto | Recusa e campo indicado | Campo de nome marcado como inválido com "O nome deve ter pelo menos 3 caracteres"; continuei em "Seus dados", sem recibo | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/validar-tamanho-do-nome-linha-1-2-caracteres/01-nome-indicado-como-incorreto.png`

## Observações e limitações

- Só a linha de 2 caracteres foi executada. As linhas válidas (3 e 120) criariam reservas no banco e ficam para a automação, que cria e limpa a própria massa.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Exigir o preenchimento do campo de busca (`docs/kiosk/05-consulta.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:05, horário local
- **Duração:** cerca de 10 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Escolhi consultar minha reserva | Tela de consulta | Tela inicial → "Consultar minha reserva" → "Encontre sua reserva" | ok |
| Quando | Consulto sem informar nenhum termo | Ação executada | Campo vazio → "Buscar" | ok |
| Então | Sou informado de que preciso preencher o campo | Aviso de campo obrigatório | Campo marcado como inválido com "Informe o passaporte ou o código da reserva" | atendido |
| E | Nenhuma busca é feita | Sem busca | A URL continuou `/lookup`, sem termo, e nenhum resultado apareceu | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/exigir-o-preenchimento-do-campo-de-busca/01-campo-vazio-indicado.png`

## Observações e limitações

Nenhuma.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Ver o recibo da reserva encontrada (`docs/kiosk/05-consulta.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:06, horário local
- **Duração:** cerca de 10 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Escolhi consultar minha reserva | Tela de consulta | Tela "Encontre sua reserva" | ok |
| Dado | Existe uma reserva confirmada com o código | Reserva confirmada | LR-8E249T (cenário 1) | ok |
| Quando | Consulto pelo código | Ação executada | "LR-8E249T" → "Buscar" | ok |
| Então | Vejo o recibo com o título "Sua reserva" | Título "Sua reserva" | Título "Sua reserva" e recibo da LR-8E249T | atendido |
| E | O recibo tem o mesmo conteúdo do recibo da confirmação | Mesmo conteúdo | Mesmos campos e valores do recibo do cenário 1: data 02/12/2026 14:01, código, Tycho XR (RVR-001), 2 diárias × USD 50.00, total USD 100.00, "Pagamento na retirada", Piloto "Ana Teste Executor", passaporte QAEXEC001, "Apresente este código na retirada." | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/ver-o-recibo-da-reserva-encontrada/01-sua-reserva-pelo-codigo.png`

## Observações e limitações

- O cenário usa o código ilustrativo "RR-0001". Usei o código real da reserva do cenário 1.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Ignorar maiúsculas, minúsculas e espaços nas pontas, linhas 1 (passaporte em minúsculas) e 4 (código com espaços nas pontas) (`docs/kiosk/05-consulta.md`)
- **Status:** Passou (as duas linhas)
- **Data e hora de início:** 02/12/2026 11:06, horário local
- **Duração:** cerca de 15 segundos

## Resultado observado

| Linha | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Dado | Existe reserva confirmada com o código e o passaporte | Reserva confirmada | LR-8E249T, passaporte QAEXEC001 (cenário 1) | ok |
| 1 | Consulto por "qaexec001" | Encontro a reserva | Recibo "Sua reserva" da LR-8E249T | atendido |
| 4 | Consulto por "  LR-8E249T  " (dois espaços em cada ponta) | Encontro a reserva | Recibo "Sua reserva" da LR-8E249T | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/ignorar-maiusculas-minusculas-e-espacos-nas-pontas/linha-1-passaporte-minusculo.png`
- `output/ignorar-maiusculas-minusculas-e-espacos-nas-pontas/linha-4-codigo-com-espacos-01-termo.png`
- `output/ignorar-maiusculas-minusculas-e-espacos-nas-pontas/linha-4-codigo-com-espacos-02-encontrada.png`

## Observações e limitações

- Os valores do cenário ("AB12345", "RR-0001") são ilustrativos. Usei os da reserva do cenário 1.
- As linhas 2 e 3 não foram executadas nesta sessão.
- O termo buscado aparece na URL já em maiúsculas e sem espaços (`?reservation_code=QAEXEC001`).

## Encerramento do navegador

- **Aba fechada:** sim, após cada linha
- **Fechamento confirmado:** sim, "No open tabs"

---

# Relatório de execução

- **Cenário:** Não encontrar reserva sem correspondência exata, linha 1 (passaporte sem o último caractere) (`docs/kiosk/05-consulta.md`)
- **Status:** Passou
- **Data e hora de início:** 02/12/2026 11:06, horário local
- **Duração:** cerca de 10 segundos

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Dado | Existe reserva confirmada com o passaporte | Reserva confirmada | Passaporte QAEXEC001 (cenário 1) | ok |
| Quando | Consulto pelo passaporte sem o último caractere | Ação executada | "QAEXEC00" → "Buscar" | ok |
| Então | Vejo "Nenhuma reserva encontrada" | "Nenhuma reserva encontrada" | Alerta "Nenhuma reserva encontrada" abaixo do campo, sem recibo | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/nao-encontrar-reserva-sem-correspondencia-exata/linha-1-passaporte-sem-ultimo-caractere.png`

## Observações e limitações

- As linhas 2 e 3 não foram executadas nesta sessão.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim, "No open tabs"

---

## Dados de teste criados

- Reserva confirmada **LR-8E249T**: rover Tycho XR (RVR-001), passaporte QAEXEC001, 2 diárias. Enquanto existir, o Tycho XR fica indisponível no catálogo e o passaporte QAEXEC001 não pode fazer outra reserva.
- Os cenários 2 a 10 não criaram reservas: todas as tentativas foram recusadas ou eram consultas.
- Limpeza: a reserva LR-8E249T foi apagada do banco em 02/12/2026, depois das execuções. O catálogo voltou a ter os 10 rovers disponíveis.
