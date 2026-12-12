'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useExchange } from '../exchange';
import { products } from '../model';
import { OrderList } from '../order-list';

export default function AdminPage() {
  const { orders, rates, setRates } = useExchange();
  const [settings, setSettings] = useState(false);
  const pending = orders.filter(order => order.status === '수동 확인').length;
  return <div className="adminPage">
    <header className="adminBar"><div className="frame"><b>상품권 자동 매입 <span>/ 운영자</span></b><Link href="/">이용자 화면</Link></div></header>
    <main className="frame subpage"><div className="titleRow"><h1>매입 신청 관리</h1>
      <button className="outline" aria-expanded={settings} onClick={() => setSettings(!settings)}>시세 설정</button></div>
      <p className="lead">접수 {orders.length}건 중 운영자 확인을 기다리는 신청은 {pending}건입니다.</p>
      {settings && <section className="rateEditor"><h2>상품권별 매입률</h2>
        <p>변경한 시세는 새로 접수하는 신청부터 적용됩니다.</p>
        <div className="rateFields">{products.map((product, index) => <label key={product.id}>{product.title}
          <select value={rates[index]} onChange={event => setRates(current => current.map((rate, i) => i === index ? Number(event.target.value) : rate))}>
            {Array.from({length:31}, (_, i) => 70 + i).map(rate => <option key={rate} value={rate}>{rate}%</option>)}</select>
        </label>)}</div></section>}
      <OrderList admin/>
    </main>
  </div>;
}
