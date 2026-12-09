# Design de testes do Kiosk Rover Ride

Especificação por exemplos em Gherkin declarativo, escrita com apoio de IA (skill `gherkin-qa-design`, em `.agents/skills/`) a partir de `docs/referencia/requirements.md` e revisada por mim. A fonte de verdade é o `requirements.md`: o que ele não define não virou cenário afirmativo e está registrado nas lacunas abaixo.

## Funcionalidades

| Arquivo | Funcionalidade | Requisitos |
|---|---|---|
| [01-catalogo.md](01-catalogo.md) | Tela inicial e catálogo de rovers | RF-01 a RF-09, regra 4.1 |
| [02-diarias.md](02-diarias.md) | Escolha das diárias | RF-10 a RF-15, regras 4.1 e 4.2 |
| [03-dados-e-confirmacao.md](03-dados-e-confirmacao.md) | Dados do cliente e confirmação | RF-16 a RF-24, regras 4.1 e 4.2 |
| [04-recibo.md](04-recibo.md) | Recibo da reserva | RF-25 a RF-31, RF-40, regra 4.1 |
| [05-consulta.md](05-consulta.md) | Consulta de reserva | RF-32 a RF-38, regras 4.1 e 4.2 |
| [06-inatividade.md](06-inatividade.md) | Continuidade e inatividade | RF-39 a RF-46 |

Os valores em dinheiro dos exemplos estão escritos como "USD 149,99" só para facilitar a leitura. O formato exibido no Kiosk está em aberto (L4).

## Técnicas aplicadas

| Técnica | Onde |
|---|---|
| Análise de valor limite | Nome (2, 3, 120, 121), passaporte (4, 5, 30, 31), idade (18 anos hoje, amanhã e ontem), diárias (0 e 4 caem para 1) e correspondência exata da consulta (um caractere a menos e a mais) |
| Tabela de decisão | Confirmação: rover disponível × passaporte sem reserva confirmada × idade mínima (03). Consulta: termo como código × termo como passaporte × situação da reserva (05) |
| Partição de equivalência | Diárias 1, 2 e 3; termo da consulta em letras minúsculas ou com espaços nas pontas; campos obrigatórios vazios |
| Estados como pré-condição | Reserva confirmada ou cancelada e rover disponível ou indisponível, usados como ponto de partida dos cenários |
| Concorrência | Rover reservado por outra pessoa enquanto o cliente preenche os dados |

Variantes descartadas por redundância:
- Combinações de dois ou mais campos vazios: uma linha por campo já prova a regra.
- Idade de 17 anos: é a mesma partição inválida de "completo 18 anos amanhã".
- "Rover reservado fica indisponível" em 03: já está provado em 01.

## Lacunas e pendências

Nada abaixo foi tratado como regra. Cada item precisa de decisão do Produto antes de virar cenário.

