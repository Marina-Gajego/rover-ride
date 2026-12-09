# Arquitetura e Estrutura de Testes — Rover Ride

**Projeto:** rover-ride (testes E2E do Kiosk Rover Ride)  
**Stack:** Playwright, TypeScript, Kysely, PostgreSQL (Supabase), Faker  
**Referência:** arquitetura do Lunar Pass apresentada no curso, adaptada a um app com um único módulo (o Kiosk).

---

## 1. Princípios

1. **Fixture `{ app }` injetada pela extensão do `test`:** os testes não instanciam Page Objects. O `test` do Playwright é estendido em `playwright/support/index.ts` e entrega o objeto `app` com todas as páginas.
2. **Page Objects por tela:** cada tela do Kiosk tem a sua classe em `playwright/support/pages/`. Os Page Objects só guardam locators e ações; as asserções ficam nos specs.
3. **Massa de dados pelo banco:** as pré-condições (reserva confirmada, reserva cancelada, rover ocupado) são gravadas direto no banco com Kysely, e cada teste apaga o que criou.
4. **Locators semânticos:** prioridade para `getByRole` e `getByLabel`; `getByTestId` só quando a acessibilidade não basta. Sem XPath, sem subir no DOM e sem classes CSS.
5. **Testes independentes:** cada teste cria os próprios dados (passaporte exclusivo gerado com Faker), não depende de outro teste e roda sozinho com `--grep`.

---

## 2. Estrutura de diretórios

```plaintext
rover-ride/
├── .agents/
│   ├── prompts/                  # Prompts usados com a IA
│   └── skills/                   # Skills do curso (Gherkin, execução, automação)
├── docs/
│   ├── arquitetura.md            # Este documento
│   ├── kiosk/                    # Especificação em Gherkin (etapa 1)
│   └── referencia/               # requirements.md e schemas.md
├── output/                       # Relatório e evidências da execução com IA (etapa 2)
├── playwright/
│   ├── e2e/                      # Specs, um arquivo por funcionalidade
│   │   ├── catalogo.spec.ts
│   │   ├── consulta.spec.ts
│   │   ├── dados-e-confirmacao.spec.ts
│   │   ├── diarias.spec.ts
│   │   ├── inatividade.spec.ts
│   │   └── recibo.spec.ts
│   └── support/
│       ├── pages/                # Page Objects
│       │   ├── home.page.ts      # Tela inicial
│       │   ├── catalog.page.ts   # Catálogo de rovers
│       │   ├── days.page.ts      # Escolha das diárias
│       │   ├── customer.page.ts  # Seus dados e confirmação
│       │   ├── receipt.page.ts   # Recibo (confirmação e consulta)
│       │   ├── lookup.page.ts    # Consulta de reserva
│       │   ├── idle-dialog.ts    # Aviso "Ainda está aí?"
│       │   └── step-indicator.ts # Etapas da reserva no topo do Kiosk
│       ├── db.ts                 # Conexão Kysely e funções de massa
│       ├── helpers.ts            # Datas, Faker, valores e relógio
│       ├── index.ts              # Extensão do test com { app } e createCustomer
│       └── types.ts              # Tipos do banco e do cliente
├── .env.example
├── playwright.config.ts
└── README.md
```

O Lunar Pass tinha dois módulos (Mission Control e Storefront) e por isso agrupava a fixture por módulo (`app.mission`, `app.store`). O Rover Ride tem só o Kiosk, então o `app` é plano: `app.catalogPage`, `app.customerPage` etc.

---

## 3. Camadas

### 3.1. Fixture (`playwright/support/index.ts`)

```typescript
const createApp = (page: Page) => ({
    homePage: new HomePage(page),
    catalogPage: new CatalogPage(page),
    daysPage: new DaysPage(page),
    customerPage: new CustomerPage(page),
    receiptPage: new ReceiptPage(page),
    lookupPage: new LookupPage(page),
    idleDialog: new IdleDialog(page),
    stepIndicator: new StepIndicator(page),
});
```

Além do `app`, a extensão entrega `createCustomer`, no mesmo formato do `createMission` do Lunar Pass: gera um cliente com Faker (nome, e-mail, passaporte exclusivo e 30 anos) e, no fim do teste, apaga todas as reservas desse passaporte, tenham sido criadas pela tela ou pelo banco.

Os specs importam `{ test, expect }` de `../support`.

### 3.2. Page Objects (`playwright/support/pages/`)

Ordem de locators:

1. `getByRole` para botões, links, títulos, campos, alertas e diálogos;
2. `getByLabel` para campos associados a rótulos;
3. `getByTestId` quando a tela não tem nome acessível próprio (ex.: `order-total` e `order-breakdown` na escolha das diárias).

