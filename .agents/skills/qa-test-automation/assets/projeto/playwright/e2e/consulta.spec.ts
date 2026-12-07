import { test, expect } from '../support';
import * as db from '../support/db';

test.describe('Consulta de reserva', () => {
    test.beforeEach(async ({ app }) => {
        await app.lookupPage.open();
        await expect(app.lookupPage.title).toBeVisible();
    });

    test('Deve encontrar a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas @N10', async ({ app, createCustomer }) => {
        const customer = createCustomer();
        const order = await test.step('Gravar no banco uma reserva confirmada', async () => {
            const rover = await db.findAvailableRover();
            return db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer });
        });

        const terms = [
            order.reservationCode,
            customer.passport,
            order.reservationCode.toLowerCase(),
            customer.passport.toLowerCase(),
            `  ${order.reservationCode}  `,
            `  ${customer.passport.toLowerCase()}  `,
        ];

        for (const term of terms) {
            await test.step(`Consultar por "${term}"`, async () => {
                await app.lookupPage.open();
                await app.lookupPage.search(term);
                await expect(app.receiptPage.lookupTitle).toBeVisible();
                await expect(app.receiptPage.reservationCode()).toHaveText(order.reservationCode);
                await expect(app.receiptPage.text(customer.passport)).toBeVisible();
            });
        }
    });

    test('Não deve encontrar reserva cancelada @N11', async ({ app, createCustomer }) => {
        const customer = createCustomer();
        const order = await test.step('Gravar no banco uma reserva cancelada', async () => {
            const rover = await db.findAvailableRover();
            return db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer, status: 'cancelled' });
        });

        for (const term of [order.reservationCode, customer.passport]) {
            await test.step(`Consultar por "${term}"`, async () => {
                await app.lookupPage.open();
                await app.lookupPage.search(term);
                await expect(app.lookupPage.alert).toHaveText('Nenhuma reserva encontrada');
                await expect(app.receiptPage.lookupTitle).not.toBeVisible();
            });
        }
    });

    test('Não deve encontrar reserva com valor parcial @N11', async ({ app, createCustomer }) => {
        const customer = createCustomer();
        const order = await test.step('Gravar no banco uma reserva confirmada', async () => {
            const rover = await db.findAvailableRover();
            return db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer });
        });

        const terms = [
            order.reservationCode.slice(0, -1),
            customer.passport.slice(0, -1),
            customer.passport + '1',
        ];

        for (const term of terms) {
            await test.step(`Consultar por "${term}"`, async () => {
                await app.lookupPage.open();
                await app.lookupPage.search(term);
                await expect(app.lookupPage.alert).toHaveText('Nenhuma reserva encontrada');
                await expect(app.receiptPage.lookupTitle).not.toBeVisible();
            });
        }
    });

    test('Deve exigir o preenchimento do campo de busca @N12', async ({ app, page }) => {
        await test.step('Buscar sem informar nenhum termo', async () => {
            await app.lookupPage.searchButton.click();
        });

        await test.step('Validar que o campo é obrigatório e nenhuma busca é feita', async () => {
            await expect(app.lookupPage.alert).toHaveText('Informe o passaporte ou o código da reserva');
            await expect(app.lookupPage.queryInput).toHaveAttribute('aria-invalid', 'true');
            await expect(page).toHaveURL(/\/lookup$/);
        });
    });

    test('Código da reserva tem prioridade sobre o passaporte @B3', async ({ app, createCustomer }) => {
        const orderA = await test.step('Gravar a reserva A, cujo código será o termo da busca', async () => {
            const rover = await db.findAvailableRover();
            return db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer: createCustomer() });
        });

        const customerB = createCustomer({ passport: orderA.reservationCode });
        await test.step('Gravar a reserva B, com passaporte igual ao código da reserva A', async () => {
            const rover = await db.findAvailableRover();
            await db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer: customerB });
        });

        await test.step('Consultar pelo termo comum às duas reservas', async () => {
            await app.lookupPage.search(orderA.reservationCode);
        });

        await test.step('Validar que a reserva apresentada é a A', async () => {
            await expect(app.receiptPage.lookupTitle).toBeVisible();
            await expect(app.receiptPage.reservationCode()).toHaveText(orderA.reservationCode);
            await expect(app.receiptPage.text(orderA.customerName)).toBeVisible();
            await expect(app.receiptPage.text(customerB.name)).not.toBeVisible();
        });
    });
});

test.describe('Depois da consulta', () => {
    test.beforeEach(async ({ app, createCustomer }) => {
        const rover = await db.findAvailableRover();
        const order = await db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer: createCustomer() });
        await app.lookupPage.open();
        await app.lookupPage.search(order.reservationCode);
        await expect(app.receiptPage.lookupTitle).toBeVisible();
    });

    test('Fazer uma nova busca', async ({ app }) => {
        await test.step('Escolher fazer uma nova busca', async () => {
            await app.receiptPage.newSearchButton.click();
        });

        await test.step('Validar que posso informar outro passaporte ou código', async () => {
            await expect(app.lookupPage.title).toBeVisible();
            await expect(app.lookupPage.queryInput).toBeEditable();
        });
    });

    test('Encerrar o atendimento depois da consulta', async ({ app, page }) => {
        await test.step('Escolher encerrar o atendimento', async () => {
            await app.receiptPage.finishLink.click();
        });

        await test.step('Validar a volta à tela inicial', async () => {
            await expect(app.homePage.slogan).toBeVisible();
            await expect(page).toHaveURL(/\/$/);
        });
    });
});
