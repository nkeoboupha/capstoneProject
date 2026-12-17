// These shapes mirror the backend DTOs field for field.

export type AccountStatus = 'PENDING' | 'APPROVED' | 'DENIED' | 'CANCELLED';
export type UserType = 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN';

export interface Credentials {
  username: string;
  password: string;
}

export interface User {
  userId: number;
  username: string;
  fname: string;
  lname: string;
  userType: UserType;
}

export interface Account {
  accountId: number;
  status: AccountStatus;
  balance: number;
  owners: string[];
}
