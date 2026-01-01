import { Medicine, InventoryItem, MedicineWithStock, User, Customer, CustomerMedicine } from '../types';

// Dynamically determine API URL based on frontend location
const getApiUrl = () => {
    if (window.location.port === '5678') return '/api';
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') return `http://127.0.0.1:5678/api`;
    const protocol = window.location.protocol; 
    return `${protocol}//${hostname}:5678/api`;
};

const API_URL = getApiUrl();

const getToken = () => {
  const userStr = localStorage.getItem('medfinder_user');
  return userStr ? JSON.parse(userStr).token : '';
};

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `Request failed: ${res.status}`);
  }
  return res.json();
};

export const mockApi = {
  checkHealth: async (): Promise<boolean> => {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${API_URL}/health`, { signal: controller.signal });
        clearTimeout(timeoutId);
        return res.ok;
    } catch (e) { return false; }
  },

  // --- Auth ---
  login: async (username: string, password: string): Promise<User> => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const user = await handleResponse(res);
    localStorage.setItem('medfinder_user', JSON.stringify(user));
    return user;
  },

  logout: async () => { localStorage.removeItem('medfinder_user'); },

  getCurrentUser: (): User | null => {
    const u = localStorage.getItem('medfinder_user');
    return u ? JSON.parse(u) : null;
  },

  // --- Medicine & Inventory ---
  searchMedicines: async (query: string, includeExpired: boolean): Promise<MedicineWithStock[]> => {
    const params = new URLSearchParams({ q: query, includeExpired: String(includeExpired) });
    const res = await fetch(`${API_URL}/medicines/search?${params}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  incrementClickCount: async (id: string) => {
    await fetch(`${API_URL}/medicines/${id}/click`, { method: 'POST', headers: getHeaders() });
  },

  addMedicine: async (data: Partial<Medicine>) => {
    const res = await fetch(`${API_URL}/medicines`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  addInventoryBatch: async (data: Partial<InventoryItem>) => {
    const res = await fetch(`${API_URL}/inventory`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  deleteInventoryItem: async (id: string) => {
    const res = await fetch(`${API_URL}/inventory/${id}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(res);
  },

  // --- CUSTOMER APIs (New) ---
  
  searchCustomers: async (query: string): Promise<Customer[]> => {
    const res = await fetch(`${API_URL}/customers/search?q=${query}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  getCustomerById: async (id: string): Promise<Customer> => {
    const res = await fetch(`${API_URL}/customers/${id}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  addCustomer: async (data: Partial<Customer>): Promise<Customer> => {
    const res = await fetch(`${API_URL}/customers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  getCustomerMedicines: async (customerId: string): Promise<CustomerMedicine[]> => {
    const res = await fetch(`${API_URL}/customer-medicines/${customerId}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  addCustomerMedicine: async (data: Partial<CustomerMedicine>): Promise<CustomerMedicine> => {
    const res = await fetch(`${API_URL}/customer-medicines`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  updateCustomerMedicine: async (id: string, data: Partial<CustomerMedicine>): Promise<CustomerMedicine> => {
    const res = await fetch(`${API_URL}/customer-medicines/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  
  deleteCustomerMedicine: async (id: string) => {
    const res = await fetch(`${API_URL}/customer-medicines/${id}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(res);
  }
};