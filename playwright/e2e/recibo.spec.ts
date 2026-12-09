import { test, expect } from '../support';
import * as db from '../support/db';
import { passSeconds, receiptDateTime, toIsoDate, usd } from '../support/helpers';

test('Deve mostrar o recibo completo da reserva confirmada @N04', async ({ app, createCustomer }) => {
    const customer = createCustomer({ passport: 'qa' + Date.now() });
    const rover = await test.step('Escolher um rover disponível', async () => {
        return db.findAvailableRover();
    });

    await test.step('Reservar o rover por 2 diárias', async () => {
        await app.daysPage.open(rover.code);
        await app.daysPage.chooseDays(2);
        await app.daysPage.continue();
        await app.customerPage.fillCustomer(customer);
        await app.customerPage.confirm();
    });

    await test.step('Validar a confirmação', async () => {
        await expect(app.receiptPage.confirmedTitle).toBeVisible();
    });

    const [order] = await test.step('Buscar no banco a reserva gravada', async () => {
        return db.selectOrdersByPassport(customer.passport);
    });

    await test.step('Validar data e hora, código da reserva e rover', async () => {
        await expect(app.receiptPage.text(receiptDateTime(order.createdAt))).toBeVisible();
        await expect(app.receiptPage.reservationCode()).toHaveText(order.reservationCode);
        await expect(app.receiptPage.text(rover.model)).toBeVisible();
        await expect(app.receiptPage.text(rover.code)).toBeVisible();
    });

    await test.step('Validar diárias, valores e forma de pagamento', async () => {
        await expect(app.receiptPage.text(`2 diárias × ${usd(rover.dailyRate)}`)).toBeVisible();
        await expect(app.receiptPage.receipt).toContainText(`TOTAL${usd(Number(rover.dailyRate) * 2)}`);
        await expect(app.receiptPage.text('Pagamento na retirada')).toBeVisible();
        await expect(app.receiptPage.text('Apresente este código na retirada.')).toBeVisible();
    });

    await test.step('Validar o piloto com o passaporte em maiúsculas', async () => {
        await expect(app.receiptPage.text('Piloto')).toBeVisible();
        await expect(app.receiptPage.text(customer.name)).toBeVisible();
        await expect(app.receiptPage.text(customer.passport.toUpperCase())).toBeVisible();
    });

    await test.step('Validar que o recibo não mostra e-mail nem data de nascimento', async () => {
        await expect(app.receiptPage.receipt).not.toContainText(customer.email);
        await expect(app.receiptPage.receipt).not.toContainText(/e-mail/i);
        await expect(app.receiptPage.receipt).not.toContainText(customer.birthDate);
        await expect(app.receiptPage.receipt).not.toContainText(toIsoDate(customer.birthDate));
        await expect(app.receiptPage.receipt).not.toContainText(/nascimento/i);
    });
});

test('Deve voltar sozinho ao início 60 segundos depois do recibo @B2', async ({ app, page, createCustomer }) => {
    await test.step('Instalar o relógio controlado pelo teste', async () => {
        await page.clock.install();
    });

    await test.step('Confirmar uma reserva', async () => {
        const rover = await db.findAvailableRover();
        await app.customerPage.open(rover.code);
        await app.customerPage.fillCustomer(createCustomer());
        await app.customerPage.confirm();
        await expect(app.receiptPage.confirmedTitle).toBeVisible();
    });

    await test.step('Validar que o recibo continua na tela aos 59 segundos', async () => {
        await passSeconds(page, 59);
        await expect(app.receiptPage.confirmedTitle).toBeVisible();
    });

    await test.step('Validar que aos 60 segundos o Kiosk volta ao início', async () => {
        await passSeconds(page, 1);
        await expect(app.homePage.slogan).toBeVisible();
        await expect(page).toHaveURL(/\/$/);
    });
});

test('Concluir o atendimento', async ({ app, page, createCustomer }) => {
    await test.step('Confirmar uma reserva', async () => {
        const rover = await db.findAvailableRover();
        await app.customerPage.open(rover.code);
        await app.customerPage.fillCustomer(createCustomer());
        await app.customerPage.confirm();
        await expect(app.receiptPage.confirmedTitle).toBeVisible();
    });

    await test.step('Validar que o recibo não oferece "Recomeçar"', async () => {
        await expect(app.receiptPage.restartLink).not.toBeVisible();
    });

    await test.step('Concluir o atendimento pelo recibo', async () => {
        await app.receiptPage.finishLink.click();
    });

    await test.step('Validar a volta à tela inicial', async () => {
        await expect(app.homePage.slogan).toBeVisible();
        await expect(page).toHaveURL(/\/$/);
    });
});
