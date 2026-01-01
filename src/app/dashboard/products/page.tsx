'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Box,
  TextField,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Pagination,
  CircularProgress,
  Alert,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Rating,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useProductsStore } from '@/store/productsStore';
import { Product } from '@/types';
import React from 'react';

const ProductCard = React.memo(({ product, onProductClick }: { product: Product; onProductClick: (id: number) => void }) => (
  <Card
    sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      cursor: 'pointer',
      '&:hover': {
        boxShadow: 6,
        transform: 'translateY(-4px)',
        transition: 'all 0.3s ease-in-out',
      },
    }}
    onClick={() => onProductClick(product.id)}
  >
    <CardMedia
      component="img"
      height="200"
      image={product.thumbnail}
      alt={product.title}
      sx={{ objectFit: 'contain', p: 1 }}
    />
    <CardContent sx={{ flexGrow: 1 }}>
      <Typography variant="h6" component="h3" gutterBottom noWrap>
        {product.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {product.brand}
      </Typography>
      <Box display="flex" alignItems="center" mb={1}>
        <Rating value={product.rating} readOnly precision={0.1} size="small" />
        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
          ({product.rating})
        </Typography>
      </Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
        <Typography variant="h6" color="primary">
          ${product.price}
        </Typography>
        <Chip label={product.category} size="small" color="secondary" />
      </Box>
      {product.discountPercentage > 0 && (
        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
          {product.discountPercentage}% off
        </Typography>
      )}
    </CardContent>
  </Card>
));

ProductCard.displayName = 'ProductCard';

export default function ProductsPage() {
  const router = useRouter();
  const {
    products,
    categories,
    total,
    skip,
    limit,
    isLoading,
    error,
    searchQuery,
    selectedCategory,
    fetchProducts,
    searchProducts,
    fetchProductsByCategory,
    fetchCategories,
    setSearchQuery,
    setSelectedCategory,
  } = useProductsStore();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');

  const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchProductsByCategory(selectedCategory);
    } else if (searchQuery) {
      searchProducts(searchQuery);
    } else {
      fetchProducts(limit, (page - 1) * limit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchQuery, selectedCategory]);

  useEffect(() => {
    if (searchInput === '' && !selectedCategory) {
      return;
    }
    
    const timeoutId = setTimeout(() => {
      if (searchInput.trim()) {
        searchProducts(searchInput);
      } else if (searchInput === '' && !selectedCategory) {
        fetchProducts(limit, 0);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    if (selectedCategory && searchInput === '') {
      fetchProductsByCategory(selectedCategory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setSearchQuery(value);
    setSelectedCategory('');
    setPage(1);
  }, [setSearchQuery, setSelectedCategory]);

  const handleCategoryChange = useCallback(
    (category: string) => {
      setSelectedCategory(category);
      setSearchInput('');
      setSearchQuery('');
      setPage(1);
    },
    [setSelectedCategory, setSearchQuery]
  );

  const handlePageChange = useCallback((_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleProductClick = useCallback((id: number) => {
    router.push(`/dashboard/products/${id}`);
  }, [router]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Products
      </Typography>

      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
        <TextField
          fullWidth
          placeholder="Search products..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl sx={{ minWidth: { xs: '100%', md: 200 } }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={selectedCategory}
            label="Category"
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((category) => {
              const categoryStr = typeof category === 'string' ? category : String(category || '');
              return (
                <MenuItem key={categoryStr} value={categoryStr}>
                  {categoryStr.charAt(0).toUpperCase() + categoryStr.slice(1)}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {isLoading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : (
        <>
          {products.length === 0 ? (
            <Alert severity="info">No products found</Alert>
          ) : (
            <Grid container spacing={3}>
              {products.map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <ProductCard product={product} onProductClick={handleProductClick} />
                </Grid>
              ))}
            </Grid>
          )}

          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={4}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}

          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
            Showing {products.length} of {total} products
          </Typography>
        </>
      )}
    </Container>
  );
}

