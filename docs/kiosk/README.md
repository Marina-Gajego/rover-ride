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
- 59 e 74 segundos sem efeito: o desafio não pede o limite logo abaixo dos tempos.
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

Observação sobre o documento: as seções das jornadas no `requirements.md` aparecem numeradas como 3.1 e 3.2, o mesmo número da seção de requisitos funcionais (3.1 Tela inicial, 3.2 Catálogo). Isso não muda nenhuma regra, mas pode causar confusão ao citar as seções.
