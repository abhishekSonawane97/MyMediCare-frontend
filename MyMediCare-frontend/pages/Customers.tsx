import React, { useState, useEffect } from 'react';
import { mockApi } from '../services/mockBackend';
import { Customer } from '../types';
import { Search, Plus, User, Phone, Calendar, ArrowRight, Package, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';


const Customers: React.FC = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    
    const [refillFilterEnabled, setRefillFilterEnabled] = useState(false);
    const [refillDays, setRefillDays] = useState<number>(0);

  const filteredCustomers = React.useMemo(() => {
  if (!refillFilterEnabled) return customers;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return customers.filter(c => {
    if (!c.nextRefillDate) return false;

    const refillDate = new Date(c.nextRefillDate);
    refillDate.setHours(0, 0, 0, 0);

    const diffInDays =
      Math.round((refillDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    return diffInDays === refillDays;
  });
}, [customers, refillFilterEnabled, refillDays]);


  useEffect(() => {
    fetchCustomers();
  }, [query]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await mockApi.searchCustomers(query);
      setCustomers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
       {/* Header */}
       <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-2">
                <div className="bg-blue-600 p-2 rounded text-white">
                    <Package className="w-5 h-5" />
                </div>
                <span className="font-bold text-xl text-gray-800 hidden sm:block">MedFinder</span>
             </div>
             
             {/* Nav Links */}
             <nav className="flex gap-4">
                <Link to="/" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-900">Inventory</Link>
                <Link to="/customers" className="px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md flex items-center gap-1">
                    <Users className="w-4 h-4" /> Customers
                </Link>
             </nav>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end text-sm text-gray-600 hidden md:block">
                <span className="font-medium">{user?.username}</span>
                <span className="text-xs text-gray-400">Admin</span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
         
         <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Customer Management</h1>
            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
            >
                <Plus className="w-4 h-4" /> Add Customer
            </button>
         </div>

         {/* Search */}
         <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex gap-4">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                    type="text" 
                    placeholder="Search by name, phone, or notes..." 
                    className="w-full pl-10 pr-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>
         </div>

        {/* filter  */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-4 flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
            type="checkbox"
            checked={refillFilterEnabled}
            onChange={e => setRefillFilterEnabled(e.target.checked)}
            />
            Check upcoming refills
        </label>

        {refillFilterEnabled && (
            <input
            type="number"
            className="w-32 border rounded px-2 py-1 text-sm"
            value={refillDays}
            onChange={e => setRefillDays(Number(e.target.value))}
            placeholder="Days"
            />
        )}
        </div>

         {/* List */}
         <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Active Medicines</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Refill</th>
                        <th className="px-6 py-3 text-right"></th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                        <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading...</td></tr>
                    ) : filteredCustomers.length === 0 ? (
                        <tr><td colSpan={5} className="p-8 text-center text-gray-500">No customers found.</td></tr>
                    ) : (
                        filteredCustomers.map(c => (
                            <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/customers/${c.id}`)}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                            {c.name.charAt(0)}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{c.name}</div>
                                            {c.notes && <div className="text-xs text-gray-500">{c.notes}</div>}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-500">
                                        <Phone className="w-4 h-4 mr-2" /> {c.phoneNumber}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        {c.medicineCount || 0} Medicines
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {c.nextRefillDate ? (
                                        <div className="flex items-center text-blue-600 font-medium">
                                            <Calendar className="w-4 h-4 mr-2" />
                                            {new Date(c.nextRefillDate).toLocaleDateString()}
                                        </div>
                                    ) : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <ArrowRight className="w-5 h-5 text-gray-400" />
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
         </div>
      </div>
      
      {isAddModalOpen && (
          <AddCustomerModal onClose={() => setIsAddModalOpen(false)} onSuccess={() => { setIsAddModalOpen(false); fetchCustomers(); }} />
      )}
    </div>
  );
};

// Simple Internal Component for Adding Customer
const AddCustomerModal: React.FC<{onClose: ()=>void, onSuccess: ()=>void}> = ({onClose, onSuccess}) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await mockApi.addCustomer({ name, phoneNumber: phone, notes });
            onSuccess();
        } catch (err) {
            alert('Failed to add customer. Phone number might be duplicate.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Add New Customer</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input required className="w-full border rounded p-2" value={name} onChange={e=>setName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                        <input required className="w-full border rounded p-2" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91..." />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Notes (Medical History)</label>
                        <textarea className="w-full border rounded p-2" value={notes} onChange={e=>setNotes(e.target.value)} />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
                            {loading ? 'Saving...' : 'Save Customer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Customers;