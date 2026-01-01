import React from 'react';
import { MedicineWithStock, StockStatus } from '../types';
import { mockApi } from '../services/mockBackend';
import { X, Trash2, MapPin, Calendar, Box, Tag } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  medicine: MedicineWithStock;
  onClose: () => void;
  onUpdate: () => void;
}

const MedicineDetailModal: React.FC<Props> = ({ medicine, onClose, onUpdate }) => {
  
  const handleDeleteBatch = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this batch?')) {
      await mockApi.deleteInventoryItem(id);
      onUpdate();
      onClose(); // Close to force refresh for now, or could refetch
    }
  };

  const isExpired = (dateStr: string) => new Date(dateStr) < new Date();
  const isNearExpiry = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const thirtyDays = new Date();
    thirtyDays.setDate(now.getDate() + 30);
    return d > now && d <= thirtyDays;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50">
          <div className="flex gap-4">
             <div className="w-20 h-20 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex-shrink-0">
                <img src={medicine.imageUrl} alt={medicine.name} className="w-full h-full object-cover" />
             </div>
             <div>
                <h2 className="text-2xl font-bold text-gray-900">{medicine.name}</h2>
                <p className="text-gray-600 font-medium">{medicine.brand}</p>
                <div className="flex gap-2 mt-2">
                    {medicine.salts.map(salt => (
                        <span key={salt} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs border border-blue-100">
                            {salt}
                        </span>
                    ))}
                </div>
             </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
             <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4">Inventory Batches</h3>
            
            {medicine.inventory.length === 0 ? (
                <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    No active inventory for this medicine.
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                            <tr>
                                <th className="px-4 py-3">Batch #</th>
                                <th className="px-4 py-3">Location</th>
                                <th className="px-4 py-3">Expiry</th>
                                <th className="px-4 py-3 text-right">MRP</th>
                                <th className="px-4 py-3 text-right">Purch. Price</th>
                                <th className="px-4 py-3 text-right">Qty</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {medicine.inventory.map(item => {
                                const expired = isExpired(item.expiryDate);
                                const near = isNearExpiry(item.expiryDate);

                                return (
                                    <tr key={item.id} className={clsx(
                                        expired ? "bg-red-50" : near ? "bg-yellow-50" : "bg-white"
                                    )}>
                                        <td className="px-4 py-3 font-mono text-gray-700">{item.batchNumber}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1 text-gray-600">
                                                <MapPin className="w-3 h-3" /> {item.section} / {item.boxName}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className={clsx("flex items-center gap-1", 
                                                expired ? "text-red-700 font-bold" : near ? "text-amber-700 font-medium" : "text-gray-700"
                                            )}>
                                                <Calendar className="w-3 h-3" />
                                                {new Date(item.expiryDate).toLocaleDateString()}
                                                {expired && <span className="ml-1 text-[10px] bg-red-200 px-1 rounded uppercase">Exp</span>}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right text-gray-700">{Number(item.mrp || 0).toFixed(2)}</td>
                                        <td className="px-4 py-3 text-right text-gray-500">{Number(item.purchasePrice || 0).toFixed(2)}</td>
                                        <td className="px-4 py-3 text-right font-bold text-gray-900">{item.quantity}</td>
                                        <td className="px-4 py-3 text-center">
                                            <button 
                                                onClick={() => handleDeleteBatch(item.id)}
                                                className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                                title="Delete Batch"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t flex justify-end gap-3 text-sm">
           <button onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 rounded hover:bg-gray-50">
             Close
           </button>
        </div>
      </div>
    </div>
  );
};

export default MedicineDetailModal;