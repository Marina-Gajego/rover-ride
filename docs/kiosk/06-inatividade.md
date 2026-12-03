# Especificação: Continuidade e inatividade do atendimento

**Origem:** `docs/referencia/requirements.md` (RF-39 a RF-46)

**Funcionalidade:** Continuidade e inatividade do atendimento  
**Como** cliente do Kiosk, **eu quero** acompanhar meu progresso e ter o atendimento encerrado com segurança quando eu sair, **para que** os dados de uma pessoa não fiquem na tela para a próxima.

## Caminho principal

**Esquema do Cenário:** Acompanhar o progresso da reserva  
*Regra de origem: RF-39*  
**Dado** que estou reservando um rover  
**Quando** eu chego à etapa <etapa> da reserva  
**Então** eu vejo as quatro etapas Rover, Diárias, Seus dados e Recibo  
**E** a etapa <etapa> está indicada como a atual

**Exemplos:**

| etapa |
|---|
| Rover |
| Diárias |
| Seus dados |
| Recibo |

**Cenário:** Ser perguntado se ainda estou presente após 75 segundos sem interação  
*Regra de origem: RF-41*  
**Dado** que estou na etapa de dados da reserva  
**Quando** passam 75 segundos sem que eu interaja  
**Então** o Kiosk pergunta "Ainda está aí?"  
**E** uma contagem de 15 segundos é iniciada

**Cenário:** Contar os 75 segundos a partir da última interação  
*Regra de origem: RF-41 ("75 segundos sem interação")*  
**Dado** que estou na etapa de dados da reserva  
**Quando** eu preencho um campo aos 60 segundos e passam mais 60 segundos sem interação  
**Então** a pergunta "Ainda está aí?" não aparece

**Cenário:** Retomar o atendimento durante a contagem  
*Regra de origem: RF-42*  
**Dado** que o Kiosk perguntou "Ainda está aí?"  
**Quando** eu retomo o atendimento antes de a contagem terminar  
**Então** eu continuo na etapa em que estava

**Cenário:** Voltar ao início sem resposta e descartar os dados não confirmados  
*Regra de origem: RF-43*  
**Dado** que eu tinha preenchido parte dos meus dados e o Kiosk perguntou "Ainda está aí?"  
**Quando** os 15 segundos da contagem terminam sem resposta  
**Então** o Kiosk retorna à tela inicial  
**E** os dados que eu tinha preenchido são descartados

## Exceções e casos limite

**Cenário:** Não aplicar a contagem de inatividade à tela inicial  
*Regra de origem: RF-44*  
**Dado** que estou na tela inicial  
**Quando** passam mais de 75 segundos sem que eu interaja  
**Então** a pergunta "Ainda está aí?" não aparece

**Cenário:** Oferecer saída quando um erro impede a continuidade  
*Regra de origem: RF-45*  
**Dado** que ocorreu um erro que me impede de continuar  
**Quando** a tela de erro é apresentada  
**Então** eu sou informado do problema  
**E** eu posso tentar novamente ou voltar ao início

## Cenários baseados em hipótese

**Cenário:** Recomeçar durante a navegação  
*Hipótese a validar: RF-40 diz que a opção "Recomeçar" existe durante a navegação, mas não diz para onde leva nem o que acontece com os dados (ver L25).*  
**Dado** que estou na escolha das diárias  
**Quando** eu escolho "Recomeçar"  
**Então** eu volto à tela inicial

**Cenário:** Recomeçar durante a contagem  
*Hipótese a validar: RF-42 permite "recomeçar imediatamente", sem dizer para onde leva (ver L25).*  
**Dado** que o Kiosk perguntou "Ainda está aí?"  
**Quando** eu escolho recomeçar imediatamente  
**Então** eu volto à tela inicial

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-39 | Acompanhar o progresso da reserva |
| RF-40 | Recomeçar durante a navegação (hipótese); a ausência no recibo está em 04-recibo |
| RF-41 | Ser perguntado se ainda estou presente após 75 segundos sem interação; Contar os 75 segundos a partir da última interação |
| RF-42 | Retomar o atendimento durante a contagem; Recomeçar durante a contagem (hipótese) |
| RF-43 | Voltar ao início sem resposta e descartar os dados não confirmados |
| RF-44 | Não aplicar a contagem de inatividade à tela inicial; a contagem de 60 segundos do recibo está em 04-recibo |
| RF-45 | Oferecer saída quando um erro impede a continuidade (como provocar o erro, ver L26) |
| RF-46 | Fora desta especificação: característica de interface (português e layout vertical), ver L27 |

Pendências desta funcionalidade: L23, L24, L25, L26 e L27 no [README](README.md).
