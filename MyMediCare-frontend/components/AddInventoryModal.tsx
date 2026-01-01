import React, { useState, useEffect } from 'react';
import { mockApi } from '../services/mockBackend';
import { Medicine } from '../types';
import { X, Loader2 } from 'lucide-react';

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

const AddInventoryModal: React.FC<Props> = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filteredMeds, setFilteredMeds] = useState<Medicine[]>([]);
  
  const [selectedMedId, setSelectedMedId] = useState('');
  
  const [formData, setFormData] = useState({
    batchNumber: '',
    expiryDate: '',
    section: '',
    boxName: '',
    quantity: 1,
    mrp: '',
    purchasePrice: ''
  });

  // Load meds for selection
  useEffect(() => {
    // In real app, might want an async search dropdown, but here we load all for mock
    mockApi.searchMedicines('', true).then(res => {
        setMedicines(res);
        setFilteredMeds(res);
    });
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFilteredMeds(medicines.filter(m => m.name.toLowerCase().includes(q)));
  }, [search, medicines]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedId) return;

    setLoading(true);
    try {
        await mockApi.addInventoryBatch({
            medicineId: selectedMedId,
            batchNumber: formData.batchNumber,
            expiryDate: new Date(formData.expiryDate).toISOString(),
            section: formData.section,
            boxName: formData.boxName,
            quantity: Number(formData.quantity),
            mrp: Number(formData.mrp),
            purchasePrice: Number(formData.purchasePrice)
        });
        onSuccess();
    } catch (err) {
        alert('Error adding batch');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="flex justify-between items-center p-4 border-b">
                <h3 className="font-bold text-lg">Add Inventory Batch</h3>
                <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
                
                {/* Medicine Search Select */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Medicine</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="w-full border rounded p-2 mb-2" 
                            placeholder="Search medicine..."
                            value={search}
                            onChange={e => { setSearch(e.target.value); setSelectedMedId(''); }}
                        />
                        {search && !selectedMedId && (
                            <div className="absolute w-full bg-white border shadow-lg max-h-40 overflow-auto z-10 rounded">
                                {filteredMeds.map(m => (
                                    <div 
                                        key={m.id} 
                                        className="p-2 hover:bg-blue-50 cursor-pointer text-sm border-b"
                                        onClick={() => {
                                            setSelectedMedId(m.id);
                                            setSearch(m.name);
                                        }}
                                    >
                                        <div className="font-bold">{m.name}</div>
                                        <div className="text-xs text-gray-500">{m.brand}</div>
                                    </div>
                                ))}
                                {filteredMeds.length === 0 && <div className="p-2 text-gray-400 text-sm">No matches</div>}
                            </div>
                        )}
                    </div>
                    {selectedMedId && <div className="text-xs text-green-600 font-medium">Selected: {medicines.find(m=>m.id===selectedMedId)?.name}</div>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Batch Number</label>
                        <input required className="w-full mt-1 border rounded p-2" 
                            value={formData.batchNumber} onChange={e => setFormData({...formData, batchNumber: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
                        <input required type="date" className="w-full mt-1 border rounded p-2" 
                            value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})} />
                    </div>
                </div>

                {/* Price Fields */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">MRP</label>
                        <input required type="number" min="0" step="0.01" className="w-full mt-1 border rounded p-2" 
                            value={formData.mrp} onChange={e => setFormData({...formData, mrp: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Purchase Price</label>
                        <input required type="number" min="0" step="0.01" className="w-full mt-1 border rounded p-2" 
                            value={formData.purchasePrice} onChange={e => setFormData({...formData, purchasePrice: e.target.value})} />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Section</label>
                        <input required className="w-full mt-1 border rounded p-2" placeholder="Rack A"
                            value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Box</label>
                        <input required className="w-full mt-1 border rounded p-2" placeholder="Box 1"
                            value={formData.boxName} onChange={e => setFormData({...formData, boxName: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Quantity</label>
                        <input required type="number" min="1" className="w-full mt-1 border rounded p-2" 
                            value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} />
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                    <button type="submit" disabled={loading || !selectedMedId} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center disabled:opacity-50">
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Add Stock
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default AddInventoryModal;