import { HttpResponse } from 'msw';
import { example } from '../examples';
import { http } from '../http';

export const walletHandlers = [
  http.get('/wallet', () => HttpResponse.json(example('getWallet'))),
  http.get('/wallet/transactions', () => HttpResponse.json(example('listCoinTransactions'))),
];
