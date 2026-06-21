import React, { useState, useEffect } from 'react';
import {
  Box, Container, TextField, Button, Typography,
  Paper, Divider, CircularProgress, Alert
} from '@mui/material';
import { Watch } from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearError } from '../store/slices/authSlice';

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' });

  useEffect(() => {
    if (user) navigate('/');
    return () => dispatch(clearError());
  }, [user, navigate, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(register(form));
    if (result.meta.requestStatus === 'fulfilled') navigate('/');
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
              Create Account
            </Typography>
            <Typography variant="body2" sx={{ color: '#B0A080', mt: 1 }}>
              Join TrendCart and explore premium watches
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Full Name" value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required sx={{ mb: 2 }} inputProps={{ minLength: 2 }}
            />
            <TextField
              fullWidth label="Email" type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required sx={{ mb: 2 }}
            />
            <TextField
              fullWidth label="Password" type="password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required sx={{ mb: 2 }} inputProps={{ minLength: 6 }}
              helperText="Minimum 6 characters"
            />
            <TextField
              fullWidth label="Phone (Indian mobile number)" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              sx={{ mb: 3 }} inputProps={{ maxLength: 10 }}
            />
            <Button type="submit" fullWidth variant="contained" size="large"
                    disabled={loading} sx={{ mb: 2 }}>
              {loading ? <CircularProgress size={24} /> : 'Create Account'}
            </Button>
          </form>

          <Divider sx={{ my: 2, borderColor: '#2A2A2A' }} />
          <Typography variant="body2" sx={{ textAlign: 'center', color: '#B0A080' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#C9A84C' }}>Sign in</Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default RegisterPage;
