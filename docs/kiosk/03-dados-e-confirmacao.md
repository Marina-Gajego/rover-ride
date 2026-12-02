# Especificação: Dados do cliente e confirmação da reserva

**Origem:** `docs/referencia/requirements.md` (RF-16 a RF-24 e regras 4.1 e 4.2)

**Funcionalidade:** Dados do cliente e confirmação da reserva  
**Como** cliente do Kiosk, **eu quero** informar meus dados e confirmar a reserva, **para que** o rover fique reservado para mim.

**Contexto:**  
**Dado** que eu escolhi um rover disponível com diária de USD 149,99 e 2 diárias  
**E** que eu cheguei ao preenchimento dos meus dados

## Caminho principal

**Cenário:** Conferir o resumo da locação antes de confirmar  
*Regra de origem: RF-16*  
**Quando** a etapa de dados é apresentada  
**Então** o resumo mostra o rover, 2 diárias, o valor por diária de USD 149,99 e o total de USD 299,98

**Cenário:** Confirmar a reserva com dados válidos  
*Regra de origem: RF-17, RF-21, RF-24*  
**Quando** eu confirmo com nome, e-mail, passaporte e data de nascimento válidos  
**Então** minha reserva é confirmada  
**E** o recibo é apresentado no Kiosk

**Cenário:** Ver o passaporte em letras maiúsculas  
*Regra de origem: RF-18*  
**Quando** eu informo o passaporte "ab12345"  
**Então** o passaporte é apresentado como "AB12345"

**Cenário:** Ver a data de nascimento no formato DD/MM/AAAA  
*Regra de origem: RF-18*  
**Quando** eu informo a data de nascimento 5 de março de 1990  
**Então** a data é apresentada como "05/03/1990"

**Cenário:** Passaporte com reserva cancelada pode reservar novamente  
*Regra de origem: regra 4.1*  
**Dado** que a única reserva do meu passaporte foi cancelada  
**Quando** eu confirmo com esse passaporte e os demais dados válidos  
**Então** minha reserva é confirmada

**Cenário:** Voltar às diárias antes de confirmar  
*Regra de origem: jornada "Reservar um rover"*  
**Quando** eu escolho voltar  
**Então** eu retorno à escolha das diárias

**Cenário:** Resumo reflete a nova quantidade de diárias  
*Regra de origem: RF-16, jornada "Reservar um rover"*  
**Dado** que eu voltei às diárias e escolhi 3 diárias  
**Quando** a etapa de dados é apresentada novamente  
**Então** o resumo mostra 3 diárias e o total de USD 449,97

## Tabela de decisão da confirmação

**Esquema do Cenário:** Confirmar somente quando o rover, o passaporte e a idade permitem  
*Regra de origem: RF-20, RF-21, RF-23, regra 4.1*  
**Dado** que o rover <rover> e o meu passaporte <passaporte>  
**Quando** eu confirmo com dados válidos e uma data de nascimento em que <idade>  
**Então** o resultado é <resultado>

**Exemplos:**

| rover | passaporte | idade | resultado |
|---|---|---|---|
| está disponível | não tem reserva confirmada | tenho 18 anos ou mais | Reserva confirmada |
| foi reservado por outra pessoa | não tem reserva confirmada | tenho 18 anos ou mais | Recusa, com mensagem que explica que o rover não está disponível |
| está disponível | já tem reserva confirmada | tenho 18 anos ou mais | Recusa, com mensagem que explica que o passaporte já tem reserva |
| está disponível | não tem reserva confirmada | tenho menos de 18 anos | Recusa, com mensagem de idade mínima |

Combinações com mais de um impedimento ao mesmo tempo (por exemplo, rover reservado e passaporte com reserva) não estão definidas no requisito: ver L15.

## Exceções e casos limite

**Esquema do Cenário:** Validar o tamanho do nome completo  
*Regra de origem: RF-17, RF-19, regra 4.2*  
**Quando** eu confirmo com um nome de <tamanho> caracteres e dados válidos nos demais campos  
**Então** o resultado é <resultado>

**Exemplos:**

| tamanho | resultado | justificativa |
|---|---|---|
| 2 | Recusa, com o campo de nome indicado como incorreto | Abaixo do mínimo |
| 3 | Reserva confirmada | Mínimo válido |
| 120 | Reserva confirmada | Máximo válido |
| 121 | Recusa, com o campo de nome indicado como incorreto | Acima do máximo |

**Esquema do Cenário:** Validar o tamanho do passaporte  
*Regra de origem: RF-17, RF-19, regra 4.2*  
**Quando** eu confirmo com um passaporte de <tamanho> caracteres e dados válidos nos demais campos  
**Então** o resultado é <resultado>

**Exemplos:**

| tamanho | resultado | justificativa |
|---|---|---|
| 4 | Recusa, com o campo de passaporte indicado como incorreto | Abaixo do mínimo |
| 5 | Reserva confirmada | Mínimo válido |
| 30 | Reserva confirmada | Máximo válido |
| 31 | Recusa, com o campo de passaporte indicado como incorreto | Acima do máximo |

**Cenário:** Recusar e-mail com formato inválido  
*Regra de origem: RF-17, RF-19, regra 4.2*  
**Quando** eu confirmo com o e-mail "joao.exemplo.com", sem arroba, e dados válidos nos demais campos  
**Então** o campo de e-mail é indicado como incorreto  
**E** a reserva não é confirmada

