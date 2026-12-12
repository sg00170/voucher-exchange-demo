'use client';

import { useState } from 'react';
import { useExchange } from './exchange';
import { won, type Status } from './model';

export function StatusLabel({ status }: { status: string }) {
  const color = status === '입금 완료' ? 'paid' : status === '반려' ? 'declined' : 'pending';
  return <span className={'status ' + color}>{status}</span>;
}

export function OrderList({ admin = false, initialId = '' }: { admin?: boolean; initialId?: string }) {
  const { orders, setOrders } = useExchange();
  const [filter, setFilter] = useState('전체');
  const [expanded, setExpanded] = useState(initialId);
  const [feedback, setFeedback] = useState('');
  const visible = orders.filter(order => filter === '전체' || order.status === filter);

  function review(id: string, status: Status) {
    const reason = status === '입금 완료' ? '교환 확인 후 모의 입금을 마쳤습니다.' : '교환 여부를 확인할 수 없어 반려했습니다.';
    setOrders(current => current.map(order => order.id === id && order.status === '수동 확인'
      ? { ...order, status, reason } : order));
    setFeedback(id + ' · ' + reason);
  }

  return <>
    <div className="filters">{['전체', '수동 확인', '입금 완료', '반려'].map(option =>
      <button key={option} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}</div>
    <div className="ledger">{visible.map(order => <article key={order.id}>
      <button className="orderHead" aria-expanded={expanded === order.id} onClick={() => setExpanded(expanded === order.id ? '' : order.id)}>
        <span><small>{order.id}</small><b>{order.title} · {order.vouchers.length}장</b></span>
        <strong>{won(order.amount)}</strong><StatusLabel status={order.status}/><span aria-hidden="true">{expanded === order.id ? '−' : '+'}</span>
      </button>
      {expanded === order.id && <div className="orderBody"><p>{order.reason}</p>
        <p>{order.bank} · 접수 매입률 {order.rate}% · {order.status === '입금 완료' ? '모의 지급액' : '신청 시 예정액'} {won(order.amount)}</p>
        <ul>{order.vouchers.map(voucher => <li key={voucher.code}>{voucher.code} · {won(voucher.value)}</li>)}</ul>
        {admin && order.status === '수동 확인' && <div className="actions">
          <button className="solid" onClick={() => review(order.id, '입금 완료')}>교환 확인·모의 지급</button>
          <button className="outline" onClick={() => review(order.id, '반려')}>확인 불가·반려</button></div>}
      </div>}
    </article>)}
      {!visible.length && <p className="empty">{orders.length ? '선택한 상태의 신청이 없습니다.' : admin ? '아직 접수된 신청이 없습니다. 이용자 화면에서 백화점 교환권을 신청하면 여기에서 검토할 수 있습니다.' : '아직 신청한 상품권이 없습니다. 교환을 신청하면 이곳에서 결과를 확인할 수 있어요.'}</p>}
    </div>
    <p className="feedback" role="status">{feedback}</p>
  </>;
}
