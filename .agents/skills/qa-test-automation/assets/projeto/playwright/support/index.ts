import { test as base, expect, Page } from '@playwright/test';

import { HomePage } from './pages/home.page';
import { CatalogPage } from './pages/catalog.page';
import { DaysPage } from './pages/days.page';
import { CustomerPage } from './pages/customer.page';
import { ReceiptPage } from './pages/receipt.page';
import { LookupPage } from './pages/lookup.page';
import { IdleDialog } from './pages/idle-dialog';
import { StepIndicator } from './pages/step-indicator';

import { Customer } from './types';
import { validCustomer } from './helpers';
import { deleteOrdersByPassport } from './db';

const createApp = (page: Page) => ({
    homePage: new HomePage(page),
    catalogPage: new CatalogPage(page),
    daysPage: new DaysPage(page),
    customerPage: new CustomerPage(page),
    receiptPage: new ReceiptPage(page),
    lookupPage: new LookupPage(page),
    idleDialog: new IdleDialog(page),
    stepIndicator: new StepIndicator(page),
});

type App = ReturnType<typeof createApp>;

type Fixtures = {
    app: App;
    createCustomer: (overrides?: Partial<Customer>) => Customer;
};

export const test = base.extend<Fixtures>({
    app: async ({ page }, use) => {
        await use(createApp(page));
    },
    /* Gera clientes com passaporte exclusivo e, no fim do teste, apaga todas as
     * reservas desses passaportes (criadas pela tela ou direto no banco). */
    createCustomer: async ({}, use) => {
        const created: Customer[] = [];
        await use((overrides = {}) => {
            const customer = validCustomer(overrides);
            created.push(customer);
            return customer;
        });
        for (const customer of created) {
            await deleteOrdersByPassport(customer.passport);
        }
    },
});

export { expect };
