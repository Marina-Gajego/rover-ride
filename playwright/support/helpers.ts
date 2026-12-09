import { faker } from '@faker-js/faker';
import { Page } from '@playwright/test';
import { Customer } from './types';

function formatDate(date: Date) {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${date.getUTCFullYear()}`;
}

/* Data de nascimento (DD/MM/AAAA) de quem completa `age` anos hoje.
 * "Hoje" é a data em UTC, a mesma que o app usa para calcular a idade.
 * daysOffset desloca o aniversário: 1 = completa a idade amanhã, -1 = completou ontem. */
export function birthDateForAge(age: number, daysOffset = 0) {
    const date = new Date();
    date.setUTCFullYear(date.getUTCFullYear() - age);
    date.setUTCDate(date.getUTCDate() + daysOffset);
    return formatDate(date);
}

/* Converte DD/MM/AAAA para AAAA-MM-DD, formato da coluna date do banco. */
export function toIsoDate(birthDate: string) {
    const [day, month, year] = birthDate.split('/');
    return `${year}-${month}-${day}`;
}

/* Data e hora como o recibo mostra: DD/MM/AAAA HH:MM, em UTC (observado no app, ver lacuna L17). */
export function receiptDateTime(date: Date) {
    const iso = date.toISOString();
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)} ${iso.slice(11, 16)}`;
}

export function usd(value: number | string) {
    return `USD ${Number(value).toFixed(2)}`;
}

export function newPassport() {
    return 'QA' + faker.string.alphanumeric({ length: 8, casing: 'upper' });
}

export function newReservationCode() {
    return 'LR-' + faker.string.alphanumeric({ length: 6, casing: 'upper' });
}

export function validCustomer(overrides: Partial<Customer> = {}): Customer {
    return {
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        passport: newPassport(),
        birthDate: birthDateForAge(30),
        ...overrides,
    };
}

/* O Kiosk conta os segundos um a um; com o relógio do Playwright instalado,
 * avançamos segundo a segundo para cada contagem acontecer como na tela. */
export async function passSeconds(page: Page, seconds: number) {
    for (let i = 0; i < seconds; i++) {
        await page.clock.runFor(1000);
    }
}
