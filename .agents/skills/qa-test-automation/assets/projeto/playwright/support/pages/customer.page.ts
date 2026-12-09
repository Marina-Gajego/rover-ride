import { Page, Locator } from '@playwright/test';
import { Customer } from '../types';

export class CustomerPage {
    readonly page: Page;
    readonly title: Locator;
    readonly summary: Locator;
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly passportInput: Locator;
    readonly birthDateInput: Locator;
    readonly confirmButton: Locator;
    readonly alert: Locator;

    constructor(page: Page) {
        this.page = page;
        this.title = page.getByRole('heading', { name: 'Seus dados' });
        this.summary = page.getByRole('region', { name: 'Sua locação' });
        this.nameInput = page.getByRole('textbox', { name: 'Nome completo' });
        this.emailInput = page.getByRole('textbox', { name: 'E-mail' });
        this.passportInput = page.getByRole('textbox', { name: 'Passaporte' });
        this.birthDateInput = page.getByRole('textbox', { name: 'Data de nascimento' });
        this.confirmButton = page.getByRole('button', { name: 'Confirmar reserva' });
        this.alert = page.getByRole('alert');
    }

    async open(roverCode: string, days = 1) {
        await this.page.goto(`/reservation/${roverCode}?days=${days}`, { waitUntil: 'networkidle' });
    }

    async fillCustomer(customer: Customer) {
        await this.nameInput.fill(customer.name);
        await this.emailInput.fill(customer.email);
        await this.passportInput.fill(customer.passport);
        await this.birthDateInput.fill(customer.birthDate);
    }

    async confirm() {
        await this.confirmButton.click();
    }
}
