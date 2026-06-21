import API from './axiosInstance';

// Auth
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/profile'),
};

// Products
export const productAPI = {
  getAll: (params) => API.get('/products', { params }),
  getById: (id) => API.get(`/products/${id}`),
  getByCategory: (categoryId, params) => API.get(`/products/category/${categoryId}`, { params }),
  search: (keyword, params) => API.get('/products/search', { params: { keyword, ...params } }),
  getFeatured: () => API.get('/products/featured'),
  getTopRated: () => API.get('/products/top-rated'),
  filterByPrice: (min, max, params) => API.get('/products/filter/price', { params: { min, max, ...params } }),
};

// Cart
export const cartAPI = {
  getCart: () => API.get('/cart'),
  addToCart: (productId, quantity) => API.post('/cart/add', { productId, quantity }),
  updateQuantity: (cartItemId, quantity) => API.put(`/cart/${cartItemId}`, { quantity }),
  removeItem: (cartItemId) => API.delete(`/cart/${cartItemId}`),
  clearCart: () => API.delete('/cart/clear'),
  getCount: () => API.get('/cart/count'),
};

// Orders
export const orderAPI = {
  placeOrder: (data) => API.post('/orders/place', data),
  getMyOrders: () => API.get('/orders/my'),
  getOrder: (id) => API.get(`/orders/${id}`),
};

// Payment
export const paymentAPI = {
  createRazorpayOrder: (orderId) => API.post(`/payments/create-order/${orderId}`),
  verifyPayment: (data) => API.post('/payments/verify', data),
};

// Admin
export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  // Products
  createProduct: (data) => API.post('/admin/products', data),
  updateProduct: (id, data) => API.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => API.delete(`/admin/products/${id}`),
  updateStock: (id, quantity) => API.patch(`/admin/products/${id}/stock`, { quantity }),
  // Categories
  getCategories: () => API.get('/admin/categories'),
  createCategory: (data) => API.post('/admin/categories', data),
  // Orders
  getAllOrders: (params) => API.get('/admin/orders', { params }),
  updateOrderStatus: (id, status) => API.patch(`/admin/orders/${id}/status`, { status }),
  // Users
  getAllUsers: () => API.get('/admin/users'),
};
