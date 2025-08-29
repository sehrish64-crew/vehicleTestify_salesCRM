import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Employee, Sale, Dispute, User } from '../types';

interface CRMContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  employees: Employee[];
  sales: Sale[];
  disputes: Dispute[];
  addEmployee: (employee: Omit<Employee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id' | 'isDisputed' | 'disputedAmount'>) => void;
  updateSale: (id: string, sale: Partial<Sale>) => void;
  deleteSale: (id: string) => void;
  addDispute: (dispute: Omit<Dispute, 'id'>) => void;
  updateSaleWithDispute: (saleId: string, disputedAmount: number) => void;
  getEmployeeSales: (employeeId: string) => Sale[];
  getEmployeeDisputes: (employeeId: string) => Dispute[];
  getTotalSales: (employeeId?: string) => number;
  getTotalDisputes: (employeeId?: string) => number;
  getMonthlySales: (month: number, year: number) => number;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
};

export const CRMProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);

  useEffect(() => {
    // Load user authentication state
    const savedUser = localStorage.getItem('crm-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const savedEmployees = localStorage.getItem('crm-employees');
    const savedSales = localStorage.getItem('crm-sales');
    const savedDisputes = localStorage.getItem('crm-disputes');

    if (savedEmployees) {
      setEmployees(JSON.parse(savedEmployees).map((emp: any) => ({
        ...emp,
        createdAt: new Date(emp.createdAt)
      })));
    }

    if (savedSales) {
      setSales(JSON.parse(savedSales).map((sale: any) => ({
        ...sale,
        date: new Date(sale.date)
      })));
    }

    if (savedDisputes) {
      setDisputes(JSON.parse(savedDisputes).map((dispute: any) => ({
        ...dispute,
        date: new Date(dispute.date)
      })));
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('crm-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('crm-user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('crm-employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('crm-sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('crm-disputes', JSON.stringify(disputes));
  }, [disputes]);

  const login = (email: string, password: string): boolean => {
    if (email === 'vehiclemanagementsystem@gmail.com' && password === '123456789') {
      setUser({ email, password, isLoggedIn: true });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const addEmployee = (employeeData: Omit<Employee, 'id' | 'createdAt'>) => {
    const newEmployee: Employee = {
      ...employeeData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setEmployees(prev => [...prev, newEmployee]);
  };

  const updateEmployee = (id: string, employeeData: Partial<Employee>) => {
    setEmployees(prev => prev.map(emp => 
      emp.id === id ? { ...emp, ...employeeData } : emp
    ));
  };

  const deleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(emp => emp.id !== id));
    // Also delete related sales and disputes
    setSales(prev => prev.filter(sale => sale.employeeId !== id));
    setDisputes(prev => prev.filter(dispute => dispute.employeeId !== id));
  };

  const addSale = (saleData: Omit<Sale, 'id' | 'isDisputed' | 'disputedAmount'>) => {
    const newSale: Sale = {
      ...saleData,
      id: crypto.randomUUID(),
      isDisputed: false,
      disputedAmount: 0,
    };
    setSales(prev => [...prev, newSale]);
  };

  const updateSale = (id: string, saleData: Partial<Sale>) => {
    setSales(prev => prev.map(sale => 
      sale.id === id ? { ...sale, ...saleData } : sale
    ));
  };

  const deleteSale = (id: string) => {
    setSales(prev => prev.filter(sale => sale.id !== id));
    // Also delete related disputes
    setDisputes(prev => prev.filter(dispute => dispute.saleId !== id));
  };

  const addDispute = (disputeData: Omit<Dispute, 'id'>) => {
    const newDispute: Dispute = {
      ...disputeData,
      id: crypto.randomUUID(),
    };
    setDisputes(prev => [...prev, newDispute]);
  };

  const updateSaleWithDispute = (saleId: string, disputedAmount: number) => {
    setSales(prev => prev.map(sale => 
      sale.id === saleId 
        ? { ...sale, isDisputed: true, disputedAmount }
        : sale
    ));
  };

  const getEmployeeSales = (employeeId: string) => {
    return sales.filter(sale => sale.employeeId === employeeId);
  };

  const getEmployeeDisputes = (employeeId: string) => {
    return disputes.filter(dispute => dispute.employeeId === employeeId);
  };

  const getTotalSales = (employeeId?: string) => {
    const relevantSales = employeeId 
      ? sales.filter(sale => sale.employeeId === employeeId)
      : sales;
    
    return relevantSales.reduce((total, sale) => {
      return total + sale.amount - sale.disputedAmount;
    }, 0);
  };

  const getTotalDisputes = (employeeId?: string) => {
    const relevantDisputes = employeeId 
      ? disputes.filter(dispute => dispute.employeeId === employeeId)
      : disputes;
    
    return relevantDisputes.reduce((total, dispute) => total + dispute.amount, 0);
  };

  const getMonthlySales = (month: number, year: number) => {
    return sales
      .filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getMonth() === month && saleDate.getFullYear() === year;
      })
      .reduce((total, sale) => total + sale.amount - sale.disputedAmount, 0);
  };

  return (
    <CRMContext.Provider value={{
      user,
      login,
      logout,
      employees,
      sales,
      disputes,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addSale,
      updateSale,
      deleteSale,
      addDispute,
      updateSaleWithDispute,
      getEmployeeSales,
      getEmployeeDisputes,
      getTotalSales,
      getTotalDisputes,
      getMonthlySales,
    }}>
      {children}
    </CRMContext.Provider>
  );
};