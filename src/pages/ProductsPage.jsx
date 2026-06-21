import React, { useEffect, useState } from 'react';
import {
  Box, Container, Grid, Typography, TextField, Select, MenuItem,
  FormControl, InputLabel, Pagination, CircularProgress,
  Slider, Button, Chip
} from '@mui/material';
import { Search } from '@mui/icons-material';
import { productAPI } from '../api/services';
import { ProductCard } from './HomePage';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [filterActive, setFilterActive] = useState(false);

  const loadProducts = async (pg = 1) => {
    setLoading(true);
    try {
      let res;
      if (keyword.trim()) {
        res = await productAPI.search(keyword, { page: pg - 1, size: 12 });
      } else if (filterActive) {
        res = await productAPI.filterByPrice(priceRange[0], priceRange[1], { page: pg - 1, size: 12 });
      } else {
        res = await productAPI.getAll({ page: pg - 1, size: 12, sortBy, sortDir });
      }
      const data = res.data.data;
      setProducts(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(page); }, [page, sortBy, sortDir]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadProducts(1);
  };

  const handlePriceFilter = () => {
    setFilterActive(true);
    setPage(1);
    loadProducts(1);
  };

  const clearFilters = () => {
    setKeyword('');
    setFilterActive(false);
    setPriceRange([0, 200000]);
    setPage(1);
    loadProducts(1);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', mb: 1 }}>
        Watch Collection
      </Typography>
      <Box sx={{ width: 60, height: 2, backgroundColor: '#C9A84C', mb: 4 }} />

      {/* Filters Bar */}
      <Box sx={{
        display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4,
        p: 3, backgroundColor: '#1A1A1A', borderRadius: 2, border: '1px solid #2A2A2A'
      }}>
        <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
          <TextField
            size="small" placeholder="Search watches, brands..."
            value={keyword} onChange={(e) => setKeyword(e.target.value)}
            sx={{ flexGrow: 1 }}
            InputProps={{ startAdornment: <Search sx={{ color: '#B0A080', mr: 1 }} /> }}
          />
          <Button type="submit" variant="contained" size="small">Search</Button>
        </Box>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Sort By</InputLabel>
          <Select value={sortBy} label="Sort By" onChange={(e) => setSortBy(e.target.value)}>
            <MenuItem value="createdAt">Newest</MenuItem>
            <MenuItem value="price">Price</MenuItem>
            <MenuItem value="rating">Rating</MenuItem>
            <MenuItem value="name">Name</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Order</InputLabel>
          <Select value={sortDir} label="Order" onChange={(e) => setSortDir(e.target.value)}>
            <MenuItem value="desc">High to Low</MenuItem>
            <MenuItem value="asc">Low to High</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ minWidth: 200, px: 1 }}>
          <Typography variant="caption" sx={{ color: '#B0A080' }}>
            Price: Rs.{priceRange[0].toLocaleString('en-IN')} - Rs.{priceRange[1].toLocaleString('en-IN')}
          </Typography>
          <Slider
            value={priceRange} onChange={(_, v) => setPriceRange(v)}
            min={0} max={200000} step={1000}
            sx={{ color: '#C9A84C', mt: 1 }}
          />
          <Button size="small" onClick={handlePriceFilter} sx={{ color: '#C9A84C' }}>
            Apply Price Filter
          </Button>
        </Box>

        {(keyword || filterActive) && (
          <Chip label="Clear Filters" onDelete={clearFilters} sx={{ alignSelf: 'center' }} />
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#C9A84C' }} />
        </Box>
      ) : products.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" sx={{ color: '#B0A080' }}>No products found.</Typography>
          <Button onClick={clearFilters} sx={{ mt: 2, color: '#C9A84C' }}>Clear Filters</Button>
        </Box>
      ) : (
        <>
          <Typography variant="body2" sx={{ color: '#B0A080', mb: 2 }}>
            {products.length} watches found
          </Typography>
          <Grid container spacing={3}>
            {products.map((p) => (
              <Grid key={p.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <Pagination
              count={totalPages} page={page}
              onChange={(_, v) => setPage(v)}
              sx={{ '& .MuiPaginationItem-root': { color: '#C9A84C' } }}
            />
          </Box>
        </>
      )}
    </Container>
  );
};

export default ProductsPage;