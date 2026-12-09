import { Page, Locator } from '@playwright/test';

export class CatalogPage {
    readonly page: Page;
    readonly title: Locator;
    readonly roverItems: Locator;
    readonly roverModels: Locator;

    constructor(page: Page) {
        this.page = page;
        this.title = page.getByRole('heading', { name: 'Conheça nossa frota' });
        this.roverItems = page.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 2 }) });
        this.roverModels = page.getByRole('heading', { level: 2 });
    }

    async open() {
        await this.page.goto('/rovers', { waitUntil: 'networkidle' });
    }

    roverItem(model: string) {
        return this.roverItems.filter({ has: this.page.getByRole('heading', { name: model, exact: true }) });
    }

    roverLink(model: string) {
        return this.roverItem(model).getByRole('link');
    }

    async chooseRover(model: string) {
        await this.roverLink(model).click();
    }
}
