import { Page, Locator } from '@playwright/test';

export class LookupPage {
    readonly page: Page;
    readonly title: Locator;
    readonly queryInput: Locator;
    readonly searchButton: Locator;
    readonly alert: Locator;

    constructor(page: Page) {
        this.page = page;
        this.title = page.getByRole('heading', { name: 'Encontre sua reserva' });
        this.queryInput = page.getByRole('textbox', { name: 'Passaporte ou código da reserva' });
        this.searchButton = page.getByRole('button', { name: 'Buscar' });
        this.alert = page.getByRole('alert');
    }

    async open() {
        await this.page.goto('/lookup', { waitUntil: 'networkidle' });
    }

    async search(term: string) {
        await this.queryInput.fill(term);
        await this.searchButton.click();
    }
}
