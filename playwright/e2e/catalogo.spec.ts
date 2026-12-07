import { test, expect } from '../support';
import * as db from '../support/db';
import { usd } from '../support/helpers';

test('Ver os 10 rovers em ordem crescente de valor da diária @N01', async ({ app }) => {
    const rovers = await test.step('Buscar no banco o catálogo na ordem de diária e código', async () => {
        return db.selectRovers();
    });

    await test.step('Abrir o catálogo', async () => {
        await app.catalogPage.open();
        await expect(app.catalogPage.title).toBeVisible();
    });

    await test.step('Validar que o catálogo mostra os 10 rovers na ordem crescente de diária', async () => {
        expect(rovers).toHaveLength(10);
        await expect(app.catalogPage.roverModels).toHaveText(rovers.map(rover => rover.model));
    });
});

test('Rover com reserva confirmada aparece como indisponível @N02', async ({ app, page, createCustomer }) => {
    const rover = await test.step('Gravar no banco uma reserva confirmada para um rover disponível', async () => {
        const availableRover = await db.findAvailableRover();
        await db.insertOrder({ roverId: availableRover.id, dailyRate: availableRover.dailyRate, customer: createCustomer() });
        return availableRover;
    });

    await test.step('Abrir o catálogo', async () => {
        await app.catalogPage.open();
    });

    await test.step('Validar que o rover continua visível como "Indisponível" e sem preço', async () => {
        const item = app.catalogPage.roverItem(rover.model);
        await expect(item).toBeVisible();
        await expect(item).toContainText('Indisponível');
        await expect(item).not.toContainText('USD');
    });

    await test.step('Validar que o rover não pode ser escolhido', async () => {
        await expect(app.catalogPage.roverLink(rover.model)).toHaveCount(0);
        await app.catalogPage.roverItem(rover.model).click();
        await expect(page).toHaveURL(/\/rovers$/);
    });
});

test('Rover fica indisponível no catálogo depois da reserva @N05', async ({ app, createCustomer }) => {
    const rover = await test.step('Escolher um rover disponível', async () => {
        return db.findAvailableRover();
    });

    await test.step('Reservar o rover pelo Kiosk', async () => {
        await app.daysPage.open(rover.code);
        await app.daysPage.continue();
        await app.customerPage.fillCustomer(createCustomer());
        await app.customerPage.confirm();
        await expect(app.receiptPage.confirmedTitle).toBeVisible();
    });

    await test.step('Voltar ao catálogo', async () => {
        await app.receiptPage.finishLink.click();
        await app.homePage.startRentalLink.click();
    });

    await test.step('Validar que o rover reservado aparece como "Indisponível"', async () => {
        const item = app.catalogPage.roverItem(rover.model);
        await expect(item).toContainText('Indisponível');
        await expect(item).not.toContainText('USD');
        await expect(app.catalogPage.roverLink(rover.model)).toHaveCount(0);
    });
});

test('Reserva cancelada deixa de ocupar o rover', async ({ app, createCustomer }) => {
    const rover = await test.step('Gravar no banco uma reserva cancelada para um rover disponível', async () => {
        const availableRover = await db.findAvailableRover();
        await db.insertOrder({ roverId: availableRover.id, dailyRate: availableRover.dailyRate, customer: createCustomer(), status: 'cancelled' });
        return availableRover;
    });

    await test.step('Abrir o catálogo', async () => {
        await app.catalogPage.open();
    });

    await test.step('Validar que o rover mostra o valor da diária e pode ser escolhido', async () => {
        const item = app.catalogPage.roverItem(rover.model);
        await expect(item).not.toContainText('Indisponível');
        await expect(item).toContainText(usd(rover.dailyRate));
        await app.catalogPage.chooseRover(rover.model);
        await expect(app.daysPage.title).toHaveText(rover.model);
    });
});
