import React, { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardMedia,
  CardContent, CardActions, Button, Chip, CircularProgress
} from '@mui/material';
import { Star, ShoppingCart } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { productAPI } from '../api/services';
import { addToCart } from '../store/slices/cartSlice';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    try {
      await dispatch(addToCart({ productId: product.id, quantity: 1 })).unwrap();
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    }
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <Card onClick={() => navigate(`/products/${product.id}`)} sx={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="220"
          image={product.imageUrl || 'https://via.placeholder.com/400x300?text=Watch'}
          alt={product.name}
          sx={{ objectFit: 'cover' }}
        />
        {discount > 0 && (
          <Chip label={`-${discount}%`} size="small" color="error"
                sx={{ position: 'absolute', top: 8, right: 8, fontWeight: 700 }} />
        )}
        {product.featured && (
          <Chip label="Featured" size="small"
                sx={{ position: 'absolute', top: 8, left: 8, backgroundColor: '#C9A84C', color: '#000' }} />
        )}
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="caption" sx={{ color: '#B0A080', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {product.brand}
        </Typography>
        <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif', mt: 0.5, fontSize: '1rem' }}>
          {product.name}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
          <Star sx={{ color: '#C9A84C', fontSize: 16 }} />
          <Typography variant="body2">{product.rating} ({product.reviewCount})</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          <Typography variant="h6" sx={{ color: '#C9A84C', fontWeight: 700 }}>
            ₹{Number(product.price).toLocaleString('en-IN')}
          </Typography>
          {product.originalPrice && (
            <Typography variant="body2" sx={{ textDecoration: 'line-through', color: '#666' }}>
              ₹{Number(product.originalPrice).toLocaleString('en-IN')}
            </Typography>
          )}
        </Box>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button fullWidth variant="contained" startIcon={<ShoppingCart />}
                onClick={handleAddToCart}
                disabled={product.stockQuantity === 0}>
          {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardActions>
    </Card>
  );
};

const HomePage = () => {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, topRes] = await Promise.all([
          productAPI.getFeatured(),
          productAPI.getTopRated(),
        ]);
        setFeatured(featRes.data.data || []);
        setTopRated(topRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Box>
      {/* Hero Section */}
      <Box sx={{
        minHeight: '60vh',
        background: 'linear-gradient(135deg, #0D0D0D 0%, #1A1A1A 50%, #0D0D0D 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', px: 2,
        borderBottom: '1px solid #C9A84C33'
      }}>
        <Box>
          <Typography variant="caption" sx={{
            color: '#C9A84C', letterSpacing: '0.3em', textTransform: 'uppercase', fontSize: '0.8rem'
          }}>
            Premium Watch Collection
          </Typography>
          <Typography variant="h2" sx={{
            fontFamily: '"Playfair Display", serif',
            fontSize: { xs: '2.5rem', md: '4rem' },
            fontWeight: 700, my: 2, lineHeight: 1.2
          }}>
            Time Is Your<br />
            <Box component="span" sx={{ color: '#C9A84C' }}>Greatest Luxury</Box>
          </Typography>
          <Typography variant="body1" sx={{ color: '#B0A080', mb: 4, maxWidth: 500, mx: 'auto' }}>
            Discover our curated collection of premium timepieces, crafted for those who appreciate excellence.
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/products')}
                  sx={{ px: 6, py: 1.5, fontSize: '1rem' }}>
            Explore Collection
          </Button>
        </Box>
      </Box>

      <Container maxWidth="xl" sx={{ py: 6 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#C9A84C' }} />
          </Box>
        ) : (
          <>
            {/* Featured */}
            {featured.length > 0 && (
              <Box sx={{ mb: 8 }}>
                <Typography variant="h4" sx={{
                  fontFamily: '"Playfair Display", serif',
                  mb: 1, textAlign: 'center'
                }}>
                  Featured Timepieces
                </Typography>
                <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mx: 'auto', mb: 4 }} />
                <Grid container spacing={3}>
                  {featured.map((p) => (
                    <Grid item xs={12} sm={6} md={3} key={p.id}>
                      <ProductCard product={p} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* Top Rated */}
            {topRated.length > 0 && (
              <Box>
                <Typography variant="h4" sx={{
                  fontFamily: '"Playfair Display", serif',
                  mb: 1, textAlign: 'center'
                }}>
                  Top Rated
                </Typography>
                <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mx: 'auto', mb: 4 }} />
                <Grid container spacing={3}>
                  {topRated.slice(0, 8).map((p) => (
                    <Grid item xs={12} sm={6} md={3} key={p.id}>
                      <ProductCard product={p} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
};

export { ProductCard };
export default HomePage;
