import { Page, Locator } from '@playwright/test';

/* Aviso "Ainda está aí?" que aparece depois de 75 segundos sem interação. */
export class IdleDialog {
    readonly page: Page;
    readonly dialog: Locator;
    readonly continueButton: Locator;
    readonly restartButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.dialog = page.getByRole('alertdialog', { name: 'Ainda está aí?' });
        this.continueButton = this.dialog.getByRole('button', { name: 'Sim, continuar' });
        this.restartButton = this.dialog.getByRole('button', { name: 'Recomeçar' });
    }
}
