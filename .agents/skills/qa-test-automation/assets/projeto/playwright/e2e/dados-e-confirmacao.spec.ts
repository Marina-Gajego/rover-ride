import { test, expect } from '../support';
import * as db from '../support/db';
import { faker } from '@faker-js/faker';
import { birthDateForAge, usd } from '../support/helpers';
import { Customer } from '../support/types';

test.describe('Idade mínima', () => {
    test('Deve confirmar a reserva de cliente que completa 18 anos hoje @N06', async ({ app, createCustomer }) => {
        const customer = createCustomer({ birthDate: birthDateForAge(18) });

        await test.step('Abrir os dados de um rover disponível', async () => {
            const rover = await db.findAvailableRover();
            await app.customerPage.open(rover.code);
        });

        await test.step('Confirmar com a data de nascimento de quem completa 18 anos hoje', async () => {
            await app.customerPage.fillCustomer(customer);
            await app.customerPage.confirm();
        });

        await test.step('Validar que a reserva foi confirmada', async () => {
            await expect(app.receiptPage.confirmedTitle).toBeVisible();
            expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(1);
        });
    });

    test('Deve recusar cliente que completa 18 anos amanhã @N06', async ({ app, createCustomer }) => {
        const customer = createCustomer({ birthDate: birthDateForAge(18, 1) });

        await test.step('Abrir os dados de um rover disponível', async () => {
            const rover = await db.findAvailableRover();
            await app.customerPage.open(rover.code);
        });

        await test.step('Confirmar com a data de nascimento de quem completa 18 anos amanhã', async () => {
            await app.customerPage.fillCustomer(customer);
            await app.customerPage.confirm();
        });

        await test.step('Validar a recusa com a mensagem de idade mínima', async () => {
            await expect(app.customerPage.alert).toHaveText('O piloto precisa ter 18 anos ou mais.');
            await expect(app.customerPage.birthDateInput).toHaveValue(customer.birthDate);
            await expect(app.receiptPage.confirmedTitle).not.toBeVisible();
            expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(0);
        });
    });
});

test.describe('Validação dos campos com valores-limite', () => {
    const validCases: { title: string; data: Partial<Customer> }[] = [
        { title: 'nome com 3 caracteres', data: { name: 'Ana' } },
        { title: 'nome com 120 caracteres', data: { name: 'A'.repeat(120) } },
        { title: 'passaporte com 5 caracteres', data: { passport: faker.string.alphanumeric({ length: 5, casing: 'upper' }) } },
        { title: 'passaporte com 30 caracteres', data: { passport: 'QA' + Date.now().toString().padStart(28, '7') } },
    ];

    for (const { title, data } of validCases) {
        test(`Deve confirmar a reserva com ${title} @N07`, async ({ app, createCustomer }) => {
            const customer = createCustomer(data);

            await test.step('Abrir os dados de um rover disponível', async () => {
                const rover = await db.findAvailableRover();
                await app.customerPage.open(rover.code);
            });

            await test.step(`Confirmar com ${title}`, async () => {
                await app.customerPage.fillCustomer(customer);
                await app.customerPage.confirm();
            });

            await test.step('Validar que a reserva foi confirmada', async () => {
                await expect(app.receiptPage.confirmedTitle).toBeVisible();
                expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(1);
            });
        });
    }

    const invalidCases: { title: string; data: Partial<Customer>; field: keyof Customer; message: string }[] = [
        { title: 'nome com 2 caracteres', data: { name: 'Al' }, field: 'name', message: 'O nome deve ter pelo menos 3 caracteres' },
        { title: 'nome com 121 caracteres', data: { name: 'A'.repeat(121) }, field: 'name', message: 'O nome deve ter no máximo 120 caracteres' },
        { title: 'passaporte com 4 caracteres', data: { passport: 'QA12' }, field: 'passport', message: 'O passaporte deve ter pelo menos 5 caracteres' },
        { title: 'passaporte com 31 caracteres', data: { passport: 'QA' + '9'.repeat(29) }, field: 'passport', message: 'O passaporte deve ter no máximo 30 caracteres' },
        { title: 'e-mail inválido', data: { email: 'joao.exemplo.com' }, field: 'email', message: 'Informe um e-mail válido' },
    ];

    for (const { title, data, field, message } of invalidCases) {
        test(`Deve recusar a reserva com ${title} sem perder os demais dados @N07`, async ({ app, createCustomer }) => {
            const customer = createCustomer(data);

            await test.step('Abrir os dados de um rover disponível', async () => {
                const rover = await db.findAvailableRover();
                await app.customerPage.open(rover.code);
            });

            await test.step(`Confirmar com ${title}`, async () => {
                await app.customerPage.fillCustomer(customer);
                await app.customerPage.confirm();
            });

            await test.step('Validar a mensagem do campo incorreto', async () => {
                await expect(app.customerPage.alert).toHaveText(message);
            });

            await test.step('Validar que os demais dados continuam preenchidos', async () => {
                const inputs = {
                    name: app.customerPage.nameInput,
                    email: app.customerPage.emailInput,
                    passport: app.customerPage.passportInput,
                    birthDate: app.customerPage.birthDateInput,
                };
                await expect(inputs[field]).toHaveAttribute('aria-invalid', 'true');
                await expect(inputs.name).toHaveValue(customer.name);
                await expect(inputs.email).toHaveValue(customer.email);
                await expect(inputs.passport).toHaveValue(customer.passport.toUpperCase());
                await expect(inputs.birthDate).toHaveValue(customer.birthDate);
            });

            await test.step('Validar que a reserva não foi gravada', async () => {
                expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(0);
            });
        });
    }
});

