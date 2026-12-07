import { Pool } from 'pg';
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely';
import { Customer, Database, OrderStatus } from './types';
import { newReservationCode, toIsoDate } from './helpers';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error('DATABASE_URL não definida. Copie .env.example para .env e preencha a conexão do banco.');
}

const dialect = new PostgresDialect({
    pool: new Pool({
        connectionString,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 10_000,
    })
});

export const db = new Kysely<Database>({
    dialect,
    plugins: [new CamelCasePlugin()]
});

// ---- rovers ----

/* Catálogo na ordem do RF-05: diária crescente e, no empate, código do rover. */
export async function selectRovers() {
    return await db
        .selectFrom('rovers')
        .selectAll()
        .orderBy('dailyRate')
        .orderBy('code')
        .execute();
}

/* Primeiro rover do catálogo sem reserva confirmada. */
export async function findAvailableRover() {
    return await db
        .selectFrom('rovers')
        .selectAll()
        .where('id', 'not in', db
            .selectFrom('orders')
            .select('roverId')
            .where('status', '=', 'confirmed'))
        .orderBy('dailyRate')
        .orderBy('code')
        .executeTakeFirstOrThrow();
}

// ---- orders ----

export interface NewOrder {
    roverId: string;
    dailyRate: string;
    customer: Customer;
    daysCount?: number;
    status?: OrderStatus;
    reservationCode?: string;
}

/* Grava uma reserva direto no banco, como se outra pessoa tivesse reservado pelo Kiosk. */
export async function insertOrder(order: NewOrder) {
    const daysCount = order.daysCount ?? 1;
    return await db
        .insertInto('orders')
        .values({
            reservationCode: order.reservationCode ?? newReservationCode(),
            roverId: order.roverId,
            customerName: order.customer.name,
            customerEmail: order.customer.email,
            customerPassport: order.customer.passport.toUpperCase(),
            customerBirthDate: toIsoDate(order.customer.birthDate),
            daysCount,
            dailyRate: order.dailyRate,
            totalAmount: (Number(order.dailyRate) * daysCount).toFixed(2),
            status: order.status ?? 'confirmed',
        })
        .returningAll()
        .executeTakeFirstOrThrow();
}

export async function selectOrdersByPassport(passport: string) {
    return await db
        .selectFrom('orders')
        .selectAll()
        .where('customerPassport', '=', passport.toUpperCase())
        .execute();
}

export async function deleteOrdersByPassport(passport: string) {
    await db
        .deleteFrom('orders')
        .where('customerPassport', '=', passport.toUpperCase())
        .execute();
}