Navegação: os métodos `open()` usam `goto(caminho, { waitUntil: 'networkidle' })`. O app é renderizado no servidor e só passa a responder depois que o JavaScript carrega (hidratação). Sem essa espera, um teste rápido pode preencher e confirmar antes disso: o formulário é enviado pelo navegador, a página recarrega e os campos voltam vazios. Isso apareceu na execução contra a Vercel, que é mais lenta que o localhost. A espera é por evento, não por tempo fixo. A documentação do Playwright desaconselha o `networkidle` em geral, mas a tela do Kiosk não tem nenhum sinal visível de que terminou de carregar (o HTML do servidor e o da página carregada são iguais). Depois do `open()`, as navegações por clique já acontecem com a página carregada.

Caso particular: nas diárias, o `radio` fica escondido dentro do rótulo da opção, que recebe o toque. O `DaysPage` clica no `label` que contém o radio (`locator('label').filter({ has: radio })`), sem subir no DOM.

### 3.3. Banco de dados (`playwright/support/db.ts`)

Kysely com `pg` Pool e `CamelCasePlugin`, lendo `DATABASE_URL` do ambiente. As funções seguem o `schemas.md`:

- **`// ---- rovers ----`**: `selectRovers` (catálogo na ordem do RF-05) e `findAvailableRover` (primeiro rover sem reserva confirmada).
- **`// ---- orders ----`**: `insertOrder` (grava uma reserva confirmada ou cancelada, como se outra pessoa tivesse reservado), `selectOrdersByPassport` e `deleteOrdersByPassport`.

Os testes só criam e apagam reservas (`orders`). O catálogo de rovers nunca é alterado.

### 3.4. Helpers (`playwright/support/helpers.ts`)

- `birthDateForAge(age, daysOffset)`: data de nascimento (DD/MM/AAAA) de quem completa `age` anos hoje; `daysOffset = 1` é quem completa amanhã (usado no limite da idade mínima, N06). "Hoje" é a data em UTC, porque é assim que o app calcula a idade; com a data local, o N06 falharia à noite no Brasil (depois das 21:00 o UTC já está no dia seguinte).
- `validCustomer`, `newPassport`, `newReservationCode`: dados dinâmicos com Faker.
- `usd(valor)`: formato dos valores na tela (`USD 50.00`).
- `passSeconds(page, n)`: avança o relógio do Playwright segundo a segundo (ver 3.6).

### 3.5. Specs (`playwright/e2e/`)

Um arquivo por funcionalidade de `docs/kiosk/`, estrutura Arrange-Act-Assert com `test.step` em português. A tag da cobertura mínima fica no título (`@N01` a `@N12`, bônus `@B1` a `@B3`) para rodar com `npx playwright test --grep @N06`.

Além da cobertura mínima, a suíte automatiza outros cenários de `docs/kiosk/` que usam a mesma base (campos obrigatórios, resumo antes da confirmação, reserva cancelada, rover indisponível ou inexistente nas diárias, concluir, nova busca, retomar durante a contagem, tela inicial sem contagem e progresso das etapas). Esses testes levam o nome do cenário no título, sem tag.

### 3.6. Relógio controlado (bônus B1 e B2)

Os bônus de inatividade usam `page.clock.install()` antes de abrir a tela, sem esperar 75 ou 60 segundos de verdade:

- `page.clock.fastForward(75_000)` dispara o aviso "Ainda está aí?".
- As contagens visíveis (15 s do aviso e 60 s do recibo) são decrementadas segundo a segundo pela tela. Por isso o `passSeconds` avança 1 segundo por vez com `page.clock.runFor(1000)`.

---

## 4. Execução (`playwright.config.ts`)

- `testDir: './playwright/e2e'`, projeto único `kiosk` (Desktop Chrome).
- `baseURL` vem de `BASE_URL` (padrão `http://localhost:3000`) e o `.env` é lido com `process.loadEnvFile()` (Node 20.12+).
- **`workers: 1`**: os testes compartilham o catálogo fixo de 10 rovers, e o banco só aceita uma reserva confirmada por rover. Com mais de um worker, dois testes poderiam escolher o mesmo rover disponível ao mesmo tempo. A suíte roda um teste por vez, e cada teste continua independente.
- `retries: 0`: nenhum teste depende de nova tentativa para passar.
- **Relatórios** em `reports/`: HTML (`reports/html`) e JUnit (`reports/junit.xml`), além do `list` no terminal.
- **Evidências:** `trace: 'retain-on-failure'` e `screenshot: 'only-on-failure'` guardam trace e screenshot em toda falha (com `retries: 0`, o `on-first-retry` nunca geraria trace). `video: 'off'`.

```bash
npx playwright test              # suíte inteira
npx playwright test --grep @N06  # um item da cobertura
npx playwright test --list       # lista sem executar
```

---

## 5. Isolamento de dados

1. Cada teste usa passaporte exclusivo (`QA` + 8 caracteres do Faker) e código de reserva gerado (`LR-` + 6 caracteres).
2. O teste escolhe o rover pelo banco (`findAvailableRover`), nunca por posição fixa.
3. A única asserção por contagem total é a do N01, que o desafio pede ("os 10 rovers"), e a ordem esperada vem do próprio banco.
4. A limpeza acontece no teardown do `createCustomer`, mesmo quando o teste falha.
