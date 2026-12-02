# Especificação: Recibo da reserva

**Origem:** `docs/referencia/requirements.md` (RF-25 a RF-31, RF-40 e regra 4.1)

**Funcionalidade:** Recibo da reserva  
**Como** cliente do Kiosk, **eu quero** ver o recibo da minha reserva confirmada, **para que** eu saiba o código e o que apresentar na retirada.

**Contexto:**  
**Dado** que eu confirmei a reserva de um rover com diária de USD 149,99, por 2 diárias, com o passaporte "ab12345"

## Caminho principal

**Cenário:** Ver a confirmação da reserva  
*Regra de origem: RF-25*  
**Quando** o recibo é apresentado  
**Então** eu vejo a mensagem "Reserva confirmada!"  
**E** o recibo tem o visual de um ticket de impressora térmica

**Cenário:** Ver os dados da reserva no recibo  
*Regra de origem: RF-26*  
**Quando** o recibo é apresentado  
**Então** ele mostra a data e hora da reserva, o código de confirmação e a identificação do rover

**Cenário:** Ver os valores e a forma de pagamento  
*Regra de origem: RF-27, regra 4.1*  
**Quando** o recibo é apresentado  
**Então** ele mostra 2 diárias, o valor unitário de USD 149,99 e o valor total de USD 299,98  
**E** ele traz a informação "Pagamento na retirada"

**Cenário:** Ver minha identificação sem dados sensíveis  
*Regra de origem: RF-28*  
**Quando** o recibo é apresentado  
**Então** meu nome e meu passaporte "AB12345", em letras maiúsculas, aparecem sob o rótulo "Piloto"  
**E** meu e-mail e minha data de nascimento não aparecem

**Cenário:** Saber o que apresentar na retirada  
*Regra de origem: RF-29*  
**Quando** o recibo é apresentado  
**Então** eu sou orientado a apresentar o código da reserva no momento da retirada

**Cenário:** Concluir o atendimento  
*Regra de origem: RF-30*  
**Quando** eu concluo o atendimento pelo recibo  
**Então** eu retorno à tela inicial

## Exceções e casos limite

**Cenário:** Recibo fecha sozinho após 60 segundos  
*Regra de origem: RF-31, RF-44*  
**Quando** passam 60 segundos sem que eu conclua o atendimento no recibo  
**Então** o Kiosk retorna à tela inicial

**Cenário:** Recibo não oferece "Recomeçar"  
*Regra de origem: RF-40*  
**Quando** o recibo é apresentado  
**Então** a opção "Recomeçar" não é oferecida

**Cenário:** Valor da diária da reserva não muda quando o preço do rover é alterado  
*Regra de origem: regra 4.1*  
**Dado** que o preço da diária do rover foi alterado depois da minha confirmação  
**Quando** eu consulto a minha reserva  
**Então** o recibo continua mostrando a diária de USD 149,99 e o total de USD 299,98

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-25 | Ver a confirmação da reserva (o visual de ticket térmico só é verificável visualmente) |
| RF-26 | Ver os dados da reserva no recibo (formatos em aberto, ver L17 e L18) |
| RF-27 | Ver os valores e a forma de pagamento |
| RF-28 | Ver minha identificação sem dados sensíveis |
| RF-29 | Saber o que apresentar na retirada (texto em aberto, ver L19) |
| RF-30 | Concluir o atendimento |
| RF-31 | Recibo fecha sozinho após 60 segundos |
| RF-40 | Recibo não oferece "Recomeçar" |
| RF-44 (parte do recibo) | Recibo fecha sozinho após 60 segundos |
| Regra 4.1 | Ver os valores e a forma de pagamento; Valor da diária da reserva não muda quando o preço do rover é alterado |

Pendências desta funcionalidade: L4, L8, L17, L18, L19 e L28 no [README](README.md).
