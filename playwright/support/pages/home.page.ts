import { Page, Locator } from '@playwright/test';

export class HomePage {
    readonly page: Page;
    readonly slogan: Locator;
    readonly startRentalLink: Locator;
    readonly lookupLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.slogan = page.getByRole('heading', { name: 'A Lua é grande demais para ir a pé.' });
        this.startRentalLink = page.getByRole('link', { name: 'Quero alugar um Rover' });
        this.lookupLink = page.getByRole('link', { name: 'Consultar minha reserva' });
    }

    async open() {
        await this.page.goto('/', { waitUntil: 'networkidle' });
    }
}
