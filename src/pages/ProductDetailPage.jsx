import React, { useEffect, useState } from 'react';
import {
  Box, Container, Grid, Typography, Button, Chip,
  CircularProgress, Divider, Rating, TextField, Alert
} from '@mui/material';
import {
  ShoppingCart, ArrowBack, Star, WaterDrop,
  Watch, Speed, Info
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { productAPI } from '../api/services';
import { addToCart } from '../store/slices/cartSlice';

const SpecRow = ({ label, value }) => value ? (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1.5, borderBottom: '1px solid #2A2A2A' }}>
    <Typography variant="body2" sx={{ color: '#B0A080' }}>{label}</Typography>
    <Typography variant="body2" sx={{ fontWeight: 500 }}>{value}</Typography>
  </Box>
) : null;

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await productAPI.getById(id);
        setProduct(res.data.data);
      } catch (err) {
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    try {
      await dispatch(addToCart({ productId: product.id, quantity })).unwrap();
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
      <CircularProgress sx={{ color: '#C9A84C' }} />
    </Box>
  );

  if (!product) return null;

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)}
              sx={{ color: '#B0A080', mb: 3 }}>
        Back
      </Button>

      <Grid container spacing={5}>
        {/* Image */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{
            borderRadius: 2, overflow: 'hidden',
            border: '1px solid #2A2A2A', position: 'relative'
          }}>
            <Box
              component="img"
              src={product.imageUrl || 'https://via.placeholder.com/600x500?text=Watch'}
              alt={product.name}
              sx={{ width: '100%', height: 480, objectFit: 'cover' }}
            />
            {discount > 0 && (
              <Chip label={`${discount}% OFF`} color="error"
                    sx={{ position: 'absolute', top: 16, right: 16, fontWeight: 700 }} />
            )}
          </Box>
        </Grid>

        {/* Details */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Typography variant="overline" sx={{ color: '#C9A84C', letterSpacing: '0.2em' }}>
            {product.brand}
          </Typography>
          <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mt: 0.5, mb: 1 }}>
            {product.name}
          </Typography>
          <Typography variant="body2" sx={{ color: '#B0A080', mb: 0.5 }}>
            Model: {product.model}
          </Typography>

          {/* Rating */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Rating value={product.rating} precision={0.1} readOnly size="small"
                    sx={{ color: '#C9A84C' }} />
            <Typography variant="body2" sx={{ color: '#B0A080' }}>
              {product.rating} ({product.reviewCount} reviews)
            </Typography>
          </Box>

          {/* Price */}
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2, mb: 3 }}>
            <Typography variant="h3" sx={{ color: '#C9A84C', fontWeight: 700 }}>
              Rs.{Number(product.price).toLocaleString('en-IN')}
            </Typography>
            {product.originalPrice && (
              <Typography variant="h6" sx={{ textDecoration: 'line-through', color: '#555' }}>
                Rs.{Number(product.originalPrice).toLocaleString('en-IN')}
              </Typography>
            )}
          </Box>

          {/* Stock */}
          {product.stockQuantity > 0 ? (
            <Chip label={`In Stock (${product.stockQuantity} available)`} color="success" size="small" sx={{ mb: 2 }} />
          ) : (
            <Chip label="Out of Stock" color="error" size="small" sx={{ mb: 2 }} />
          )}

          {/* Description */}
          <Typography variant="body1" sx={{ color: '#B0A080', mb: 3, lineHeight: 1.8 }}>
            {product.description}
          </Typography>

          {/* Quantity + Add to Cart */}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
            <TextField
              type="number" label="Qty" value={quantity} size="small"
              onChange={(e) => setQuantity(Math.max(1, Math.min(product.stockQuantity, Number(e.target.value))))}
              slotProps={{ htmlInput: { min: 1, max: product.stockQuantity } }}
              sx={{ width: 80 }}
            />
            <Button
              variant="contained" size="large"
              startIcon={adding ? <CircularProgress size={18} /> : <ShoppingCart />}
              onClick={handleAddToCart}
              disabled={product.stockQuantity === 0 || adding}
              sx={{ flexGrow: 1, py: 1.5 }}
            >
              {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </Box>

          <Alert severity="info" sx={{ mb: 3, backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
            Free shipping on orders above Rs.999. GST (18%) included in price.
          </Alert>

          <Divider sx={{ borderColor: '#2A2A2A', mb: 3 }} />

          {/* Specifications */}
          <Typography variant="h6" sx={{ mb: 2, fontFamily: '"Playfair Display", serif' }}>
            Specifications
          </Typography>
          <SpecRow label="Movement Type" value={product.movementType} />
          <SpecRow label="Case Material" value={product.caseMaterial} />
          <SpecRow label="Case Diameter" value={product.caseDiameter} />
          <SpecRow label="Dial Color" value={product.dialColor} />
          <SpecRow label="Strap Material" value={product.strapMaterial} />
          <SpecRow label="Water Resistance" value={product.waterResistance} />
        </Grid>
      </Grid>
    </Container>
  );
};

export default ProductDetailPage;