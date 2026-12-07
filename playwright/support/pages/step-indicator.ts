import { Page, Locator } from '@playwright/test';

/* Indicador das etapas da reserva no topo do Kiosk. */
export class StepIndicator {
    readonly page: Page;
    readonly steps: Locator;
    readonly currentStep: Locator;

    constructor(page: Page) {
        this.page = page;
        this.steps = page.getByRole('list', { name: 'Etapas da reserva' }).getByRole('listitem');
        this.currentStep = this.steps.and(page.locator('[aria-current="step"]'));
    }
}
