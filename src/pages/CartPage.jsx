import React from 'react';
import {
  Box, Container, Typography, Grid, Card, CardMedia,
  CardContent, IconButton, Button, Divider, Chip, Alert
} from '@mui/material';
import { Add, Remove, Delete, ShoppingBag, ArrowForward } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { updateCartItem, removeCartItem } from '../store/slices/cartSlice';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.cart);

  const subtotal = items.reduce((sum, item) => sum + item.priceAtTime * item.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const gst = subtotal * 0.18;
  const total = subtotal + gst + shipping;

  const handleQuantityChange = async (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    try {
      await dispatch(updateCartItem({ cartItemId: item.id, quantity: newQty })).unwrap();
    } catch (err) {
      toast.error(err || 'Failed to update');
    }
  };

  const handleRemove = async (cartItemId) => {
    try {
      await dispatch(removeCartItem(cartItemId)).unwrap();
      toast.success('Item removed from cart');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  if (items.length === 0) return (
    <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
      <ShoppingBag sx={{ fontSize: 80, color: '#333', mb: 2 }} />
      <Typography variant="h5" sx={{ fontFamily: '"Playfair Display", serif', mb: 1 }}>
        Your Cart Is Empty
      </Typography>
      <Typography variant="body1" sx={{ color: '#B0A080', mb: 4 }}>
        Explore our premium watch collection and find your perfect timepiece.
      </Typography>
      <Button variant="contained" onClick={() => navigate('/products')} size="large">
        Browse Watches
      </Button>
    </Container>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mb: 1 }}>
        Shopping Cart
      </Typography>
      <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mb: 4 }} />

      <Grid container spacing={4}>
        {/* Cart Items */}
        <Grid size={{ xs: 12, md: 8 }}>
          {items.map((item) => (
            <Card key={item.id} sx={{ mb: 2, display: 'flex', alignItems: 'center', p: 2 }}>
              <CardMedia
                component="img"
                sx={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 1, mr: 2 }}
                image={item.product?.imageUrl || 'https://via.placeholder.com/100'}
                alt={item.product?.name}
              />
              <CardContent sx={{ flexGrow: 1, p: 0 }}>
                <Typography variant="overline" sx={{ color: '#C9A84C', fontSize: '0.7rem' }}>
                  {item.product?.brand}
                </Typography>
                <Typography variant="subtitle1" sx={{ fontFamily: '"Playfair Display", serif', mb: 0.5 }}>
                  {item.product?.name}
                </Typography>
                <Typography variant="h6" sx={{ color: '#C9A84C' }}>
                  Rs.{Number(item.priceAtTime).toLocaleString('en-IN')}
                </Typography>
              </CardContent>

              {/* Quantity Controls */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                <IconButton size="small" onClick={() => handleQuantityChange(item, -1)}
                            disabled={loading} sx={{ border: '1px solid #333' }}>
                  <Remove fontSize="small" />
                </IconButton>
                <Typography sx={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>
                  {item.quantity}
                </Typography>
                <IconButton size="small" onClick={() => handleQuantityChange(item, 1)}
                            disabled={loading} sx={{ border: '1px solid #333' }}>
                  <Add fontSize="small" />
                </IconButton>
              </Box>

              {/* Item Total */}
              <Box sx={{ textAlign: 'right', mr: 1 }}>
                <Typography variant="body2" sx={{ color: '#B0A080', fontSize: '0.75rem' }}>Total</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Rs.{(item.priceAtTime * item.quantity).toLocaleString('en-IN')}
                </Typography>
              </Box>

              <IconButton onClick={() => handleRemove(item.id)} sx={{ color: '#F44336' }}>
                <Delete />
              </IconButton>
            </Card>
          ))}
        </Grid>

        {/* Order Summary */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 3, position: 'sticky', top: 80 }}>
            <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif', mb: 3 }}>
              Order Summary
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography sx={{ color: '#B0A080' }}>Subtotal ({items.length} items)</Typography>
              <Typography>Rs.{subtotal.toLocaleString('en-IN')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography sx={{ color: '#B0A080' }}>GST (18%)</Typography>
              <Typography>Rs.{Math.round(gst).toLocaleString('en-IN')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography sx={{ color: '#B0A080' }}>Shipping</Typography>
              {shipping === 0
                ? <Chip label="FREE" color="success" size="small" />
                : <Typography>Rs.{shipping}</Typography>
              }
            </Box>

            <Divider sx={{ borderColor: '#2A2A2A', my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6" sx={{ color: '#C9A84C', fontWeight: 700 }}>
                Rs.{Math.round(total).toLocaleString('en-IN')}
              </Typography>
            </Box>

            {shipping > 0 && (
              <Alert severity="info" sx={{ mb: 2, fontSize: '0.75rem' }}>
                Add Rs.{(999 - subtotal).toLocaleString('en-IN')} more for FREE shipping
              </Alert>
            )}

            <Button
              fullWidth variant="contained" size="large"
              endIcon={<ArrowForward />}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </Button>
            <Button fullWidth sx={{ mt: 1, color: '#B0A080' }}
                    onClick={() => navigate('/products')}>
              Continue Shopping
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CartPage;