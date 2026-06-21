import React, { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Chip,
  Divider, CircularProgress, Accordion, AccordionSummary,
  AccordionDetails, Grid
} from '@mui/material';
import { ExpandMore, LocalShipping } from '@mui/icons-material';
import { orderAPI } from '../api/services';

const statusColors = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PROCESSING: 'info',
  SHIPPED: 'primary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

const paymentColors = {
  PENDING: 'warning',
  PAID: 'success',
  FAILED: 'error',
  REFUNDED: 'default',
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMyOrders()
      .then((res) => setOrders(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
      <CircularProgress sx={{ color: '#C9A84C' }} />
    </Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mb: 1 }}>
        My Orders
      </Typography>
      <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mb: 4 }} />

      {orders.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <LocalShipping sx={{ fontSize: 80, color: '#333', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#B0A080' }}>No orders yet.</Typography>
        </Box>
      ) : (
        orders.map((order) => (
          <Accordion key={order.id} sx={{ mb: 2, backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: '#C9A84C' }} />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', flexWrap: 'wrap' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {order.orderNumber}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#B0A080' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Chip
                    label={order.status}
                    color={statusColors[order.status] || 'default'}
                    size="small"
                  />
                  <Chip
                    label={`Payment: ${order.paymentStatus}`}
                    color={paymentColors[order.paymentStatus] || 'default'}
                    size="small"
                    variant="outlined"
                  />
                  <Typography variant="subtitle1" sx={{ color: '#C9A84C', fontWeight: 700, ml: 1 }}>
                    Rs.{Number(order.totalAmount).toLocaleString('en-IN')}
                  </Typography>
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Divider sx={{ borderColor: '#2A2A2A', mb: 2 }} />

              {/* Order Items */}
              {order.orderItems?.map((item) => (
                <Box key={item.id} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                  <Box
                    component="img"
                    src={item.product?.imageUrl || 'https://via.placeholder.com/60'}
                    alt={item.product?.name}
                    sx={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 1 }}
                  />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle2">{item.product?.name}</Typography>
                    <Typography variant="caption" sx={{ color: '#B0A080' }}>
                      Qty: {item.quantity} × Rs.{Number(item.unitPrice).toLocaleString('en-IN')}
                    </Typography>
                  </Box>
                  <Typography variant="subtitle2" sx={{ color: '#C9A84C' }}>
                    Rs.{Number(item.totalPrice).toLocaleString('en-IN')}
                  </Typography>
                </Box>
              ))}

              <Divider sx={{ borderColor: '#2A2A2A', my: 2 }} />

              {/* Price Breakdown */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ color: '#B0A080', mb: 0.5 }}>
                    Shipping to: {order.shippingCity} - {order.shippingPincode}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#B0A080' }}>
                    Phone: {order.shippingPhone}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} sx={{ textAlign: { sm: 'right' } }}>
                  <Typography variant="body2" sx={{ color: '#B0A080' }}>
                    Subtotal: Rs.{Number(order.subtotal).toLocaleString('en-IN')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#B0A080' }}>
                    GST: Rs.{Number(order.taxAmount).toLocaleString('en-IN')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#B0A080' }}>
                    Shipping: {Number(order.shippingCharge) === 0 ? 'FREE' : `Rs.${order.shippingCharge}`}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#C9A84C', fontWeight: 700, mt: 1 }}>
                    Total: Rs.{Number(order.totalAmount).toLocaleString('en-IN')}
                  </Typography>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Container>
  );
};

export default OrdersPage;
