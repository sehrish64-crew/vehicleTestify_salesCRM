import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { EmployeeForm } from './EmployeeForm';
import { EmployeeProfile } from './EmployeeProfile';
import { User, Eye, Plus, Edit, Trash2 } from 'lucide-react';

export const EmployeeList: React.FC = () => {
  const { employees, deleteEmployee } = useCRM();
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);

  if (selectedEmployee) {
    return (
      <EmployeeProfile 
        employeeId={selectedEmployee} 
        onBack={() => setSelectedEmployee(null)}
      />
    );
  }

  if (showForm || editingEmployee) {
    return (
      <div>
        <button
          onClick={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
          className="mb-6 text-purple-400 hover:text-purple-300 transition-colors duration-200"
        >
          ← Back to Employees
        </button>
        <EmployeeForm editingId={editingEmployee} />
      </div>
    );
  }

  const handleDeleteEmployee = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This will also delete all their sales and disputes.`)) {
      deleteEmployee(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Employees</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] shadow-lg shadow-purple-600/25 flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Employee
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map(employee => (
          <div 
            key={employee.id}
            className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6 hover:border-purple-400/40 transition-all duration-200 hover:transform hover:scale-[1.02]"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                {employee.image ? (
                  <img src={employee.image} alt={employee.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="h-6 w-6 text-white" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">{employee.name}</h3>
                <p className="text-gray-400 text-sm">{employee.position}</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setEditingEmployee(employee.id)}
                  className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-600/20 rounded-lg transition-all duration-200"
                  title="Edit Employee"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDeleteEmployee(employee.id, employee.name)}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-600/20 rounded-lg transition-all duration-200"
                  title="Delete Employee"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <p className="text-gray-300 text-sm">{employee.email}</p>
              {employee.phone && <p className="text-gray-300 text-sm">{employee.phone}</p>}
              <p className="text-green-400 font-medium">${employee.salary.toLocaleString()}/month</p>
            </div>

            <button
              onClick={() => setSelectedEmployee(employee.id)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Profile
            </button>
          </div>
        ))}
      </div>

      {employees.length === 0 && (
        <div className="text-center py-12">
          <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No employees added yet</p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-4 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200"
          >
            Add Your First Employee
          </button>
        </div>
      )}
    </div>
  );
};