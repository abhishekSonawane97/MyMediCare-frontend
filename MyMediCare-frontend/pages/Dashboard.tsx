import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../App';
import { mockApi } from '../services/mockBackend';
import { MedicineWithStock, StockStatus } from '../types';
import { 
  Search, LogOut, Plus, AlertTriangle, XCircle, CheckCircle, 
  Package, Box as BoxIcon, AlertOctagon, Users
} from 'lucide-react';
import { Link } from 'react-router-dom'; // Import Link
import clsx from 'clsx';
import MedicineDetailModal from '../components/MedicineDetailModal';
import AddMedicineModal from '../components/AddMedicineModal';
import AddInventoryModal from '../components/AddInventoryModal';

const Dashboard: React.FC = () => {
  const { logout, user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MedicineWithStock[]>([]);
  const [loading, setLoading] = useState(false);
  const [includeExpired, setIncludeExpired] = useState(false);
  
  // Selection & Modal State
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineWithStock | null>(null);
  
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [isAddInvOpen, setIsAddInvOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // --- Fetch Data ---
  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const data = await mockApi.searchMedicines(query, includeExpired);
      setResults(data);
      setSelectedIndex(0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [query, includeExpired]);

  // Debounce search
  useEffect(() => {
    const timeout = setTimeout(fetchResults, 300);
    return () => clearTimeout(timeout);
  }, [fetchResults]);

  // --- Keyboard Shortcuts ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Global keys
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // If modal is open, don't handle navigation
      if (selectedMedicine || isAddMedOpen || isAddInvOpen) {
        if (e.key === 'Escape') {
            setSelectedMedicine(null);
            setIsAddMedOpen(false);
            setIsAddInvOpen(false);
        }
        return;
      }

      // List Navigation
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        if (results[selectedIndex]) {
           handleSelectMedicine(results[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [results, selectedIndex, selectedMedicine, isAddMedOpen, isAddInvOpen]);

  // Scroll active item into view
  useEffect(() => {
    const activeItem = document.getElementById(`med-row-${selectedIndex}`);
    if (activeItem) {
      activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIndex]);

  const handleSelectMedicine = async (med: MedicineWithStock) => {
    await mockApi.incrementClickCount(med.id);
    setSelectedMedicine(med);
  };

  const refreshData = () => {
    fetchResults();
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
                <Link to="/" className="px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md">Inventory</Link>
                <Link to="/customers" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1">
                    <Users className="w-4 h-4" /> Customers
                </Link>
             </nav>
          </div>
          
          <div className="flex-1 max-w-xl mx-4 relative hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, brand, salt... (/)"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end text-sm text-gray-600 hidden md:block">
                <span className="font-medium">{user?.username}</span>
                <span className="text-xs text-gray-400">Admin</span>
             </div>
             <button onClick={logout} className="p-2 text-gray-500 hover:text-red-600 transition-colors" title="Logout">
                <LogOut className="w-5 h-5" />
             </button>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
             <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={includeExpired} 
                  onChange={(e) => setIncludeExpired(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                Show Expired Stock
             </label>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setIsAddMedOpen(true)}
             className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
           >
             <Plus className="w-4 h-4" /> New Medicine
           </button>
           <button 
             onClick={() => setIsAddInvOpen(true)}
             className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm"
           >
             <BoxIcon className="w-4 h-4" /> Add Batch
           </button>
        </div>
      </div>

      {/* Main List */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full" ref={listRef}>
         <div className="bg-white shadow rounded-lg overflow-hidden min-h-[500px] flex flex-col">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
               <div className="col-span-5 sm:col-span-4">Medicine</div>
               <div className="col-span-3 sm:col-span-2 hidden sm:block">Category</div>
               <div className="col-span-4 sm:col-span-2 text-right sm:text-left">Stock</div>
               <div className="col-span-3 sm:col-span-2 hidden sm:block">Expiry</div>
               <div className="col-span-3 sm:col-span-2 text-right">Status</div>
            </div>

            {/* Table Body */}
            {loading ? (
                <div className="flex-1 flex justify-center items-center text-gray-400">Loading...</div>
            ) : results.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center items-center text-gray-400">
                    <Search className="w-12 h-12 mb-2 opacity-20" />
                    <p>No medicines found.</p>
                </div>
            ) : (
                <div className="divide-y divide-gray-100">
                   {results.map((med, idx) => (
                      <div 
                        key={med.id}
                        id={`med-row-${idx}`}
                        onClick={() => handleSelectMedicine(med)}
                        className={clsx(
                          "grid grid-cols-12 gap-4 px-6 py-4 items-center cursor-pointer transition-colors duration-150",
                          selectedIndex === idx ? "bg-blue-50 ring-1 ring-inset ring-blue-500" : "hover:bg-gray-50",
                          med.status === StockStatus.OUT_OF_STOCK && "opacity-60",
                          med.status === StockStatus.EXPIRED && "opacity-75 bg-red-50 hover:bg-red-100"
                        )}
                      >
                         {/* Name & Brand */}
                         <div className="col-span-5 sm:col-span-4 flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0 overflow-hidden hidden sm:block">
                               <img src={med.imageUrl} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="overflow-hidden">
                               <div className="font-medium text-gray-900 truncate">{med.name}</div>
                               <div className="text-xs text-gray-500 truncate">{med.brand}</div>
                            </div>
                         </div>
                         
                         {/* Category */}
                         <div className="col-span-3 sm:col-span-2 hidden sm:block text-sm text-gray-600">
                            {med.category}
                         </div>

                         {/* Stock */}
                         <div className="col-span-4 sm:col-span-2 text-right sm:text-left">
                            <span className={clsx("font-mono font-bold", med.totalStock === 0 ? "text-red-500" : "text-gray-900")}>
                               {med.totalStock}
                            </span>
                            <span className="text-xs text-gray-400 ml-1">units</span>
                         </div>

                         {/* Expiry */}
                         <div className="col-span-3 sm:col-span-2 hidden sm:block text-sm">
                            {med.nearestExpiry ? (
                                <span className={clsx(
                                    med.status === StockStatus.NEAR_EXPIRY && "text-amber-600 font-medium",
                                    med.status === StockStatus.EXPIRED && "text-red-600 font-bold"
                                )}>
                                    {new Date(med.nearestExpiry).toLocaleDateString()}
                                </span>
                            ) : (
                                <span className="text-gray-400">-</span>
                            )}
                         </div>

                         {/* Status Badge */}
                         <div className="col-span-3 sm:col-span-2 flex justify-end">
                            <StatusBadge status={med.status} />
                         </div>
                      </div>
                   ))}
                </div>
            )}
         </div>
         <div className="mt-2 text-xs text-gray-400 text-center sm:text-right">
            Press <kbd className="bg-gray-200 px-1 rounded">↓</kbd> <kbd className="bg-gray-200 px-1 rounded">↑</kbd> to navigate, <kbd className="bg-gray-200 px-1 rounded">Enter</kbd> to view details.
         </div>
      </main>

      {/* Modals */}
      {selectedMedicine && (
        <MedicineDetailModal 
          medicine={selectedMedicine} 
          onClose={() => setSelectedMedicine(null)} 
          onUpdate={refreshData}
        />
      )}

      {isAddMedOpen && (
          <AddMedicineModal 
            onClose={() => setIsAddMedOpen(false)}
            onSuccess={() => { setIsAddMedOpen(false); refreshData(); }}
          />
      )}

      {isAddInvOpen && (
          <AddInventoryModal
            onClose={() => setIsAddInvOpen(false)}
            onSuccess={() => { setIsAddInvOpen(false); refreshData(); }}
          />
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: StockStatus }> = ({ status }) => {
    switch (status) {
        case StockStatus.HEALTHY:
            return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle className="w-3 h-3"/> Healthy</span>;
        case StockStatus.NEAR_EXPIRY:
            return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><AlertTriangle className="w-3 h-3"/> Expiring Soon</span>;
        case StockStatus.EXPIRED:
            return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"><AlertOctagon className="w-3 h-3"/> Expired</span>;
        case StockStatus.OUT_OF_STOCK:
            return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"><XCircle className="w-3 h-3"/> Out of Stock</span>;
    }
};

export default Dashboard;