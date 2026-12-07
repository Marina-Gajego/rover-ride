import { test, expect } from '../support';
import * as db from '../support/db';
import { passSeconds } from '../support/helpers';

test('Deve perguntar "Ainda está aí?" após 75 s sem toque e voltar ao início após mais 15 s @B1', async ({ app, page, createCustomer }) => {
    const customer = createCustomer();

    await test.step('Instalar o relógio controlado pelo teste', async () => {
        await page.clock.install();
    });

    await test.step('Preencher parte dos dados de um rover disponível', async () => {
        const rover = await db.findAvailableRover();
        await app.customerPage.open(rover.code);
        await app.customerPage.nameInput.fill(customer.name);
    });

    await test.step('Validar que aos 74 segundos sem toque o aviso ainda não aparece', async () => {
        await page.clock.fastForward(74_000);
        await expect(app.idleDialog.dialog).not.toBeVisible();
    });

    await test.step('Validar que aos 75 segundos aparece "Ainda está aí?" com a contagem de 15 s', async () => {
        await page.clock.fastForward(1_000);
        await expect(app.idleDialog.dialog).toBeVisible();
        await expect(app.idleDialog.dialog).toContainText('Recomeçando em 15 s');
    });

    await test.step('Validar que sem resposta em 15 segundos o Kiosk volta ao início', async () => {
        await passSeconds(page, 15);
        await expect(app.homePage.slogan).toBeVisible();
        await expect(page).toHaveURL(/\/$/);
    });

    await test.step('Validar que os dados preenchidos foram descartados', async () => {
        await app.homePage.startRentalLink.click();
        const rover = await db.findAvailableRover();
        await app.catalogPage.chooseRover(rover.model);
        await app.daysPage.continue();
        await expect(app.customerPage.nameInput).toHaveValue('');
    });
});

test('Retomar o atendimento durante a contagem', async ({ app, page, createCustomer }) => {
    const customer = createCustomer();

    await test.step('Instalar o relógio controlado pelo teste', async () => {
        await page.clock.install();
    });

    await test.step('Preencher parte dos dados e ficar 75 segundos sem toque', async () => {
        const rover = await db.findAvailableRover();
        await app.customerPage.open(rover.code);
        await app.customerPage.nameInput.fill(customer.name);
        await page.clock.fastForward(75_000);
        await expect(app.idleDialog.dialog).toBeVisible();
    });

    await test.step('Retomar o atendimento antes de a contagem terminar', async () => {
        await passSeconds(page, 5);
        await app.idleDialog.continueButton.click();
    });

    await test.step('Validar que continuo na mesma etapa com os dados preenchidos', async () => {
        await expect(app.idleDialog.dialog).not.toBeVisible();
        await expect(app.customerPage.title).toBeVisible();
        await expect(app.customerPage.nameInput).toHaveValue(customer.name);
    });
});

test('Não aplicar a contagem de inatividade à tela inicial', async ({ app, page }) => {
    await test.step('Instalar o relógio e abrir a tela inicial', async () => {
        await page.clock.install();
        await app.homePage.open();
        await expect(app.homePage.slogan).toBeVisible();
    });

    await test.step('Ficar mais de 75 segundos sem toque', async () => {
        await page.clock.fastForward(90_000);
    });

    await test.step('Validar que a pergunta "Ainda está aí?" não aparece', async () => {
        await expect(app.idleDialog.dialog).not.toBeVisible();
        await expect(app.homePage.slogan).toBeVisible();
    });
});

test('Acompanhar o progresso da reserva', async ({ app, createCustomer }) => {
    const rover = await db.findAvailableRover();
    const steps = ['1. Rover', '2. Diárias', '3. Seus dados', '4. Recibo'];

    await test.step('Etapa Rover', async () => {
        await app.catalogPage.open();
        await expect(app.stepIndicator.steps).toHaveText(steps);
        await expect(app.stepIndicator.currentStep).toHaveText('1. Rover');
    });

    await test.step('Etapa Diárias', async () => {
        await app.catalogPage.chooseRover(rover.model);
        await expect(app.stepIndicator.currentStep).toHaveText('2. Diárias');
    });

    await test.step('Etapa Seus dados', async () => {
        await app.daysPage.continue();
        await expect(app.stepIndicator.currentStep).toHaveText('3. Seus dados');
    });

    await test.step('Etapa Recibo', async () => {
        await app.customerPage.fillCustomer(createCustomer());
        await app.customerPage.confirm();
        await expect(app.receiptPage.confirmedTitle).toBeVisible();
        await expect(app.stepIndicator.steps).toHaveText(steps);
        await expect(app.stepIndicator.currentStep).toHaveText('4. Recibo');
    });
});