| # | Lacuna ou dúvida | Origem | Onde aparece |
|---|---|---|---|
| L1 | Qual o texto da mensagem quando não há rovers cadastrados? | RF-09 | 01 |
| L2 | O que torna um rover indisponível além de uma reserva confirmada? | RF-07, RF-15, regra 4.1 | 01 |
| L3 | Em que posição da lista ficam os rovers indisponíveis (eles não mostram preço)? O desempate pelo código é alfabético ou numérico ("R10" vem antes ou depois de "R2")? | RF-05, RF-08 | 01 |
| L4 | Como o valor em USD é exibido (símbolo, separador decimal)? | Regra 4.1 | 01, 02, 03, 04 |
| L5 | Quais os textos das mensagens de rover inexistente ou indisponível? Como se chega a esse estado pela interface? | RF-15 | 02 |
| L6 | Por onde uma quantidade de diárias inválida (0, 4) pode chegar, se a interface só oferece 1, 2 e 3? | RF-12, regra 4.2 | 02 |
| L7 | Ao voltar às diárias depois de avançar, a quantidade e os dados já preenchidos são mantidos? | RF-12, jornada 3.1 | 02, 03 |
| L8 | Se o preço do rover muda entre a escolha das diárias e a confirmação, vale o preço mostrado no resumo ou o do momento da confirmação? | Regra 4.1 | 03, 04 |
| L9 | Qual a regra do formato de e-mail "válido"? (ex.: aceita `a@b`, aceita espaços?) | Regra 4.2 | 03 |
| L10 | "Nome completo" exige mais de uma palavra (nome e sobrenome)? | RF-17, regra 4.2 | 03 |
| L11 | Espaços no início ou fim do nome e do passaporte são removidos antes de contar os caracteres? | RF-17, regra 4.2 | 03 |
| L12 | O que é data "válida"? Datas inexistentes (31/02) são recusadas? Uma data futura é indicada como campo inválido ou como idade mínima? Em qual fuso é a "data da reserva"? | RF-20, regra 4.2 | 03 |
| L13 | Quem nasceu em 29/02 completa 18 anos em 28/02 ou em 01/03 num ano não bissexto? | RF-20 | 03 |
| L14 | O passaporte já reservado é comparado sem diferenciar maiúsculas e minúsculas? | RF-21, regra 4.2 | 03 |
| L15 | Quais os textos das mensagens de recusa? Quando há mais de um impedimento ao mesmo tempo (rover reservado e passaporte com reserva, ou idade e passaporte), qual mensagem aparece? | RF-20, RF-21, RF-23 | 03 |
| L16 | Qual o mecanismo que impede a confirmação duplicada (botão bloqueado, aviso)? | RF-22 | 03 |
| L17 | Qual o formato da data e hora do recibo e do código de confirmação? | RF-26 | 04 |
| L18 | "Código de confirmação" (RF-26), "código da reserva" (RF-29, RF-32) e "código de identificação" (jornada 3.1) são o mesmo código? | RF-26, RF-29, RF-32 | 04, 05 |
| L19 | Qual o texto exato da orientação para apresentar o código na retirada? | RF-29 | 04 |
| L20 | Como uma reserva é cancelada e por quem? Nenhuma jornada do Kiosk cancela reservas. | Regra 4.1, RF-35 | 01, 03, 05 |
| L21 | Se o termo é o código de uma reserva cancelada e também o passaporte de uma reserva confirmada, o resultado é "Nenhuma reserva encontrada" ou a reserva do passaporte? | Regra 4.2, RF-35 | 05 |
| L22 | Espaços no meio do termo de busca contam? Busca só com espaços é campo vazio? | RF-33, RF-34 | 05 |
| L23 | O recibo exibido pela consulta ("Sua reserva") também fecha após 60 segundos? A contagem de 75 segundos vale nas telas de consulta? | RF-31, RF-44 | 05, 06 |
| L24 | O que conta como "interação" para zerar os 75 segundos (toque, rolagem, digitação)? | RF-41 | 06 |
| L25 | "Recomeçar" leva à tela inicial ou ao catálogo? O que acontece com os dados preenchidos? A opção aparece nas telas da consulta? | RF-40, RF-42 | 06 |
| L26 | Quais erros "impedem a continuidade" e como provocá-los para teste? | RF-45 | 06 |
| L27 | RF-46 (português e layout vertical) é requisito de interface sem comportamento verificável por cenário. Fica fora da especificação? | RF-46 | 06 |
| L28 | "A reserva não envolve cobrança pelo totem": além da informação "Pagamento na retirada" no recibo, há algum comportamento a verificar? | Regra 4.1 | 04 |

## Observado no app (a confirmar com o Produto)

Depois da execução com IA e da automação, algumas lacunas ganharam uma resposta **observada no app** ou no `schemas.md`. O comportamento do app não substitui a decisão do Produto: as lacunas continuam abertas, e os cenários "a validar" continuam marcados.

