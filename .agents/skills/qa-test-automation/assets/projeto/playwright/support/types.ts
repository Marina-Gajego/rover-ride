import { Generated } from 'kysely';

export interface Rover {
    id: Generated<string>;
    code: string;
    model: string;
    dailyRate: string;
}

export type OrderStatus = 'confirmed' | 'cancelled';

export interface Order {
    id: Generated<string>;
    reservationCode: string;
    roverId: string;
    customerName: string;
    customerEmail: string;
    customerPassport: string;
    customerBirthDate: string;
    daysCount: number;
    dailyRate: string;
    totalAmount: string;
    status: OrderStatus;
    createdAt: Generated<Date>;
}

export interface Database {
    rovers: Rover;
    orders: Order;
}

/* Dados que o cliente informa na tela "Seus dados". A data segue o formato DD/MM/AAAA da tela. */
export interface Customer {
    name: string;
    email: string;
    passport: string;
    birthDate: string;
}