**Esquema do Cenário:** Exigir o preenchimento de todos os campos  
*Regra de origem: RF-17, RF-19*  
**Quando** eu confirmo com o campo <campo> vazio e os demais preenchidos corretamente  
**Então** o campo <campo> é indicado como incorreto  
**E** a reserva não é confirmada

**Exemplos:**

| campo |
|---|
| nome completo |
| e-mail |
| passaporte |
| data de nascimento |

**Cenário:** Manter os demais dados quando um campo é inválido  
*Regra de origem: RF-19*  
**Quando** eu confirmo com um nome inválido e os demais dados válidos  
**Então** o campo de nome é indicado como incorreto  
**E** o e-mail, o passaporte e a data de nascimento continuam preenchidos

**Cenário:** Corrigir o campo inválido e confirmar  
*Regra de origem: RF-19*  
**Dado** que o campo de nome foi indicado como incorreto e os demais dados continuam preenchidos  
**Quando** eu corrijo o nome e confirmo  
**Então** minha reserva é confirmada

**Esquema do Cenário:** Exigir 18 anos completos na data da reserva  
*Regra de origem: RF-20, regra 4.2*  
**Quando** eu confirmo com uma data de nascimento em que <situação> e dados válidos nos demais campos  
**Então** o resultado é <resultado>

**Exemplos:**

| situação | resultado | justificativa |
|---|---|---|
| completo 18 anos hoje | Reserva confirmada | Limite exato da idade mínima |
| completo 18 anos amanhã | Recusa, com mensagem de idade mínima | Um dia abaixo do limite |
| completei 18 anos ontem | Reserva confirmada | Um dia acima do limite |

**Cenário:** Recusar data de nascimento no futuro  
*Regra de origem: RF-20, regra 4.2 (uma data futura não atinge 18 anos completos)*  
**Quando** eu confirmo com uma data de nascimento posterior a hoje e dados válidos nos demais campos  
**Então** a reserva não é confirmada

**Cenário:** Recusar passaporte que já tem reserva confirmada mantendo os dados  
*Regra de origem: RF-21, RF-23, regra 4.1*  
**Dado** que o meu passaporte já tem uma reserva confirmada  
**Quando** eu confirmo uma nova reserva com esse passaporte  
**Então** a reserva é recusada com uma mensagem que explica o motivo  
**E** os dados que eu preenchi continuam na tela

**Cenário:** Recusar rover reservado por outra pessoa durante o preenchimento  
*Regra de origem: RF-21, RF-23, regra 4.1*  
**Dado** que outra pessoa confirmou a reserva do rover enquanto eu preenchia os dados  
**Quando** eu confirmo a minha reserva  
**Então** a reserva é recusada com uma mensagem que explica o motivo  
**E** os dados que eu preenchi continuam na tela

**Cenário:** Impedir confirmações duplicadas durante o processamento  
*Regra de origem: RF-22*  
**Dado** que a minha confirmação está sendo processada  
**Quando** eu tento confirmar novamente  
**Então** apenas uma reserva é criada

## Cenários baseados em hipótese

**Cenário:** Recusar passaporte já reservado escrito em outra caixa de letras  
*Hipótese a validar: o passaporte é tratado em letras maiúsculas (regra 4.2), então "ab12345" e "AB12345" seriam o mesmo passaporte (ver L14).*  
**Dado** que o passaporte "AB12345" já tem uma reserva confirmada  
**Quando** eu confirmo uma nova reserva informando "ab12345"  
**Então** a reserva é recusada com uma mensagem que explica o motivo

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-16 | Conferir o resumo da locação antes de confirmar; Resumo reflete a nova quantidade de diárias |
| RF-17 | Confirmar a reserva com dados válidos; Exigir o preenchimento de todos os campos; Validar o tamanho do nome completo; Validar o tamanho do passaporte; Recusar e-mail com formato inválido |
| RF-18 | Ver o passaporte em letras maiúsculas; Ver a data de nascimento no formato DD/MM/AAAA |
| RF-19 | Validar o tamanho do nome completo; Validar o tamanho do passaporte; Recusar e-mail com formato inválido; Exigir o preenchimento de todos os campos; Manter os demais dados quando um campo é inválido; Corrigir o campo inválido e confirmar |
| RF-20 | Confirmar somente quando o rover, o passaporte e a idade permitem; Exigir 18 anos completos na data da reserva; Recusar data de nascimento no futuro |
| RF-21 | Confirmar somente quando o rover, o passaporte e a idade permitem; Recusar passaporte que já tem reserva confirmada mantendo os dados; Recusar rover reservado por outra pessoa durante o preenchimento; Recusar passaporte já reservado escrito em outra caixa de letras (hipótese) |
| RF-22 | Impedir confirmações duplicadas durante o processamento |
| RF-23 | Recusar passaporte que já tem reserva confirmada mantendo os dados; Recusar rover reservado por outra pessoa durante o preenchimento |
| RF-24 | Confirmar a reserva com dados válidos |
| Regra 4.1 | Passaporte com reserva cancelada pode reservar novamente; Confirmar somente quando o rover, o passaporte e a idade permitem |
| Regra 4.2 | Validar o tamanho do nome completo; Validar o tamanho do passaporte; Recusar e-mail com formato inválido; Exigir 18 anos completos na data da reserva |
| Jornada "Reservar um rover" | Voltar às diárias antes de confirmar; Resumo reflete a nova quantidade de diárias |

Pendências desta funcionalidade: L4, L7, L8, L9, L10, L11, L12, L13, L14, L15, L16 e L20 no [README](README.md).
