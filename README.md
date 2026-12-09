# rover-ride

![Testes E2E](https://github.com/marina-gajego/rover-ride/actions/workflows/tests.yml/badge.svg)

Suíte de testes E2E do Rover Ride (Kiosk de aluguel de rovers) com Playwright + TypeScript.

## Pré-requisitos

- Node.js 20.12 ou mais novo
- Yarn
- App do Rover Ride rodando (`yarn start` no pacote do aluno, em http://localhost:3000)

## Instalação

```bash
yarn install
npx playwright install chromium
cp .env.example .env   # preencha BASE_URL e DATABASE_URL
```

`DATABASE_URL` é a conexão **Session pooler** do Supabase do Rover Ride. O `.env` não vai para o Git.

O app testado (local ou Vercel) e o `DATABASE_URL` precisam apontar para o **mesmo** projeto Supabase, porque os testes preparam e conferem a massa direto no banco.

## Como rodar

```bash
npx playwright test               # suíte inteira
npx playwright test --grep @N06   # um item da cobertura mínima (@N01 a @N12, @B1 a @B3)
npx playwright test --list        # lista os testes sem executar
npx playwright show-report reports/html   # abre o relatório HTML da última execução
```

## Relatórios e evidências

- `reports/html/`: relatório HTML (abra com `yarn report`)
- `reports/junit.xml`: relatório JUnit
- Em toda falha, o trace e o screenshot ficam anexados ao teste no relatório HTML. Vídeo desligado.

## Regressão remota (Vercel)

O app também está publicado na Vercel (sandbox). Para rodar a suíte contra ele, troque o `BASE_URL`:

```bash
BASE_URL=https://rover-ride-eight.vercel.app npx playwright test
```

Não rode contra o sandbox enquanto o pipeline estiver rodando: as duas execuções usam o mesmo banco e disputariam os mesmos rovers.

## Testes contínuos (GitHub Actions)

O workflow `.github/workflows/tests.yml` roda a suíte contra o sandbox na Vercel:

- sob demanda (aba **Actions** → **Testes E2E** → **Run workflow**);
- todo dia às 09:00 (horário de Brasília);
- a cada push.

Configuração no repositório (**Settings** → **Secrets and variables** → **Actions**):

- variável `BASE_URL`: endereço do app na Vercel;
- segredo `DATABASE_URL`: conexão Session pooler do Supabase.

O relatório (`reports/`) é publicado como artefato `relatorio-playwright` em toda execução, inclusive quando falha.

> **Aviso:** o banco do Rover Ride fica no Supabase, no plano gratuito, que pausa o projeto depois de cerca de 7 dias sem uso. Se o pipeline falhar com o erro `tenant/user ... not found`, a causa é essa pausa, e não os testes. Para resolver, reative o projeto no Supabase (**Resume project**) e rode o workflow de novo.

## Documentação

- `docs/kiosk/`: especificação em Gherkin e lacunas do requisito
- `output/`: relatório e evidências da execução com IA (Playwright MCP)
- `docs/arquitetura.md`: estrutura da suíte
