export type AccountStatus = 'PENDING' | 'APPROVED' | 'DENIED' | 'CANCELLED';

export interface Account {
  accountId: number;
  status: AccountStatus;
  balance: number;
  owners: string[];
}

export type TransactionType = 'deposit' | 'withdraw';
