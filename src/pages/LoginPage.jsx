import React, { useState, useEffect } from 'react';
import {
  Box, Container, TextField, Button, Typography,
  Paper, Divider, CircularProgress, Alert
} from '@mui/material';
import { Watch } from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../store/slices/authSlice';
import { fetchCart } from '../store/slices/cartSlice';

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => {
    if (user) navigate('/');
    return () => dispatch(clearError());
  }, [user, navigate, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(form));
    if (result.meta.requestStatus === 'fulfilled') {
      dispatch(fetchCart());
      navigate('/');
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      background: 'linear-gradient(135deg, #0D0D0D 0%, #1A1A1A 100%)'
    }}>
      <Container maxWidth="sm">
        <Paper sx={{ p: 5, backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Watch sx={{ color: '#C9A84C', fontSize: 48 }} />
            <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mt: 1 }}>
              Welcome Back
            </Typography>
            <Typography variant="body2" sx={{ color: '#B0A080', mt: 1 }}>
              Sign in to your TrendCart account
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Email" type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required sx={{ mb: 2 }} variant="outlined"
            />
            <TextField
              fullWidth label="Password" type="password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required sx={{ mb: 3 }} variant="outlined"
            />
            <Button type="submit" fullWidth variant="contained" size="large"
                    disabled={loading} sx={{ mb: 2 }}>
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
          </form>

          <Divider sx={{ my: 2, borderColor: '#2A2A2A' }} />
          <Typography variant="body2" sx={{ textAlign: 'center', color: '#B0A080' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#C9A84C' }}>Create one</Link>
          </Typography>

          {/* Demo credentials */}
          <Box sx={{ mt: 3, p: 2, backgroundColor: '#0D0D0D', borderRadius: 1, border: '1px dashed #333' }}>
            <Typography variant="caption" sx={{ color: '#B0A080' }}>
              Demo Admin: admin@trendcart.com / admin123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
