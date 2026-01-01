import React, { useState } from 'react';
import { mockApi } from '../services/mockBackend';
import { X, Loader2 } from 'lucide-react';

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

const AddMedicineModal: React.FC<Props> = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    saltsStr: '',
    imageUrl: 'https://picsum.photos/200/200'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
        await mockApi.addMedicine({
            name: formData.name,
            brand: formData.brand,
            category: formData.category,
            salts: formData.saltsStr.split(',').map(s => s.trim()).filter(Boolean),
            imageUrl: formData.imageUrl
        });
        onSuccess();
    } catch (err: any) {
        setError(err.message || 'Failed to add medicine');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
                <h3 className="font-bold text-lg">Add New Medicine</h3>
                <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
                {error && <div className="text-red-600 text-sm bg-red-50 p-2 rounded">{error}</div>}
                
                <div>
                    <label className="block text-sm font-medium text-gray-700">Medicine Name</label>
                    <input required className="w-full mt-1 border rounded p-2" 
                        value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Brand</label>
                        <input required className="w-full mt-1 border rounded p-2" 
                            value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
                    </div>
                    <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Category
                    </label>

                    <select
                        required
                        className="w-full mt-1 border rounded p-2 bg-white"
                        value={formData.category}
                        onChange={e =>
                        setFormData({ ...formData, category: e.target.value })
                        }
                    >
                        <option value="">Select category</option>
                        <option value="tablet">Tablet</option>
                        <option value="capsule">Capsule</option>
                        <option value="syrup">Syrup</option>
                        <option value="injection">Injection</option>
                        <option value="cream_ointment">Cream / Ointment</option>
                        <option value="drops">Drops</option>
                        <option value="inhaler">Inhaler</option>
                        <option value="other">Other</option>
                    </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Salts (comma separated)</label>
                    <input required className="w-full mt-1 border rounded p-2" placeholder="e.g. Paracetamol, Caffeine"
                        value={formData.saltsStr} onChange={e => setFormData({...formData, saltsStr: e.target.value})} />
                </div>

                <div className="flex justify-end pt-2">
                    <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                    <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center">
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Save Medicine
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default AddMedicineModal;