| # | O que foi observado | Fonte |
|---|---|---|
| L2 | Um rover é disponível quando não tem reserva confirmada; não há outro estado de indisponibilidade | `schemas.md` 5.3 |
| L3 | O rover indisponível continua na mesma posição da lista (ordem por diária). O código segue `RVR-` + 3 ou mais dígitos; o catálogo atual não tem diárias empatadas, então o desempate não pôde ser observado | App e `schemas.md` 5.1 |
| L4 | Valores no formato `USD 50.00` (ponto decimal, duas casas) | App |
| L5 | Rover inexistente: "Rover não encontrado". Rover indisponível: "<modelo> indisponível". Os dois com "Ver os rovers" e "Voltar ao início". Só se chega a esses estados pelo endereço da página | App |
| L6 | Pelo endereço da página (`days=4`, `days=0`). O resumo mostra a quantidade inválida ("4 diárias × USD 50.00, TOTAL USD 200.00"; com `days=abc`, "TOTAL USDNaN"), mas a confirmação recusa com "Escolha de 1 a 3 diárias." Ver o achado abaixo | App |
| L7 | Ao voltar às diárias, a quantidade escolhida é mantida; ao avançar de novo, os dados preenchidos são perdidos | App |
| L9 | Recusa `a@b`, `a@b.c`, espaço no meio e `@@` com "Informe um e-mail válido". Espaços nas pontas são removidos e maiúsculas viram minúsculas | App e `schemas.md` 4 |
| L10 | Uma palavra só é aceita ("Ana" confirma) | App |
| L11 | Sim. Espaços nas pontas são removidos antes de contar ("  Al  " é recusado como 2 caracteres) e não são gravados | App |
| L12 | 31/02/2000, 99/99/9999 e 1990-04-15: "Informe uma data de nascimento válida". Data futura: "O piloto precisa ter 18 anos ou mais." O recibo mostra a hora em UTC | App |
| L14 | O campo converte para maiúsculas ao digitar, e o passaporte já reservado é recusado mesmo digitado em minúsculas | App |
| L15 | Textos: "O piloto precisa ter 18 anos ou mais.", "Este passaporte já possui uma locação.", "Este rover está indisponível." e as mensagens de cada campo. Rover reservado e passaporte com reserva ao mesmo tempo: aparece "Este rover está indisponível.". Menor de idade e passaporte com reserva: aparece a de idade | App |
| L16 | Durante a confirmação, o botão vira "Reservando…" e fica bloqueado (`aria-disabled`); só uma reserva é gravada | App |
| L17 | Data e hora `DD/MM/AAAA HH:MM`, em UTC. Código `LR-` + 6 caracteres maiúsculos (ex.: LR-8E249T) | App e `schemas.md` 5.1 |
| L18 | O recibo e a consulta usam o mesmo rótulo, "Código da reserva", e o mesmo código | App |
| L19 | "Apresente este código na retirada." | App |
| L20 | Nenhuma tela do Kiosk cancela reservas. O cancelamento existe só no banco (`status = cancelled`) | App e `schemas.md` 4 |
| L21 | A consulta apresenta a reserva confirmada do passaporte, porque a reserva cancelada não conta | App |
| L22 | Espaço no meio do termo: "Nenhuma reserva encontrada". Só espaços: tratado como campo vazio, com "Informe o passaporte ou o código da reserva" | App |
| L23 | O recibo da consulta também mostra "Voltando ao início em 60 s" e volta ao início. A contagem de 75 s vale na tela de consulta | App |
| L24 | Digitar, clicar e usar o teclado zeram a contagem. Mover o mouse e rolar a tela não zeram | App |
| L25 | O "Recomeçar" (do topo e do aviso) leva à tela inicial e descarta os dados. A opção aparece também nas telas da consulta | App |

**Achado (L6):** pelo endereço da página, a tela "Seus dados" aceita uma quantidade de diárias fora de 1 a 3 e mostra um resumo errado (4 diárias e USD 200.00; com texto, "USDNaN"). A reserva não é gravada, porque a confirmação recusa, mas o resumo exibido contradiz a regra 4.2. O cliente não chega a esse estado pelos botões do Kiosk.

Observação sobre o documento: as seções das jornadas no `requirements.md` aparecem numeradas como 3.1 e 3.2, o mesmo número da seção de requisitos funcionais (3.1 Tela inicial, 3.2 Catálogo). Isso não muda nenhuma regra, mas pode causar confusão ao citar as seções.
