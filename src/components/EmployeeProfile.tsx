import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { SalesForm } from './SalesForm';
import { User, ArrowLeft, Download, Plus, DollarSign, TrendingUp, Calendar, Edit, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface EmployeeProfileProps {
  employeeId: string;
  onBack: () => void;
}

export const EmployeeProfile: React.FC<EmployeeProfileProps> = ({ employeeId, onBack }) => {
  const { employees, getEmployeeSales, getTotalSales, getEmployeeDisputes, deleteSale } = useCRM();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showSalesForm, setShowSalesForm] = useState(false);
  const [editingSale, setEditingSale] = useState<string | null>(null);
  const [error, setError] = useState('');

  const employee = employees.find(emp => emp.id === employeeId);
  
  if (!employee) {
    return <div className="text-white">Employee not found</div>;
  }

  const sales = getEmployeeSales(employeeId);
  const disputes = getEmployeeDisputes(employeeId);
  const totalSales = getTotalSales(employeeId);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === employee.password) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Incorrect Password');
    }
  };

  const downloadExcelReport = () => {
    const salesData = sales.map(sale => ({
      'Date': new Date(sale.date).toLocaleDateString(),
      'Client Name': sale.clientName,
      'Product': sale.product,
      'Amount': sale.amount,
      'Disputed Amount': sale.disputedAmount,
      'Net Amount': sale.amount - sale.disputedAmount,
    }));

    const ws = XLSX.utils.json_to_sheet(salesData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');
    XLSX.writeFile(wb, `${employee.name}_Sales_Report.xlsx`);
  };

  const handleDeleteSale = (saleId: string, clientName: string) => {
    if (window.confirm(`Are you sure you want to delete the sale to ${clientName}?`)) {
      deleteSale(saleId);
    }
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlySales = sales
    .filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
    })
    .reduce((total, sale) => total + sale.amount - sale.disputedAmount, 0);

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
              {employee.image ? (
                <img src={employee.image} alt={employee.name} className="w-full h-full object-cover" />
              ) : (
                <User className="h-8 w-8 text-white" />
              )}
            </div>
            <h2 className="text-xl font-bold text-white">{employee.name}</h2>
            <p className="text-gray-400">{employee.position}</p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Enter Profile Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                placeholder="Password"
                required
              />
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
            
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Access Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (showSalesForm || editingSale) {
    return (
      <div>
        <button
          onClick={() => {
            setShowSalesForm(false);
            setEditingSale(null);
          }}
          className="mb-6 text-purple-400 hover:text-purple-300 transition-colors duration-200 flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Profile
        </button>
        <SalesForm employeeId={employeeId} editingId={editingSale} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-purple-400 hover:text-purple-300 transition-colors duration-200 flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Employees
        </button>
        
        <div className="flex space-x-4">
          <button
            onClick={() => setShowSalesForm(true)}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Sale
          </button>
          <button
            onClick={downloadExcelReport}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Download Report
          </button>
        </div>
      </div>

      {/* Employee Header */}
      <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center overflow-hidden">
            {employee.image ? (
              <img src={employee.image} alt={employee.name} className="w-full h-full object-cover" />
            ) : (
              <User className="h-10 w-10 text-white" />
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{employee.name}</h1>
            <p className="text-purple-400 text-lg">{employee.position}</p>
            <p className="text-gray-400">{employee.email}</p>
            {employee.phone && <p className="text-gray-400">{employee.phone}</p>}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Monthly Salary</p>
              <p className="text-2xl font-bold text-white">${employee.salary.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Total Sales</p>
              <p className="text-2xl font-bold text-green-400">${totalSales.toLocaleString()}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-400" />
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">This Month</p>
              <p className="text-2xl font-bold text-purple-400">${monthlySales.toLocaleString()}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Sales History */}
      <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6">Sales History</h2>
        
        {sales.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">No sales recorded yet</p>
            <button
              onClick={() => setShowSalesForm(true)}
              className="mt-4 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Add First Sale
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left text-gray-300 font-medium py-3">Date</th>
                  <th className="text-left text-gray-300 font-medium py-3">Client</th>
                  <th className="text-left text-gray-300 font-medium py-3">Product</th>
                  <th className="text-right text-gray-300 font-medium py-3">Amount</th>
                  <th className="text-right text-gray-300 font-medium py-3">Disputed</th>
                  <th className="text-right text-gray-300 font-medium py-3">Net Amount</th>
                  <th className="text-center text-gray-300 font-medium py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id} className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors duration-150">
                    <td className="py-3 text-gray-300">
                      {new Date(sale.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-white">{sale.clientName}</td>
                    <td className="py-3 text-gray-300">{sale.product}</td>
                    <td className="py-3 text-right text-green-400 font-medium">
                      ${sale.amount.toLocaleString()}
                    </td>
                    <td className="py-3 text-right text-red-400 font-medium">
                      ${sale.disputedAmount.toLocaleString()}
                    </td>
                    <td className="py-3 text-right text-white font-medium">
                      ${(sale.amount - sale.disputedAmount).toLocaleString()}
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => setEditingSale(sale.id)}
                          className="p-1 text-gray-400 hover:text-purple-400 hover:bg-purple-600/20 rounded transition-all duration-200"
                          title="Edit Sale"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSale(sale.id, sale.clientName)}
                          className="p-1 text-gray-400 hover:text-red-400 hover:bg-red-600/20 rounded transition-all duration-200"
                          title="Delete Sale"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Disputes */}
      {disputes.length > 0 && (
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Recent Disputes</h2>
          <div className="space-y-4">
            {disputes.slice(0, 5).map(dispute => (
              <div key={dispute.id} className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-medium">{dispute.description}</p>
                    <p className="text-gray-400 text-sm">
                      {new Date(dispute.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-red-400 font-bold">${dispute.amount.toLocaleString()}</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      dispute.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      dispute.status === 'resolved' ? 'bg-green-500/20 text-green-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {dispute.status.charAt(0).toUpperCase() + dispute.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};