'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Divider,
  Chip,
  Paper,
  Rating,
  ImageList,
  ImageListItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useProductsStore } from '@/store/productsStore';

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const productId = Number(params.id);
  const { currentProduct, isLoading, error, fetchProductById } = useProductsStore();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (productId) {
      fetchProductById(productId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/dashboard/products')}
          sx={{ mt: 2 }}
        >
          Back to Products
        </Button>
      </Container>
    );
  }

  if (!currentProduct) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="info">Product not found</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/dashboard/products')}
          sx={{ mt: 2 }}
        >
          Back to Products
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push('/dashboard/products')}
        sx={{ mb: 3 }}
      >
        Back to Products
      </Button>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box
                component="img"
                src={currentProduct.images[selectedImageIndex] || currentProduct.thumbnail}
                alt={currentProduct.title}
                sx={{
                  width: '100%',
                  height: '400px',
                  objectFit: 'contain',
                  mb: 2,
                }}
              />
              {currentProduct.images.length > 1 && (
                <ImageList cols={4} rowHeight={100} gap={8}>
                  {currentProduct.images.map((image, index) => (
                    <ImageListItem
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      sx={{
                        cursor: 'pointer',
                        border: selectedImageIndex === index ? 2 : 0,
                        borderColor: 'primary.main',
                        borderRadius: 1,
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={image}
                        alt={`${currentProduct.title} ${index + 1}`}
                        loading="lazy"
                        style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h4" component="h1" gutterBottom>
                {currentProduct.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {currentProduct.brand}
              </Typography>
              
              <Box display="flex" alignItems="center" mb={2}>
                <Rating value={currentProduct.rating} readOnly precision={0.1} />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  ({currentProduct.rating}) • {currentProduct.reviews.length} reviews
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box mb={2}>
                <Typography variant="h5" color="primary" gutterBottom>
                  ${currentProduct.price}
                </Typography>
                {currentProduct.discountPercentage > 0 && (
                  <Chip
                    label={`${currentProduct.discountPercentage}% OFF`}
                    color="error"
                    size="small"
                    sx={{ ml: 1 }}
                  />
                )}
              </Box>

              <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                <Chip label={currentProduct.category} color="secondary" />
                <Chip
                  label={currentProduct.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  color={currentProduct.stock > 0 ? 'success' : 'error'}
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {currentProduct.description}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Product Details
              </Typography>
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Specifications
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2">
                        <strong>SKU:</strong> {currentProduct.sku}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Weight:</strong> {currentProduct.weight} kg
                      </Typography>
                      <Typography variant="body2">
                        <strong>Dimensions:</strong> {currentProduct.dimensions.width} × {currentProduct.dimensions.height} × {currentProduct.dimensions.depth} cm
                      </Typography>
                      <Typography variant="body2">
                        <strong>Minimum Order:</strong> {currentProduct.minimumOrderQuantity}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Additional Information
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2">
                        <strong>Warranty:</strong> {currentProduct.warrantyInformation}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Shipping:</strong> {currentProduct.shippingInformation}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Availability:</strong> {currentProduct.availabilityStatus}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Return Policy:</strong> {currentProduct.returnPolicy}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>

                {currentProduct.tags && currentProduct.tags.length > 0 && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Tags
                      </Typography>
                      <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
                        {currentProduct.tags.map((tag, index) => (
                          <Chip key={index} label={tag} size="small" />
                        ))}
                      </Box>
                    </Paper>
                  </Grid>
                )}

                {currentProduct.reviews && currentProduct.reviews.length > 0 && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Reviews ({currentProduct.reviews.length})
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        {currentProduct.reviews.slice(0, 5).map((review, index) => (
                          <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < 4 ? 1 : 0, borderColor: 'divider' }}>
                            <Box display="flex" alignItems="center" mb={1}>
                              <Rating value={review.rating} readOnly size="small" />
                              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                {review.reviewerName} • {new Date(review.date).toLocaleDateString()}
                              </Typography>
                            </Box>
                            <Typography variant="body2">{review.comment}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

