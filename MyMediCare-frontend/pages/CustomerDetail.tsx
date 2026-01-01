import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockApi } from '../services/mockBackend';
import { Customer, CustomerMedicine, Medicine } from '../types';
import { ArrowLeft, Plus, Clock, ShoppingCart, Trash2, AlertTriangle, CheckCircle, Package } from 'lucide-react';
import clsx from 'clsx';

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{id: string}>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [medicines, setMedicines] = useState<CustomerMedicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
        if (!id) return;
        const custData = await mockApi.getCustomerById(id);
        const medData = await mockApi.getCustomerMedicines(id);
        setCustomer(custData);
        setMedicines(medData);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  const handleRefill = async (medId: string, currentDays: number) => {
    if(!window.confirm("Confirm refill? This will update the purchase date to today.")) return;
    await mockApi.updateCustomerMedicine(medId, { 
        lastPurchaseDate: new Date().toISOString(),
        cycleDays: currentDays // Passed to trigger recalculation
    });
    fetchData();
  };

  const handleDelete = async (medId: string) => {
    if(!window.confirm("Stop reminders for this medicine?")) return;
    await mockApi.deleteCustomerMedicine(medId);
    fetchData();
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!customer) return <div className="p-8 text-center text-red-500">Customer not found</div>;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
       <header className="bg-white shadow-sm sticky top-0 z-20">
         <div className="max-w-4xl mx-auto px-4 h-16 flex items-center gap-4">
             <Link to="/customers" className="text-gray-500 hover:text-gray-900"><ArrowLeft /></Link>
             <h1 className="text-xl font-bold">{customer.name}</h1>
         </div>
       </header>

       <main className="max-w-4xl mx-auto px-4 py-8 w-full">
            {/* Customer Info Card */}
            <div className="bg-white p-6 rounded-lg shadow-sm mb-6 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-1">{customer.name}</h2>
                    <div className="text-lg text-gray-600 mb-2">{customer.phoneNumber}</div>
                    {customer.notes && <div className="text-sm bg-yellow-50 text-yellow-800 p-2 rounded inline-block">{customer.notes}</div>}
                </div>
                <div className="text-right">
                    <button 
                        onClick={() => setIsAddMedOpen(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Add Medicine
                    </button>
                </div>
            </div>

            {/* Medicines List */}
            <h3 className="font-bold text-gray-700 mb-4 uppercase text-sm tracking-wide">Refill Schedule</h3>
            <div className="space-y-4">
                {medicines.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded border border-dashed text-gray-400">No medicines tracked for this customer.</div>
                ) : (
                    medicines.map(item => {
                        const daysLeft = Math.ceil((new Date(item.nextRefillDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                        const isUrgent = daysLeft <= 3;
                        const isStockLow = (item.stockAvailable || 0) < item.quantityPerCycle;

                        return (
                            <div key={item.id} className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500 flex flex-col sm:flex-row gap-6">
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-lg font-bold text-gray-900">{item.medicineName}</h4>
                                        <span className={clsx("text-xs font-bold px-2 py-1 rounded", isUrgent ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700")}>
                                            {daysLeft < 0 ? 'Overdue' : `${daysLeft} days left`}
                                        </span>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mt-4">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-gray-400" />
                                            Cycle: <span className="font-medium text-gray-900">{item.cycleDays} Days</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Package className="w-4 h-4 text-gray-400" />
                                            Qty/Cycle: <span className="font-medium text-gray-900">{item.quantityPerCycle}</span>
                                        </div>
                                        <div>
                                            Next Refill: <span className={clsx("font-bold", isUrgent ? "text-red-600" : "text-gray-900")}>
                                                {new Date(item.nextRefillDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div>
                                            Stock: <span className={clsx("font-bold", isStockLow ? "text-red-600" : "text-green-600")}>
                                                {item.stockAvailable} units
                                            </span>
                                            {isStockLow && <span className="text-xs text-red-500 ml-1">(Low)</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-row sm:flex-col gap-2 justify-center border-t sm:border-t-0 sm:border-l pt-4 sm:pt-0 sm:pl-6">
                                    <button 
                                        onClick={() => handleRefill(item.id, item.cycleDays)}
                                        className="flex-1 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded text-sm font-medium flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" /> Record Refill
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(item.id)}
                                        className="flex-1 px-4 py-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded text-sm flex items-center justify-center gap-2"
                                    >
                                        <Trash2 className="w-4 h-4" /> Stop
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
       </main>

       {isAddMedOpen && <AddCustomerMedicineModal customerId={customer.id} onClose={() => setIsAddMedOpen(false)} onSuccess={() => {setIsAddMedOpen(false); fetchData();}} />}
    </div>
  );
};

// Modal for Adding Medicine to Customer
const AddCustomerMedicineModal: React.FC<{customerId: string, onClose: ()=>void, onSuccess: ()=>void}> = ({customerId, onClose, onSuccess}) => {
    const [search, setSearch] = useState('');
    const [meds, setMeds] = useState<Medicine[]>([]);
    const [selectedMedId, setSelectedMedId] = useState('');
    const [quantity, setQuantity] = useState(10);
    const [cycleDays, setCycleDays] = useState(30);
    const [lastPurchaseDate, setLastPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
    
    // Simple medicine search
    useEffect(() => {
        if(search.length > 1) {
            mockApi.searchMedicines(search, false).then(setMeds);
        }
    }, [search]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMedId) return alert("Please select a medicine");
        await mockApi.addCustomerMedicine({
            customerId,
            medicineId: selectedMedId,
            quantityPerCycle: Number(quantity),
            cycleDays: Number(cycleDays),
            lastPurchaseDate,
            reminderDaysBefore: 2
        });
        onSuccess();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Add Recurring Medicine</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Search Medicine</label>
                        <input className="w-full border rounded p-2" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Type to search..." />
                        {search && !selectedMedId && (
                            <div className="border max-h-40 overflow-auto mt-1 rounded bg-white shadow absolute w-64 z-10">
                                {meds.map(m => (
                                    <div key={m.id} className="p-2 hover:bg-gray-100 cursor-pointer" onClick={() => {setSelectedMedId(m.id); setSearch(m.name);}}>
                                        {m.name} <span className="text-gray-400 text-xs">({m.brand})</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Cycle (Days)</label>
                            <input type="number" className="w-full border rounded p-2" value={cycleDays} onChange={e=>setCycleDays(Number(e.target.value))} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Qty / Cycle</label>
                            <input type="number" className="w-full border rounded p-2" value={quantity} onChange={e=>setQuantity(Number(e.target.value))} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Last Purchase Date</label>
                        <input type="date" className="w-full border rounded p-2" value={lastPurchaseDate} onChange={e=>setLastPurchaseDate(e.target.value)} />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Track Medicine</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerDetail;