'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useExchange } from './exchange';
import { OrderList, StatusLabel } from './order-list';
import { banks, fee, payout, products, publicExamples, won, type Order, type Product } from './model';

const pages = ['매입 시세', '교환 신청', '진행 현황', '고객센터', '내 신청'] as const;
type PageName = typeof pages[number];

function VoucherBanner() {
  return <div className="heroArt" aria-hidden="true">
    <div className="posterTicket bookTicket"><span>도서상품권</span><b>30,000</b></div>
    <div className="posterTicket cultureTicket"><span>문화상품권</span><b>10,000<small>원</small></b><i className="printLines"/></div>
  </div>;
}

function SupportQuestions() {
  return <div className="helpList">
    <details><summary>여러 장을 신청하면 수수료도 여러 번 내나요?</summary><p>같은 종류의 상품권을 한 번에 신청하면 전체 금액에 매입률을 적용하고 이체 수수료 {won(fee)}를 한 번 뺍니다.</p></details>
    <details><summary>백화점 교환권은 언제 입금되나요?</summary><p>예시 바코드로 신청하면 수동 확인 상태로 접수됩니다. 운영자 화면에서 교환을 승인하면 내 신청에 모의 입금 결과가 표시됩니다.</p></details>
    <details><summary>신청 결과는 어디에서 확인하나요?</summary><p>상단의 내 신청 조회에서 이번 방문의 신청을 선택하면 금액과 처리 결과를 볼 수 있습니다. 새로고침하면 체험 내역이 초기화됩니다.</p></details>
  </div>;
}

const notices = [
  { title: '교환 신청 데모 이용 안내', body: '상품권을 선택하고 예시 핀이나 바코드를 등록해 보세요. 가상 계좌를 선택하면 수수료를 뺀 입금 예정액을 확인하고 모의 교환을 신청할 수 있습니다.' },
  { title: '백화점 교환권 수동 확인 안내', body: '백화점 교환권은 바코드 등록 후 수동 확인으로 접수됩니다. 운영자가 교환 여부를 확인하면 내 신청 조회에 승인 또는 반려 결과가 표시됩니다.' },
  { title: '매입률 변경 시 적용 기준', body: '신청을 접수한 시점의 매입률을 적용합니다. 이후 매입률이 달라져도 이미 접수한 건의 예정액은 그대로 유지됩니다.' },
];

function NoticeList() {
  return <div className="supportNotices">{notices.map(notice =>
    <details key={notice.title}><summary>{notice.title}</summary><p>{notice.body}</p></details>
  )}</div>;
}

function RecentPurchases({ transactions, showAll }: {
  transactions: typeof publicExamples;
  showAll: () => void;
}) {
  const recent = transactions.slice(0, 8);
  return <section>
    <div className="sectionTitle"><h2>최근 매입 현황</h2>
      <button className="textLink" onClick={showAll}>전체 보기</button>
    </div>
    <div className="feedWindow">
      <div className="feedTrack" style={{animationDuration: recent.length * 4 + 's'}}>
        {[false, true].map(copy => <ul key={String(copy)} aria-hidden={copy || undefined}>
          {recent.map(order => <li className="row" key={order.id}><b className="grow">{order.title}</b>
            <strong>{won(order.amount)}</strong><StatusLabel status={order.status}/></li>)}
        </ul>)}
      </div>
    </div>
  </section>;
}

