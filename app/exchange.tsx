'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { products, type Order, type Product, type Voucher } from './model';

function useExchangeState() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [rates, setRates] = useState<number[]>(products.map(product => product.rate));
  const [kind, setKind] = useState<Product>(products[0]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [serial, setSerial] = useState(1);
  const [bank, setBank] = useState('');
  return { orders, setOrders, rates, setRates, kind, setKind, vouchers, setVouchers, serial, setSerial, bank, setBank };
}

const ExchangeContext = createContext<ReturnType<typeof useExchangeState> | null>(null);

export function ExchangeProvider({ children }: { children: ReactNode }) {
  return <ExchangeContext.Provider value={useExchangeState()}>{children}</ExchangeContext.Provider>;
}

export function useExchange() {
  const state = useContext(ExchangeContext);
  if (!state) throw new Error('Missing exchange provider');
  return state;
}
