# Especificação: Catálogo de rovers

**Origem:** `docs/referencia/requirements.md` (RF-01 a RF-09 e regra 4.1)

**Funcionalidade:** Tela inicial e catálogo de rovers  
**Como** cliente do Kiosk, **eu quero** ver a frota e escolher um rover disponível, **para que** eu possa alugá-lo.

## Caminho principal

**Cenário:** Apresentar a identidade na tela inicial  
*Regra de origem: RF-01*  
**Quando** eu acesso o Kiosk  
**Então** eu vejo a identidade Rover Ride, uma imagem de destaque e o slogan "A Lua é grande demais para ir a pé."

**Cenário:** Iniciar a locação pela tela inicial  
*Regra de origem: RF-02, jornada "Reservar um rover"*  
**Dado** que estou na tela inicial  
**Quando** eu escolho "Quero alugar um Rover"  
**Então** eu vejo o catálogo de rovers

**Cenário:** Acessar a consulta pela tela inicial  
*Regra de origem: RF-03, jornada "Consultar uma reserva"*  
**Dado** que estou na tela inicial  
**Quando** eu escolho "Consultar minha reserva"  
**Então** eu posso informar o passaporte ou o código da reserva

**Cenário:** Ver todos os rovers em uma única lista  
*Regra de origem: RF-04*  
**Dado** que existem rovers cadastrados  
**Quando** eu consulto o catálogo  
**Então** eu vejo todos os rovers cadastrados em uma lista, sem divisão por categorias

**Cenário:** Ver as informações de cada rover  
*Regra de origem: RF-06*  
**Dado** que existem rovers cadastrados  
**Quando** eu consulto o catálogo  
**Então** cada rover mostra foto ou ilustração, nome do modelo, número de lugares e autonomia

**Cenário:** Escolher um rover disponível  
*Regra de origem: RF-07*  
**Dado** que um rover está disponível  
**Quando** eu consulto o catálogo  
**Então** esse rover mostra o valor da diária  
**E** eu posso selecioná-lo

**Esquema do Cenário:** Ver os rovers em ordem crescente de valor da diária  
*Regra de origem: RF-05*  
**Dado** que existem apenas os rovers disponíveis <rovers>, com código e diária em USD  
**Quando** eu consulto o catálogo  
**Então** eu vejo os rovers na ordem <ordem>

**Exemplos:**

| rovers | ordem | justificativa |
|---|---|---|
| RVR-001: 300, RVR-002: 150, RVR-003: 200 | RVR-002, RVR-003, RVR-001 | Ordem crescente de diária |
| RVR-001: 150, RVR-002: 150, RVR-003: 100 | RVR-003, RVR-001, RVR-002 | Empate de diária desempata pelo código do rover |

## Exceções e casos limite

**Cenário:** Rover com reserva confirmada aparece como indisponível  
*Regra de origem: RF-08, regra 4.1*  
**Dado** que um rover tem uma reserva confirmada  
**Quando** eu consulto o catálogo  
**Então** esse rover continua visível e identificado como "Indisponível"  
**E** ele não mostra preço  
**E** eu não consigo selecioná-lo

**Cenário:** Reserva confirmada não expira  
*Regra de origem: regra 4.1 ("sem expiração automática")*  
**Dado** que um rover tem uma reserva confirmada feita há vários dias  
**Quando** eu consulto o catálogo  
**Então** esse rover continua identificado como "Indisponível"

**Cenário:** Reserva cancelada deixa de ocupar o rover  
*Regra de origem: regra 4.1*  
**Dado** que a única reserva de um rover foi cancelada  
**Quando** eu consulto o catálogo  
**Então** esse rover mostra o valor da diária  
**E** eu posso selecioná-lo

**Cenário:** Todos os rovers indisponíveis continuam na lista  
*Regra de origem: RF-08*  
**Dado** que todos os rovers têm reserva confirmada  
**Quando** eu consulto o catálogo  
**Então** eu vejo todos os rovers identificados como "Indisponível"  
**E** eu não consigo selecionar nenhum

**Cenário:** Catálogo sem rovers cadastrados  
*Regra de origem: RF-09*  
**Dado** que não há rovers cadastrados  
**Quando** eu consulto o catálogo  
**Então** eu sou informado de que não há rovers cadastrados

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-01 | Apresentar a identidade na tela inicial |
| RF-02 | Iniciar a locação pela tela inicial |
| RF-03 | Acessar a consulta pela tela inicial |
| RF-04 | Ver todos os rovers em uma única lista |
| RF-05 | Ver os rovers em ordem crescente de valor da diária (posição dos indisponíveis em aberto, ver L3) |
| RF-06 | Ver as informações de cada rover |
| RF-07 | Escolher um rover disponível |
| RF-08 | Rover com reserva confirmada aparece como indisponível; Todos os rovers indisponíveis continuam na lista |
| RF-09 | Catálogo sem rovers cadastrados (texto em aberto, ver L1) |
| Regra 4.1 | Reserva confirmada não expira; Reserva cancelada deixa de ocupar o rover |

Pendências desta funcionalidade: L1, L2, L3, L4 e L20 no [README](README.md).
