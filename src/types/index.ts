export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  salary: number;
  password: string;
  image?: string;
  createdAt: Date;
}

export interface Sale {
  id: string;
  employeeId: string;
  clientName: string;
  amount: number;
  product: string;
  date: Date;
  isDisputed: boolean;
  disputedAmount: number;
}

export interface Dispute {
  id: string;
  saleId: string;
  employeeId: string;
  description: string;
  amount: number;
  date: Date;
  status: 'pending' | 'resolved' | 'rejected';
}

export interface User {
  email: string;
  password: string;
  isLoggedIn: boolean;
}