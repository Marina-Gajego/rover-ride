# Especificação: Escolha das diárias

**Origem:** `docs/referencia/requirements.md` (RF-10 a RF-15 e regras 4.1 e 4.2)

**Funcionalidade:** Escolha das diárias  
**Como** cliente do Kiosk, **eu quero** conhecer o rover escolhido e definir 1, 2 ou 3 diárias, **para que** eu confira o total antes de informar meus dados.

## Regra: rover disponível

**Contexto:**  
**Dado** que eu selecionei um rover disponível com diária de USD 149,99

### Caminho principal

**Cenário:** Conhecer o rover selecionado  
*Regra de origem: RF-10*  
**Quando** eu abro a escolha das diárias  
**Então** eu vejo foto, modelo, descrição e ficha técnica do rover  
**E** a ficha técnica traz lugares, autonomia, tipo de cabine e velocidade máxima

**Cenário:** Ver o total de cada opção de diárias  
*Regra de origem: RF-11, regra 4.1*  
**Quando** eu abro a escolha das diárias  
**Então** eu vejo as opções de 1, 2 e 3 diárias com os totais de USD 149,99, USD 299,98 e USD 449,97

**Esquema do Cenário:** Atualizar o resumo financeiro conforme a quantidade  
*Regra de origem: RF-13, regra 4.1*  
**Quando** eu escolho <diárias> diária(s)  
**Então** o resumo financeiro mostra o total de USD <total>, com duas casas decimais

**Exemplos:**

| diárias | total | justificativa |
|---|---|---|
| 1 | 149,99 | Menor quantidade permitida |
| 2 | 299,98 | Valor intermediário |
| 3 | 449,97 | Maior quantidade permitida, centavos acumulados |

**Cenário:** Voltar ao catálogo  
*Regra de origem: RF-14*  
**Quando** eu escolho voltar  
**Então** eu retorno ao catálogo de rovers

**Cenário:** Continuar para o preenchimento dos dados  
*Regra de origem: RF-14*  
**Quando** eu escolho continuar  
**Então** eu avanço para o preenchimento dos meus dados

### Exceções e casos limite

**Esquema do Cenário:** Começar com 1 diária quando não há quantidade válida definida  
*Regra de origem: RF-12, regra 4.2*  
**Dado** que a quantidade de diárias definida é <quantidade>  
**Quando** eu abro a escolha das diárias  
**Então** a opção de 1 diária está escolhida  
**E** o resumo financeiro mostra o total de USD 149,99

**Exemplos:**

| quantidade | justificativa |
|---|---|
| nenhuma | Nenhuma escolha feita |
| 0 | Abaixo do mínimo de 1 diária |
| 4 | Acima do máximo de 3 diárias |

### Cenários baseados em hipótese

**Cenário:** Manter a quantidade escolhida ao voltar das etapas seguintes  
*Hipótese a validar: RF-12 só define 1 diária quando nenhuma opção válida foi definida, o que sugere que uma opção válida já escolhida é mantida (ver L7).*  
**Dado** que eu escolhi 3 diárias e avancei para os dados  
**Quando** eu volto para a escolha das diárias  
**Então** a opção de 3 diárias continua escolhida

## Regra: rover indisponível ou inexistente

**Cenário:** Rover que não está mais disponível  
*Regra de origem: RF-15*  
**Dado** que o rover que eu escolhi foi reservado por outra pessoa antes de eu abrir as diárias  
**Quando** eu abro a escolha das diárias desse rover  
**Então** eu sou informado de que o rover não está mais disponível  
**E** eu posso voltar ao catálogo ou ao início

**Cenário:** Rover que não existe  
*Regra de origem: RF-15*  
**Dado** que o rover que eu tento acessar não existe  
**Quando** eu abro a escolha das diárias desse rover  
**Então** eu sou informado de que o rover não existe  
**E** eu posso voltar ao catálogo ou ao início

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-10 | Conhecer o rover selecionado |
| RF-11 | Ver o total de cada opção de diárias |
| RF-12 | Começar com 1 diária quando não há quantidade válida definida; Manter a quantidade escolhida ao voltar das etapas seguintes (hipótese) |
| RF-13 | Atualizar o resumo financeiro conforme a quantidade |
| RF-14 | Voltar ao catálogo; Continuar para o preenchimento dos dados |
| RF-15 | Rover que não está mais disponível; Rover que não existe (mensagens e caminho em aberto, ver L5) |
| Regra 4.1 | Ver o total de cada opção de diárias; Atualizar o resumo financeiro conforme a quantidade |
| Regra 4.2 (diárias 1, 2 ou 3) | Começar com 1 diária quando não há quantidade válida definida (por onde chega um valor inválido, ver L6) |

Pendências desta funcionalidade: L4, L5, L6 e L7 no [README](README.md).
