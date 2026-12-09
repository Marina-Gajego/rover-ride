import { Page, Locator } from '@playwright/test';

export class DaysPage {
    readonly page: Page;
    readonly title: Locator;
    readonly breakdown: Locator;
    readonly total: Locator;
    readonly continueLink: Locator;
    readonly backLink: Locator;
    readonly seeRoversLink: Locator;
    readonly backHomeLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.title = page.getByRole('heading', { level: 1 });
        this.seeRoversLink = page.getByRole('link', { name: 'Ver os rovers' });
        this.backHomeLink = page.getByRole('link', { name: 'Voltar ao início' });
        this.breakdown = page.getByTestId('order-breakdown');
        this.total = page.getByTestId('order-total');
        this.continueLink = page.getByRole('link', { name: 'Continuar' });
        this.backLink = page.getByRole('link', { name: 'Voltar' });
    }

    async open(roverCode: string) {
        await this.page.goto(`/rovers/${roverCode}`, { waitUntil: 'networkidle' });
    }

    option(days: number) {
        return this.page.getByRole('radio', { name: days === 1 ? '1 diária' : `${days} diárias` });
    }

    /* O radio fica escondido dentro do rótulo da opção; o toque é no rótulo. */
    async chooseDays(days: number) {
        await this.page.locator('label').filter({ has: this.option(days) }).click();
    }

    async continue() {
        await this.continueLink.click();
    }
}
