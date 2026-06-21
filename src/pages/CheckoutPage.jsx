import React, { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Typography, TextField, Button,
  Card, Divider, CircularProgress, Stepper, Step, StepLabel
} from '@mui/material';
import { Payment, CheckCircle } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { orderAPI, paymentAPI } from '../api/services';

const steps = ['Shipping Details', 'Payment', 'Confirmation'];

// ✅ Load Razorpay script properly — not inside JSX render
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.cart);
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  // ✅ Field-level validation errors from backend
  const [fieldErrors, setFieldErrors] = useState({});

  const [address, setAddress] = useState({
    shippingAddress: '',
    shippingCity: '',
    shippingPincode: '',
    shippingPhone: '',
  });

  // ✅ Preload Razorpay script on mount — not inside render
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const subtotal = items.reduce((sum, i) => sum + i.priceAtTime * i.quantity, 0);
  const gst = subtotal * 0.18;
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + gst + shipping;

  // ✅ Client-side validation before hitting backend
  const validate = () => {
    const errors = {};
    if (!address.shippingAddress.trim())
      errors.shippingAddress = 'Address is required';
    if (!address.shippingCity.trim())
      errors.shippingCity = 'City is required';
    if (!/^[1-9][0-9]{5}$/.test(address.shippingPincode))
      errors.shippingPincode = 'Enter a valid 6-digit PIN code (cannot start with 0)';
    if (!/^[6-9][0-9]{9}$/.test(address.shippingPhone))
      errors.shippingPhone = 'Enter a valid 10-digit mobile number (start with 6-9)';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFieldErrors({});

    // Validate on client first
    if (!validate()) return;

    setLoading(true);
    try {
      // Step 1: Create order in backend
      const orderRes = await orderAPI.placeOrder(address);
      const order = orderRes.data.data;
      setPlacedOrder(order);

      // Step 2: Create Razorpay order
      const payRes = await paymentAPI.createRazorpayOrder(order.id);
      const payData = payRes.data.data;

      // Step 3: Load Razorpay and open popup
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.info('Razorpay not available. Order saved as PENDING.');
        setActiveStep(2);
        return;
      }

      const options = {
        key: payData.keyId,
        amount: payData.amount,
        currency: payData.currency || 'INR',
        name: 'TrendCart',
        description: `Order #${order.orderNumber}`,
        order_id: payData.razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentAPI.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setActiveStep(2);
            toast.success('Payment successful! Order confirmed.');
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: {
          contact: address.shippingPhone,
        },
        theme: { color: '#C9A84C' },
        modal: {
          ondismiss: () => {
            toast.info('Payment cancelled. Your order is saved.');
            setActiveStep(2);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      setActiveStep(1);

    } catch (err) {
      // ✅ Show field-level errors from backend if available
      const data = err.response?.data;
      if (data?.data && typeof data.data === 'object') {
        // Backend returned field errors map e.g. { shippingPincode: "..." }
        setFieldErrors(data.data);
        toast.error('Please fix the highlighted fields');
      } else {
        toast.error(data?.message || 'Failed to place order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && activeStep !== 2) {
    navigate('/cart');
    return null;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mb: 1 }}>
        Checkout
      </Typography>
      <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mb: 4 }} />

      <Stepper activeStep={activeStep} sx={{ mb: 5 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Step 0 — Shipping address */}
      {activeStep === 0 && (
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3, fontFamily: '"Playfair Display", serif' }}>
                Shipping Address
              </Typography>
              <Box component="form" onSubmit={handlePlaceOrder}>
                <TextField
                  fullWidth label="Full Address" multiline rows={2}
                  value={address.shippingAddress} required sx={{ mb: 2 }}
                  error={!!fieldErrors.shippingAddress}
                  helperText={fieldErrors.shippingAddress}
                  onChange={(e) => setAddress({ ...address, shippingAddress: e.target.value })}
                />
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth label="City" value={address.shippingCity} required
                      error={!!fieldErrors.shippingCity}
                      helperText={fieldErrors.shippingCity}
                      onChange={(e) => setAddress({ ...address, shippingCity: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth label="PIN Code" value={address.shippingPincode} required
                      slotProps={{ htmlInput: { maxLength: 6 } }}
                      error={!!fieldErrors.shippingPincode}
                      helperText={fieldErrors.shippingPincode || '6-digit PIN, cannot start with 0'}
                      onChange={(e) => setAddress({ ...address, shippingPincode: e.target.value })}
                    />
                  </Grid>
                </Grid>
                <TextField
                  fullWidth label="Mobile Number" value={address.shippingPhone} required
                  slotProps={{ htmlInput: { maxLength: 10 } }}
                  error={!!fieldErrors.shippingPhone}
                  helperText={fieldErrors.shippingPhone || '10-digit number starting with 6, 7, 8 or 9'}
                  onChange={(e) => setAddress({ ...address, shippingPhone: e.target.value })}
                />
                <Button
                  type="submit" fullWidth variant="contained" size="large"
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Payment />}
                  disabled={loading} sx={{ mt: 3, py: 1.5 }}
                >
                  {loading ? 'Processing...' : 'Place Order & Pay'}
                </Button>
              </Box>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontFamily: '"Playfair Display", serif' }}>
                Order Summary
              </Typography>
              {items.map((item) => (
                <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {item.product?.name} ×{item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    ₹{(item.priceAtTime * item.quantity).toLocaleString('en-IN')}
                  </Typography>
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              {[
                ['Subtotal', `₹${subtotal.toLocaleString('en-IN')}`],
                ['GST (18%)', `₹${Math.round(gst).toLocaleString('en-IN')}`],
                ['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`],
              ].map(([label, value]) => (
                <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography sx={{ color: 'text.secondary' }}>{label}</Typography>
                  <Typography>{value}</Typography>
                </Box>
              ))}
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6" sx={{ color: '#C9A84C', fontWeight: 700 }}>
                  ₹{Math.round(total).toLocaleString('en-IN')}
                </Typography>
              </Box>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Step 1 — Payment in progress */}
      {activeStep === 1 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#C9A84C', mb: 3 }} size={60} />
          <Typography variant="h5">Complete payment in the Razorpay window...</Typography>
        </Box>
      )}

      {/* Step 2 — Confirmation */}
      {activeStep === 2 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CheckCircle sx={{ fontSize: 80, color: '#4CAF50', mb: 3 }} />
          <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mb: 2 }}>
            Order Placed!
          </Typography>
          {placedOrder && (
            <Typography variant="h6" sx={{ color: '#C9A84C', mb: 2 }}>
              Order #{placedOrder.orderNumber}
            </Typography>
          )}
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
            Thank you for your purchase. You will receive a confirmation shortly.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/orders')} sx={{ mr: 2 }}>
            View My Orders
          </Button>
          <Button variant="outlined" onClick={() => navigate('/products')}
            sx={{ borderColor: '#C9A84C', color: '#C9A84C' }}>
            Continue Shopping
          </Button>
        </Box>
      )}
    </Container>
  );
};

export default CheckoutPage;