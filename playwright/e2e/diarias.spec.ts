import { test, expect } from '../support';
import * as db from '../support/db';
import { usd } from '../support/helpers';

test('Conferir o total para 1, 2 e 3 diárias, com 1 diária como escolha inicial @N03', async ({ app }) => {
    const rover = await test.step('Escolher um rover disponível', async () => {
        return db.findAvailableRover();
    });
    const dailyRate = Number(rover.dailyRate);

    await test.step('Abrir a escolha das diárias do rover', async () => {
        await app.daysPage.open(rover.code);
    });

    await test.step('Validar que 1 diária é a escolha inicial', async () => {
        await expect(app.daysPage.option(1)).toBeChecked();
        await expect(app.daysPage.total).toContainText(usd(dailyRate));
    });

    await test.step('Validar o total de cada opção', async () => {
        await expect(app.daysPage.option(1)).toHaveAccessibleName(`1 diária ${usd(dailyRate)}`);
        await expect(app.daysPage.option(2)).toHaveAccessibleName(`2 diárias ${usd(dailyRate * 2)}`);
        await expect(app.daysPage.option(3)).toHaveAccessibleName(`3 diárias ${usd(dailyRate * 3)}`);
    });

    for (const days of [2, 3, 1]) {
        await test.step(`Escolher ${days} diária(s) e validar o resumo`, async () => {
            await app.daysPage.chooseDays(days);
            await expect(app.daysPage.option(days)).toBeChecked();
            await expect(app.daysPage.breakdown).toHaveText(`${usd(dailyRate)} × ${days} ${days === 1 ? 'diária' : 'diárias'}`);
            await expect(app.daysPage.total).toContainText(usd(dailyRate * days));
        });
    }
});

test('Rover que não está mais disponível', async ({ app, createCustomer }) => {
    const rover = await test.step('Outra pessoa reserva o rover antes de eu abrir as diárias', async () => {
        const availableRover = await db.findAvailableRover();
        await db.insertOrder({ roverId: availableRover.id, dailyRate: availableRover.dailyRate, customer: createCustomer() });
        return availableRover;
    });

    await test.step('Abrir a escolha das diárias desse rover', async () => {
        await app.daysPage.open(rover.code);
    });

    await test.step('Validar o aviso e as opções de voltar ao catálogo ou ao início', async () => {
        await expect(app.daysPage.title).toHaveText(`${rover.model} indisponível`);
        await expect(app.daysPage.seeRoversLink).toBeVisible();
        await expect(app.daysPage.backHomeLink).toBeVisible();
    });
});

test('Rover que não existe', async ({ app }) => {
    await test.step('Abrir a escolha das diárias de um código de rover que não existe', async () => {
        await app.daysPage.open('RVR-99999');
    });

    await test.step('Validar o aviso e as opções de voltar ao catálogo ou ao início', async () => {
        await expect(app.daysPage.title).toHaveText('Rover não encontrado');
        await expect(app.daysPage.seeRoversLink).toBeVisible();
        await expect(app.daysPage.backHomeLink).toBeVisible();
    });
});
