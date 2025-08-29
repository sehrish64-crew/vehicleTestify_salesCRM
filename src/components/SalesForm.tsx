import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { User, Package, DollarSign, Calendar, AlertTriangle } from 'lucide-react';

interface SalesFormProps {
  employeeId: string;
  editingId?: string | null;
}

export const SalesForm: React.FC<SalesFormProps> = ({ employeeId, editingId }) => {
  const { addSale, updateSale, employees, sales, addDispute, updateSaleWithDispute } = useCRM();
  
  const editingSale = editingId ? sales.find(sale => sale.id === editingId) : null;
  
  const [formData, setFormData] = useState({
    clientName: editingSale?.clientName || '',
    amount: editingSale?.amount.toString() || '',
    product: editingSale?.product || '',
    date: editingSale ? new Date(editingSale.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  });

  const [disputeData, setDisputeData] = useState({
    description: '',
    amount: '',
  });

  const [showDisputeForm, setShowDisputeForm] = useState(false);

  const employee = employees.find(emp => emp.id === employeeId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.clientName || !formData.amount || !formData.product) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingId) {
      updateSale(editingId, {
        clientName: formData.clientName,
        amount: parseFloat(formData.amount),
        product: formData.product,
        date: new Date(formData.date),
      });
      alert('Sale updated successfully!');
    } else {
      addSale({
        employeeId,
        clientName: formData.clientName,
        amount: parseFloat(formData.amount),
        product: formData.product,
        date: new Date(formData.date),
      });
      alert('Sale added successfully!');
    }

    setFormData({
      clientName: '',
      amount: '',
      product: '',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!disputeData.description || !disputeData.amount || !editingId) {
      alert('Please fill in all dispute fields');
      return;
    }

    const disputeAmount = parseFloat(disputeData.amount);
    
    addDispute({
      saleId: editingId,
      employeeId,
      description: disputeData.description,
      amount: disputeAmount,
      date: new Date(),
      status: 'pending',
    });

    updateSaleWithDispute(editingId, disputeAmount);

    setDisputeData({
      description: '',
      amount: '',
    });
    setShowDisputeForm(false);

    alert('Dispute added successfully!');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-white mb-2">
          {editingId ? 'Edit Sale' : 'Add New Sale'}
        </h2>
        <p className="text-gray-400 mb-8">
          {editingId ? 'Editing sale for' : 'Recording sale for'} {employee?.name}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <User className="inline h-4 w-4 mr-1" />
                Client Name *
              </label>
              <input
                type="text"
                value={formData.clientName}
                onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                placeholder="Enter client name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <DollarSign className="inline h-4 w-4 mr-1" />
                Amount *
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                placeholder="Enter sale amount"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Package className="inline h-4 w-4 mr-1" />
                Product *
              </label>
              <input
                type="text"
                value={formData.product}
                onChange={(e) => setFormData(prev => ({ ...prev, product: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                placeholder="Enter product name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Calendar className="inline h-4 w-4 mr-1" />
                Sale Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
              />
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] shadow-lg shadow-purple-600/25"
            >
              {editingId ? 'Update Sale' : 'Add Sale'}
            </button>
            
            {editingId && !editingSale?.isDisputed && (
              <button
                type="button"
                onClick={() => setShowDisputeForm(!showDisputeForm)}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Add Dispute
              </button>
            )}
          </div>
        </form>

        {/* Dispute Form */}
        {showDisputeForm && editingId && (
          <div className="mt-8 p-6 bg-red-500/10 border border-red-500/20 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-red-400" />
              Add Dispute to This Sale
            </h3>
            
            <form onSubmit={handleDisputeSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Dispute Description *
                </label>
                <textarea
                  value={disputeData.description}
                  onChange={(e) => setDisputeData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                  placeholder="Describe the dispute..."
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Disputed Amount *
                </label>
                <input
                  type="number"
                  value={disputeData.amount}
                  onChange={(e) => setDisputeData(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200"
                  placeholder="Enter disputed amount"
                  min="0"
                  step="0.01"
                  max={formData.amount}
                  required
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowDisputeForm(false)}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Add Dispute
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};