test('Deve recusar passaporte que já tem reserva confirmada mantendo os dados @N08', async ({ app, createCustomer }) => {
    const customer = createCustomer();

    await test.step('Gravar no banco uma reserva confirmada para o passaporte', async () => {
        const otherRover = await db.findAvailableRover();
        await db.insertOrder({ roverId: otherRover.id, dailyRate: otherRover.dailyRate, customer });
    });

    await test.step('Abrir os dados de outro rover disponível', async () => {
        const rover = await db.findAvailableRover();
        await app.customerPage.open(rover.code);
    });

    await test.step('Confirmar com o mesmo passaporte', async () => {
        await app.customerPage.fillCustomer(customer);
        await app.customerPage.confirm();
    });

    await test.step('Validar a recusa com a mensagem e os dados mantidos', async () => {
        await expect(app.customerPage.alert).toHaveText('Este passaporte já possui uma locação.');
        await expect(app.customerPage.nameInput).toHaveValue(customer.name);
        await expect(app.customerPage.emailInput).toHaveValue(customer.email);
        await expect(app.customerPage.passportInput).toHaveValue(customer.passport);
        await expect(app.customerPage.birthDateInput).toHaveValue(customer.birthDate);
        expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(1);
    });
});

test('Deve recusar rover reservado por outra pessoa durante o preenchimento @N09', async ({ app, createCustomer }) => {
    const customer = createCustomer();
    const rover = await test.step('Escolher um rover disponível', async () => {
        return db.findAvailableRover();
    });

    await test.step('Preencher os dados do cliente', async () => {
        await app.customerPage.open(rover.code);
        await app.customerPage.fillCustomer(customer);
    });

    await test.step('Outra pessoa confirma a reserva do mesmo rover', async () => {
        await db.insertOrder({ roverId: rover.id, dailyRate: rover.dailyRate, customer: createCustomer() });
    });

    await test.step('Confirmar a reserva', async () => {
        await app.customerPage.confirm();
    });

    await test.step('Validar a recusa com a mensagem e os dados mantidos', async () => {
        await expect(app.customerPage.alert).toHaveText('Este rover está indisponível.');
        await expect(app.customerPage.nameInput).toHaveValue(customer.name);
        await expect(app.customerPage.passportInput).toHaveValue(customer.passport);
        expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(0);
    });
});

test('Conferir o resumo da locação antes de confirmar', async ({ app }) => {
    const rover = await test.step('Escolher um rover disponível e 2 diárias', async () => {
        const availableRover = await db.findAvailableRover();
        await app.daysPage.open(availableRover.code);
        await app.daysPage.chooseDays(2);
        await app.daysPage.continue();
        return availableRover;
    });

    await test.step('Validar o resumo com rover, diárias, valor por diária e total', async () => {
        await expect(app.customerPage.title).toBeVisible();
        await expect(app.customerPage.summary).toContainText(rover.model);
        await expect(app.customerPage.summary).toContainText(`2 diárias × ${usd(rover.dailyRate)}`);
        await expect(app.customerPage.summary).toContainText(usd(Number(rover.dailyRate) * 2));
    });
});

test.describe('Exigir o preenchimento de todos os campos', () => {
    const cases: { field: keyof Customer; label: string; message: string }[] = [
        { field: 'name', label: 'nome completo', message: 'Informe o nome completo' },
        { field: 'email', label: 'e-mail', message: 'Informe o e-mail' },
        { field: 'passport', label: 'passaporte', message: 'Informe o passaporte' },
        { field: 'birthDate', label: 'data de nascimento', message: 'Informe a data de nascimento' },
    ];

    for (const { field, label, message } of cases) {
        test(`${label} vazio`, async ({ app, createCustomer }) => {
            const customer = createCustomer({ [field]: '' });

            await test.step('Abrir os dados de um rover disponível', async () => {
                const rover = await db.findAvailableRover();
                await app.customerPage.open(rover.code);
            });

            await test.step(`Confirmar com ${label} vazio`, async () => {
                await app.customerPage.fillCustomer(customer);
                await app.customerPage.confirm();
            });

            await test.step('Validar a mensagem do campo e que a reserva não foi confirmada', async () => {
                await expect(app.customerPage.alert).toHaveText(message);
                await expect(app.customerPage.title).toBeVisible();
                if (customer.passport) {
                    expect(await db.selectOrdersByPassport(customer.passport)).toHaveLength(0);
                }
            });
        });
    }
});
