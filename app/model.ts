export const products = [
  { id: 'culture', title: '문화상품권', sub: '온라인 핀', code: 'C', rate: 90, manual: false },
  { id: 'book', title: '도서상품권', sub: '온라인 핀', code: 'B', rate: 88, manual: false },
  { id: 'store', title: '백화점 교환권', sub: '모바일 바코드', code: 'S', rate: 93, manual: true },
] as const;
export type Product = (typeof products)[number];
export type Status = '수동 확인' | '입금 완료' | '반려';
export type Voucher = { code: string; value: number };
export type Order = {
  id: string; title: string; status: Status; amount: number;
  vouchers: Voucher[]; bank: string; rate: number; reason: string;
};
export const banks = ['가상은행', '데모은행'];
export const fee = 500;
export const won = (value: number) => value.toLocaleString('ko-KR') + '원';
export function payout(total: number, rate: number) {
  return Math.max(0, Math.floor(total * rate / 100) - fee);
}
export const publicExamples = [
  { id:'S-102', title:'도서상품권', status:'입금 완료', amount:17100 },
  { id:'S-101', title:'백화점 교환권', status:'수동 확인', amount:46000 },
  { id:'S-100', title:'문화상품권', status:'입금 완료', amount:8500 },
];