export default function Page() {
  const { orders, setOrders, rates, kind, setKind, bank, setBank, vouchers, setVouchers, serial, setSerial } = useExchange();
  const [view, setView] = useState<PageName>('교환 신청');
  const [sampleText, setSampleText] = useState('');
  const [message, setMessage] = useState('');
  const [latest, setLatest] = useState('');
  const [mineId, setMineId] = useState('');
  const [directSample, setDirectSample] = useState('');
  const [consent, setConsent] = useState(false);
  const [jump, setJump] = useState(0);
  const formStart = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (jump) formStart.current?.focus({preventScroll: true});
    if (jump) formStart.current?.scrollIntoView({block:'start'});
  }, [jump]);
  function startExchange() {
    setView('교환 신청');
    setMessage('');
    setJump(current => current + 1);
  }
  const rate = rates[products.indexOf(kind)];
  const total = vouchers.reduce((sum, voucher) => sum + voucher.value, 0);
  function navigate(next:PageName) {
    setView(next);setMessage('');setMineId('');
    window.scrollTo({top:0,behavior:'instant'});
  }
  function choose(product:Product) {
    if(product.id!==kind.id){setKind(product);setVouchers([]);setSampleText('');setDirectSample('');}
    setLatest('');setMessage('');
  }
  function addSamples(values:number[]) {
    const newItems=values.map((value,i)=>({code:'DEMO-'+kind.code+'-'+String(serial+i).padStart(4,'0'),value}));
    setVouchers([...vouchers,...newItems]);setSerial(serial+values.length);setLatest('');
    setMessage('예시 상품권을 추가했습니다.');
  }
  function previewText() {
    const lines = [10000, 30000].map((value, i) =>
      'DEMO-' + kind.code + '-' + String(serial + i).padStart(4, '0') + ' · ' + won(value));
    setSampleText(['[상품권 선물 도착]', ...lines].join('\n'));
    setSerial(serial + lines.length);
    setMessage('');
  }
  function extractPins() {
    const items = Array.from(sampleText.matchAll(/(DEMO-[BC]-\d+) · ([\d,]+)원/g), match => ({
      code: match[1], value: Number(match[2].replaceAll(',', ''))
    }));
    setVouchers(current => [...current, ...items]);
    setSampleText('');
    setLatest('');
    setMessage('문자에서 예시 핀 ' + items.length + '개를 등록했습니다.');
  }
  function submit() {
    if(!vouchers.length||!bank||!consent)return;
    const id='D-'+String(1001+orders.length);
    const order:Order={id,title:kind.title,vouchers,bank,rate,amount:payout(total,rate),
      status:kind.manual?'수동 확인':'입금 완료',reason:kind.manual?'예시 바코드 교환 확인을 기다리고 있습니다.':'예시 핀의 금액 확보와 모의 입금이 완료됐습니다.'};
    setOrders([order,...orders]);setVouchers([]);setSampleText('');setDirectSample('');setConsent(false);setLatest(id);setMessage('');
  }
  const currentOrder = orders.find(order => order.id === latest);
  const transactions = [...orders, ...publicExamples];
  const menuLabels: Record<PageName,string> = {'교환 신청':'현금교환 신청','매입 시세':'상품권 매입 시세','진행 현황':'매입 진행 현황','고객센터':'고객센터','내 신청':'내 신청 조회'};
  const menuAction = (page:PageName) => page === '교환 신청' ? startExchange() : navigate(page);
  const sampleCode = 'DEMO-' + kind.code + '-' + String(serial).padStart(4,'0');
  return <div className="publicSite">
    <header className="siteHeader"><div className="frame mast">
      <button className="brand" onClick={() => navigate('교환 신청')}>상품권 자동 매입</button>
      <nav aria-label="이용자 메뉴">{pages.map(page => <button key={page} className={page === '내 신청' ? 'lookup' : undefined}
        aria-label={menuLabels[page]} aria-current={view === page ? 'page' : undefined} onClick={() => menuAction(page)}><span className="desktopLabel">{menuLabels[page]}</span><span className="mobileLabel">{page}</span></button>)}</nav>
      <Link className="adminLink" href="/admin">운영자</Link>
    </div></header>
    {view === '교환 신청' && <>
      <section className="exchangeHero"><div className="frame heroInner"><div className="heroCopy">
        <h1>상품권을 현금으로<br/><em>간편하게 교환</em></h1>
        <p>신청 절차를 미리 살펴보는 임시 디자인입니다.<br/>예시 상품권과 가상 계좌로 체험해 보세요.</p>
        <button className="exchangeButton" onClick={startExchange}>상품권 교환하기</button>
      </div><VoucherBanner/></div></section>
      <div className="shortcuts"><div className="frame quickInner">{(['매입 시세','교환 신청','내 신청','고객센터'] as const).map(page=>
        <button key={page} onClick={() => menuAction(page)}>{menuLabels[page]}</button>)}</div></div>
    </>}
    <main className={view === '교환 신청' ? 'exchangeMain' : 'frame'}>
      {view === '교환 신청' && <>
        <div className="frame exchangeGrid"><section className="entryPanel"><h2 className="panelHeading" ref={formStart} tabIndex={-1}>상품권 선택</h2>
          <p className="fieldHint">교환하실 상품권을 선택해 주세요.</p>
          <div className="productPills">{products.map(product=><button key={product.id} aria-pressed={product.id===kind.id}
            onClick={()=>choose(product)}>{product.title}</button>)}</div>
          <div className="kindSummary"><strong>{kind.title}</strong><span>매입률 <b>{rate}%</b> · {kind.manual?'교환 확인 후 지급':'핀번호 확인 후 지급'}</span></div>
          {kind.manual ? <div className="entryBlock"><h3>교환권 바코드 등록</h3><p className="fieldHint">체험할 금액을 선택해 예시 바코드를 등록하세요.</p>
            <div className="actions">{[10000,50000].map(amount=><button className="outline" key={amount} onClick={()=>addSamples([amount])}>{won(amount)} 바코드 추가</button>)}</div></div>
          : <>
            <details className="extractBox" onToggle={event=>{if(event.currentTarget.open && !sampleText)previewText();}} key={kind.id}>
              <summary>문자에서 핀번호 자동 추출</summary><p className="fieldHint">예시 문자에서 금액과 핀번호를 한 번에 가져옵니다.</p>
              {sampleText ? <><pre>{sampleText}</pre><button className="outline" onClick={extractPins}>핀 추출·등록</button></>
                : <button className="outline" onClick={previewText}>다음 예시 문자 불러오기</button>}
            </details>
            <div className="entryBlock"><h3><label htmlFor="pin">핀번호 직접 등록</label></h3>
              <p className="fieldHint">1만 원권 예시 핀을 채운 뒤 등록해 주세요.</p>
              <div className="pinRow"><input id="pin" placeholder="예시 핀번호" readOnly value={directSample}/><button className="outline" onClick={()=>{if(!directSample){setDirectSample(sampleCode);setSerial(serial+1);}}}>예시 채우기</button>
              <button className="inkButton" disabled={!directSample} onClick={()=>{
                if(vouchers.some(v=>v.code===directSample))return;
                setVouchers([...vouchers,{code:directSample,value:10000}]);
                setDirectSample('');setLatest('');setMessage('예시 핀을 등록했습니다.');
              }}>등록</button></div></div>
          </>}
          <h3 className="registered">등록된 상품권 <b>{vouchers.length}장</b></h3>
          {vouchers.length ? <ul className="voucherList">{vouchers.map(v=><li key={v.code}><code>{v.code}</code><strong>{won(v.value)}</strong>
          <button className="textLink" aria-label={v.code+' 삭제'} onClick={()=>setVouchers(vouchers.filter(item=>item.code!==v.code))}>삭제</button></li>)}</ul>
          : <p className="noVouchers">아직 등록한 상품권이 없습니다.</p>}
        </section>
        <aside className="entryPanel payoutPanel"><h2 className="panelHeading"><label htmlFor="bank">입금계좌 정보</label></h2><p className="fieldHint">입금받을 체험용 계좌를 선택해 주세요.</p>
          <select id="bank" value={bank} onChange={event=>setBank(event.target.value)}><option value="">가상 은행 선택</option>{banks.map(name=><option key={name}>{name}</option>)}</select>
          {bank&&<p className="bankLine">예시 계좌 · {bank} / 체험 고객</p>}
          <dl className="receiptRows"><dt>등록 금액</dt><dd>{won(total)}</dd><dt>매입률</dt><dd>{rate}%</dd><dt>건당 이체 수수료</dt><dd>{won(fee)}</dd></dl>
          <div className="totalLine"><b>입금 예정액</b><strong aria-live="polite">{won(payout(total,rate))}</strong></div>
          <label className="consent"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/>가상 계좌로 진행하는 모의 거래임을 확인했습니다.</label>
          <button className="exchangeButton apply" disabled={!total||!bank||!consent} onClick={submit}>상품권 매입 신청</button>
          {currentOrder&&<div className="confirmation" role="status"><b>{currentOrder.id} · {currentOrder.status}</b>
          <button className="textLink" onClick={()=>{navigate('내 신청');setMineId(currentOrder.id);}}>신청 내역 보기</button></div>}
        </aside></div>
        <section className="frame entryPanel homeFaq" aria-labelledby="faq-title"><h2 id="faq-title">자주 묻는 질문 (FAQ)</h2><SupportQuestions/></section>
        <div className="frame homeInfo">
          <RecentPurchases transactions={transactions} showAll={() => navigate('진행 현황')}/>
          <section className="supportCard"><div className="sectionTitle"><h2>고객센터</h2>
            <button className="textLink" onClick={() => navigate('고객센터')}>전체 보기</button></div>
            <NoticeList/>
          </section>
        </div>
      </>}
      {view === '고객센터' && <section className="subpage"><h1>고객센터</h1><h2 className="supportHeading">공지사항</h2><NoticeList/></section>}
      {view === '매입 시세' && <section className="subpage"><h1>매입 시세</h1><p className="lead">신청 시점의 매입률을 적용합니다. 건당 이체 수수료는 {won(fee)}입니다.</p>
        <div className="ledger">{products.map((product, i) => <div key={product.id} className="row">
          <div className="grow"><b>{product.title}</b><small>{product.manual ? '교환 확인 후 지급' : '예시 핀 자동 확인'}</small></div>
          <strong>{rates[i]}%</strong><button className="outline" onClick={() => {choose(product);startExchange();}}>신청</button></div>)}</div></section>}
      {view === '진행 현황' && <section className="subpage"><h1>매입 진행 현황</h1><p className="lead">예시 거래와 이번 방문에서 접수한 거래를 함께 보여드립니다.</p>
        <div className="ledger">{[...orders, ...publicExamples].map(order => <div className="row" key={order.id}>
          <div className="grow"><small>{order.id}</small><b>{order.title}</b></div><strong>{won(order.amount)}</strong><StatusLabel status={order.status}/></div>)}</div></section>}
      {view === '내 신청' && <section className="subpage"><h1>내 신청 내역</h1><p className="lead">신청을 선택하면 접수 당시 매입률과 처리 결과를 볼 수 있어요.</p><OrderList initialId={mineId}/></section>}
      {message && <div className="notice" role="status">{message}<button aria-label="알림 닫기" onClick={() => setMessage('')}>×</button></div>}
    </main>
    <footer className="frame"><b>상품권 자동 매입</b><span>체험용 데모 · 새로고침하면 신청 내역이 초기화됩니다.</span></footer>
  </div>;
}
