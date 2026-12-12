import type { Metadata } from 'next';
import './style.css';
import { ExchangeProvider } from './exchange';

export const metadata: Metadata = {
  title: '상품권 자동 매입 · 데모',
  description: '상품권별 시세를 확인하고 가상 교환 신청부터 지급 결과까지 확인하는 웹 데모',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body><ExchangeProvider>{children}</ExchangeProvider></body></html>;
}
