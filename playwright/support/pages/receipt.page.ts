import { Page, Locator } from '@playwright/test';

/* Recibo usado na confirmação ("Reserva confirmada!") e na consulta ("Sua reserva"). */
export class ReceiptPage {
    readonly page: Page;
    readonly confirmedTitle: Locator;
    readonly lookupTitle: Locator;
    readonly receipt: Locator;
    readonly finishLink: Locator;
    readonly restartLink: Locator;
    readonly newSearchButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.confirmedTitle = page.getByRole('heading', { name: 'Reserva confirmada!', exact: true });
        this.lookupTitle = page.getByRole('heading', { name: 'Sua reserva', exact: true });
        this.receipt = page.getByRole('article', { name: 'Recibo da reserva' });
        this.finishLink = page.getByRole('link', { name: 'Concluir' });
        this.restartLink = page.getByRole('link', { name: 'Recomeçar' });
        this.newSearchButton = page.getByRole('button', { name: 'Nova busca' });
    }

    text(value: string) {
        return this.receipt.getByText(value, { exact: true });
    }

    reservationCode() {
        return this.receipt.getByText(/^LR-[A-Z0-9]{6}$/);
    }
}
