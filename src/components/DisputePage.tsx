import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { AlertTriangle, Plus, Calendar, User } from 'lucide-react';

export const DisputePage: React.FC = () => {
  const { disputes, sales, employees, addDispute, updateSaleWithDispute } = useCRM();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    saleId: '',
    description: '',
    amount: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.saleId || !formData.description || !formData.amount) {
      alert('Please fill in all required fields');
      return;
    }

    const sale = sales.find(s => s.id === formData.saleId);
    if (!sale) {
      alert('Sale not found');
      return;
    }

    const disputeAmount = parseFloat(formData.amount);
    
    addDispute({
      saleId: formData.saleId,
      employeeId: sale.employeeId,
      description: formData.description,
      amount: disputeAmount,
      date: new Date(),
      status: 'pending',
    });

    updateSaleWithDispute(formData.saleId, disputeAmount);

    setFormData({
      saleId: '',
      description: '',
      amount: '',
    });
    setShowForm(false);

    alert('Dispute added successfully!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white flex items-center">
          <AlertTriangle className="h-8 w-8 mr-3 text-red-400" />
          Disputes Management
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Dispute
        </button>
      </div>

      {showForm && (
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Add New Dispute</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Select Sale *
              </label>
              <select
                value={formData.saleId}
                onChange={(e) => setFormData(prev => ({ ...prev, saleId: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                required
              >
                <option value="">Choose a sale...</option>
                {sales.filter(sale => !sale.isDisputed).map(sale => {
                  const employee = employees.find(emp => emp.id === sale.employeeId);
                  return (
                    <option key={sale.id} value={sale.id}>
                      {employee?.name} - {sale.clientName} - ${sale.amount} ({sale.product})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Dispute Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                placeholder="Describe the dispute..."
                rows={4}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Disputed Amount *
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                placeholder="Enter disputed amount"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
              >
                Add Dispute
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Disputes List */}
      <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6">All Disputes</h2>
        
        {disputes.length === 0 ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400">No disputes recorded</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left text-gray-300 font-medium py-3">Date</th>
                  <th className="text-left text-gray-300 font-medium py-3">Employee</th>
                  <th className="text-left text-gray-300 font-medium py-3">Description</th>
                  <th className="text-right text-gray-300 font-medium py-3">Amount</th>
                  <th className="text-center text-gray-300 font-medium py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {disputes.map(dispute => {
                  const employee = employees.find(emp => emp.id === dispute.employeeId);
                  return (
                    <tr key={dispute.id} className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors duration-150">
                      <td className="py-3 text-gray-300">
                        {new Date(dispute.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-white">{employee?.name}</td>
                      <td className="py-3 text-gray-300">{dispute.description}</td>
                      <td className="py-3 text-right text-red-400 font-medium">
                        ${dispute.amount.toLocaleString()}
                      </td>
                      <td className="py-3 text-center">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          dispute.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                          dispute.status === 'resolved' ? 'bg-green-500/20 text-green-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {dispute.status.charAt(0).toUpperCase() + dispute.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};