# Especificação: Consulta de reserva

**Origem:** `docs/referencia/requirements.md` (RF-32 a RF-38 e regras 4.1 e 4.2)

**Funcionalidade:** Consulta de reserva  
**Como** cliente do Kiosk, **eu quero** consultar minha reserva pelo passaporte ou pelo código, **para que** eu veja o recibo novamente.

**Contexto:**  
**Dado** que eu escolhi consultar minha reserva

## Caminho principal

**Cenário:** Ver o recibo da reserva encontrada  
*Regra de origem: RF-32, RF-36*  
**Dado** que existe uma reserva confirmada com o código "LR-7D2X5Q"  
**Quando** eu consulto por "LR-7D2X5Q"  
**Então** eu vejo o recibo da reserva com o título "Sua reserva"  
**E** o recibo tem o mesmo conteúdo do recibo apresentado na confirmação

**Esquema do Cenário:** Ignorar maiúsculas, minúsculas e espaços nas pontas  
*Regra de origem: RF-34, regra 4.2*  
**Dado** que existe uma reserva confirmada com o código "LR-7D2X5Q" e o passaporte "AB12345"  
**Quando** eu consulto pelo termo <termo>  
**Então** eu encontro essa reserva

**Exemplos:**

| termo | justificativa |
|---|---|
| ab12345 | Passaporte em letras minúsculas |
| (dois espaços)AB12345(dois espaços) | Passaporte com espaços no início e no fim |
| lr-7d2x5q | Código em letras minúsculas |
| (dois espaços)LR-7D2X5Q(dois espaços) | Código com espaços no início e no fim |

**Cenário:** Encontrar a reserva confirmada de um passaporte com histórico cancelado  
*Regra de origem: RF-35, regra 4.1 (um passaporte tem no máximo uma reserva confirmada por vez)*  
**Dado** que o passaporte "AB12345" tem uma reserva cancelada e uma reserva confirmada  
**Quando** eu consulto por "AB12345"  
**Então** eu vejo o recibo da reserva confirmada

**Cenário:** Fazer uma nova busca  
*Regra de origem: RF-38*  
**Dado** que eu vi o resultado de uma consulta  
**Quando** eu escolho fazer uma nova busca  
**Então** eu posso informar outro passaporte ou código

**Cenário:** Encerrar o atendimento depois da consulta  
*Regra de origem: RF-38*  
**Dado** que eu vi o resultado de uma consulta  
**Quando** eu escolho encerrar o atendimento  
**Então** eu retorno à tela inicial

## Tabela de decisão da consulta

**Esquema do Cenário:** Decidir qual reserva é apresentada  
*Regra de origem: RF-32, RF-35, RF-37, regra 4.2*  
**Dado** que o termo "XY12345" <como_código> e <como_passaporte>  
**Quando** eu consulto por "XY12345"  
**Então** o resultado é <resultado>

**Exemplos:**

| como_código | como_passaporte | resultado |
|---|---|---|
| é o código da reserva confirmada A | não é passaporte de nenhuma reserva | Recibo da reserva A |
| não é código de nenhuma reserva | é o passaporte da reserva confirmada B | Recibo da reserva B |
| é o código da reserva confirmada A | é o passaporte da reserva confirmada B | Recibo da reserva A (o código tem prioridade) |
| é o código da reserva cancelada C | não é passaporte de nenhuma reserva | "Nenhuma reserva encontrada" |
| não é código de nenhuma reserva | é o passaporte apenas de reservas canceladas | "Nenhuma reserva encontrada" |
| não é código de nenhuma reserva | não é passaporte de nenhuma reserva | "Nenhuma reserva encontrada" |

A combinação "código de uma reserva cancelada e passaporte de uma reserva confirmada" não está definida no requisito: ver L21.

## Exceções e casos limite

**Cenário:** Exigir o preenchimento do campo de busca  
*Regra de origem: RF-33*  
**Quando** eu consulto sem informar nenhum termo  
**Então** eu sou informado de que preciso preencher o campo  
**E** nenhuma busca é feita

**Esquema do Cenário:** Não encontrar reserva sem correspondência exata  
*Regra de origem: RF-34, RF-37*  
**Dado** que existe uma reserva confirmada com o código "LR-7D2X5Q" e o passaporte "AB12345"  
**Quando** eu consulto pelo termo <termo>  
**Então** eu vejo "Nenhuma reserva encontrada"

**Exemplos:**

| termo | justificativa |
|---|---|
| AB1234 | Passaporte sem o último caractere |
| AB123456 | Passaporte com um caractere a mais |
| LR-7D2X5 | Código sem o último caractere |

## Cenários baseados em hipótese

**Cenário:** Tratar busca só com espaços como campo vazio  
*Hipótese a validar: como espaços nas pontas são desconsiderados (RF-34), um termo só com espaços fica vazio (ver L22).*  
**Quando** eu consulto informando apenas espaços  
**Então** eu sou informado de que preciso preencher o campo

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-32 | Ver o recibo da reserva encontrada; Decidir qual reserva é apresentada |
| RF-33 | Exigir o preenchimento do campo de busca; Tratar busca só com espaços como campo vazio (hipótese) |
| RF-34 | Ignorar maiúsculas, minúsculas e espaços nas pontas; Não encontrar reserva sem correspondência exata |
| RF-35 | Encontrar a reserva confirmada de um passaporte com histórico cancelado; Decidir qual reserva é apresentada |
| RF-36 | Ver o recibo da reserva encontrada |
| RF-37 | Decidir qual reserva é apresentada; Não encontrar reserva sem correspondência exata |
| RF-38 | Fazer uma nova busca; Encerrar o atendimento depois da consulta |
| Regra 4.1 | Encontrar a reserva confirmada de um passaporte com histórico cancelado |
| Regra 4.2 | Ignorar maiúsculas, minúsculas e espaços nas pontas; Decidir qual reserva é apresentada |

Pendências desta funcionalidade: L18, L20, L21, L22 e L23 no [README](README.md).
