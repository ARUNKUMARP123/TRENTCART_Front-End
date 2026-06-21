import React, { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardContent,
  Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody,
  Select, MenuItem, FormControl, Button, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions, CircularProgress, Chip
} from '@mui/material';
import {
  TrendingUp, ShoppingCart, People, Inventory,
  Add, Edit, Delete
} from '@mui/icons-material';
import { adminAPI, productAPI } from '../api/services';
import { toast } from 'react-toastify';

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ p: 2 }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" sx={{ color: '#B0A080', mb: 1 }}>{title}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 700, color }}>{value}</Typography>
        </Box>
        <Box sx={{ p: 1.5, backgroundColor: `${color}22`, borderRadius: 2 }}>
          {React.cloneElement(icon, { sx: { color, fontSize: 28 } })}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const AdminDashboardPage = () => {
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productDialog, setProductDialog] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', brand: '', price: '', originalPrice: '',
    stockQuantity: '', description: '', movementType: '',
    caseMaterial: '', caseDiameter: '', dialColor: '',
    strapMaterial: '', waterResistance: '', imageUrl: ''
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, ordersRes, productsRes, usersRes] = await Promise.all([
          adminAPI.getDashboard(),
          adminAPI.getAllOrders({ page: 0, size: 50 }),
          productAPI.getAll({ page: 0, size: 100 }),
          adminAPI.getAllUsers(),
        ]);
        setStats(statsRes.data.data || {});
        setOrders(ordersRes.data.data?.content || []);
        setProducts(productsRes.data.data?.content || []);
        setUsers(usersRes.data.data || []);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      await adminAPI.updateOrderStatus(orderId, status);
      setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success('Order status updated');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const openProductDialog = (product = null) => {
    if (product) {
      setEditProduct(product);
      setProductForm({ ...product });
    } else {
      setEditProduct(null);
      setProductForm({
        name: '', brand: '', price: '', originalPrice: '',
        stockQuantity: '', description: '', movementType: '',
        caseMaterial: '', caseDiameter: '', dialColor: '',
        strapMaterial: '', waterResistance: '', imageUrl: ''
      });
    }
    setProductDialog(true);
  };

  const handleSaveProduct = async () => {
    try {
      if (editProduct) {
        await adminAPI.updateProduct(editProduct.id, productForm);
        toast.success('Product updated');
      } else {
        await adminAPI.createProduct(productForm);
        toast.success('Product created');
      }
      setProductDialog(false);
      const res = await productAPI.getAll({ page: 0, size: 100 });
      setProducts(res.data.data?.content || []);
    } catch (err) {
      toast.error('Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await adminAPI.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
      toast.success('Product deleted');
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
      <CircularProgress sx={{ color: '#C9A84C' }} />
    </Box>
  );

  const statusColors = { PENDING: 'warning', CONFIRMED: 'info', SHIPPED: 'primary', DELIVERED: 'success', CANCELLED: 'error' };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mb: 1 }}>
        Admin Dashboard
      </Typography>
      <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mb: 4 }} />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Total Revenue" value={`Rs.${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`}
                    icon={<TrendingUp />} color="#C9A84C" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Total Orders" value={stats.totalOrders || 0}
                    icon={<ShoppingCart />} color="#4CAF50" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Pending Orders" value={stats.pendingOrders || 0}
                    icon={<Inventory />} color="#FF9800" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Total Users" value={users.length}
                    icon={<People />} color="#2196F3" />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Tabs value={tab} onChange={(_, v) => setTab(v)}
            sx={{ mb: 3, borderBottom: '1px solid #2A2A2A' }}>
        <Tab label="Orders" />
        <Tab label="Products" />
        <Tab label="Users" />
      </Tabs>

      {/* Orders Tab */}
      {tab === 0 && (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
                <TableCell sx={{ color: '#C9A84C' }}>Order No.</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Customer</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Date</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Amount</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Payment</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ color: '#C9A84C', fontWeight: 700, fontSize: '0.8rem' }}>
                    {order.orderNumber}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{order.user?.fullName}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', color: '#B0A080' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>
                    Rs.{Number(order.totalAmount).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>
                    <Chip label={order.paymentStatus} size="small"
                          color={order.paymentStatus === 'PAID' ? 'success' : 'warning'} />
                  </TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                      <Select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        sx={{ fontSize: '0.8rem' }}
                      >
                        {['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED'].map(s => (
                          <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {/* Products Tab */}
      {tab === 1 && (
        <Box>
          <Button variant="contained" startIcon={<Add />}
                  onClick={() => openProductDialog()} sx={{ mb: 2 }}>
            Add Product
          </Button>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
                  <TableCell sx={{ color: '#C9A84C' }}>Name</TableCell>
                  <TableCell sx={{ color: '#C9A84C' }}>Brand</TableCell>
                  <TableCell sx={{ color: '#C9A84C' }}>Price</TableCell>
                  <TableCell sx={{ color: '#C9A84C' }}>Stock</TableCell>
                  <TableCell sx={{ color: '#C9A84C' }}>Rating</TableCell>
                  <TableCell sx={{ color: '#C9A84C' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell sx={{ maxWidth: 200, fontSize: '0.8rem' }}>{p.name}</TableCell>
                    <TableCell sx={{ fontSize: '0.8rem', color: '#B0A080' }}>{p.brand}</TableCell>
                    <TableCell>Rs.{Number(p.price).toLocaleString('en-IN')}</TableCell>
                    <TableCell>
                      <Chip label={p.stockQuantity}
                            color={p.stockQuantity > 5 ? 'success' : p.stockQuantity > 0 ? 'warning' : 'error'}
                            size="small" />
                    </TableCell>
                    <TableCell sx={{ color: '#C9A84C' }}>{p.rating}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button size="small" startIcon={<Edit />}
                                onClick={() => openProductDialog(p)} sx={{ color: '#C9A84C', minWidth: 0 }}>
                          Edit
                        </Button>
                        <Button size="small" startIcon={<Delete />}
                                onClick={() => handleDeleteProduct(p.id)} sx={{ color: '#F44336', minWidth: 0 }}>
                          Del
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
      )}

      {/* Users Tab */}
      {tab === 2 && (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
                <TableCell sx={{ color: '#C9A84C' }}>Name</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Email</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Phone</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Role</TableCell>
                <TableCell sx={{ color: '#C9A84C' }}>Joined</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{u.fullName}</TableCell>
                  <TableCell sx={{ color: '#B0A080', fontSize: '0.85rem' }}>{u.email}</TableCell>
                  <TableCell sx={{ fontSize: '0.85rem' }}>{u.phone || '—'}</TableCell>
                  <TableCell>
                    <Chip label={u.role} size="small"
                          color={u.role === 'ADMIN' ? 'warning' : 'default'} />
                  </TableCell>
                  <TableCell sx={{ color: '#B0A080', fontSize: '0.8rem' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {/* Product Dialog */}
      <Dialog open={productDialog} onClose={() => setProductDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#1A1A1A', fontFamily: '"Playfair Display", serif' }}>
          {editProduct ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: '#1A1A1A', pt: 2 }}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            {[
              ['name','Name',12], ['brand','Brand',6], ['movementType','Movement',6],
              ['price','Price (Rs.)',6], ['originalPrice','Original Price',6],
              ['stockQuantity','Stock Quantity',6], ['caseDiameter','Case Diameter',6],
              ['dialColor','Dial Color',6], ['strapMaterial','Strap Material',6],
              ['caseMaterial','Case Material',6], ['waterResistance','Water Resistance',6],
              ['imageUrl','Image URL',12], ['description','Description',12],
            ].map(([key, label, cols]) => (
              <Grid key={key} >
                <TextField
                  fullWidth label={label} size="small"
                  value={productForm[key] || ''}
                  onChange={(e) => setProductForm({ ...productForm, [key]: e.target.value })}
                  multiline={key === 'description'} rows={key === 'description' ? 3 : 1}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: '#1A1A1A', px: 3, pb: 2 }}>
          <Button onClick={() => setProductDialog(false)} sx={{ color: '#B0A080' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveProduct}>
            {editProduct ? 'Save Changes' : 'Add Product'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboardPage;