'use client';

import { useEffect } from 'react';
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
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useUsersStore } from '@/store/usersStore';

export default function UserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const userId = Number(params.id);
  const { currentUser, isLoading, error, fetchUserById } = useUsersStore();

  useEffect(() => {
    if (userId) {
      fetchUserById(userId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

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
          onClick={() => router.push('/dashboard/users')}
          sx={{ mt: 2 }}
        >
          Back to Users
        </Button>
      </Container>
    );
  }

  if (!currentUser) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="info">User not found</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/dashboard/users')}
          sx={{ mt: 2 }}
        >
          Back to Users
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push('/dashboard/users')}
        sx={{ mb: 3 }}
      >
        Back to Users
      </Button>

      <Card>
        <CardContent>
          <Box display="flex" alignItems="center" mb={3}>
            <Box
              component="img"
              src={currentUser.image}
              alt={`${currentUser.firstName} ${currentUser.lastName}`}
              sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                mr: 3,
                objectFit: 'cover',
              }}
            />
            <Box>
              <Typography variant="h4" component="h1">
                {currentUser.firstName} {currentUser.lastName}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {currentUser.email}
              </Typography>
              <Box display="flex" gap={1} mt={1}>
                <Chip
                  label={currentUser.gender}
                  color={currentUser.gender === 'male' ? 'primary' : 'secondary'}
                />
                <Chip label={`Age: ${currentUser.age}`} />
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Personal Information
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Username
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Phone
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.phone}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Birth Date
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.birthDate}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Height / Weight
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.height} cm / {currentUser.weight} kg
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Eye Color
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.eyeColor}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Address
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body1">
                    {currentUser.address.address}
                  </Typography>
                  <Typography variant="body1">
                    {currentUser.address.city}, {currentUser.address.state}
                  </Typography>
                  <Typography variant="body1">
                    {currentUser.address.postalCode}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Company Information
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Company Name
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.company?.name || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Department
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.company?.department || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Title
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.company?.title || 'N/A'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Additional Information
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    University
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.university || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Domain
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.domain}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Blood Group
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {currentUser.bloodGroup}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
}

