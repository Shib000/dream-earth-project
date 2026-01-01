'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  CircularProgress,
  Alert,
  Typography,
  InputAdornment,
  Card,
  CardContent,
  Grid,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useUsersStore } from '@/store/usersStore';
import { User } from '@/types';

const UserRow = React.memo(({ user, onUserClick }: { user: User; onUserClick: (id: number) => void }) => (
  <TableRow
    hover
    onClick={() => onUserClick(user.id)}
    sx={{ cursor: 'pointer' }}
  >
    <TableCell>
      <Box display="flex" alignItems="center">
        <Box
          component="img"
          src={user.image}
          alt={`${user.firstName} ${user.lastName}`}
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            mr: 2,
            objectFit: 'cover',
          }}
        />
        <Typography variant="body2">
          {user.firstName} {user.lastName}
        </Typography>
      </Box>
    </TableCell>
    <TableCell>{user.email}</TableCell>
    <TableCell>
      <Chip
        label={user.gender}
        size="small"
        color={user.gender === 'male' ? 'primary' : 'secondary'}
      />
    </TableCell>
    <TableCell>{user.phone}</TableCell>
    <TableCell>{user.company?.name || 'N/A'}</TableCell>
  </TableRow>
));

UserRow.displayName = 'UserRow';

export default function UsersPage() {
  const router = useRouter();
  const {
    users,
    total,
    skip,
    limit,
    isLoading,
    error,
    searchQuery,
    fetchUsers,
    searchUsers,
    setSearchQuery,
  } = useUsersStore();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');

  const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);

  useEffect(() => {
    if (searchQuery) {
      searchUsers(searchQuery);
    } else {
      fetchUsers(limit, (page - 1) * limit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchQuery]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchInput.trim()) {
        searchUsers(searchInput);
      } else if (searchInput === '') {
        fetchUsers(limit, 0);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setSearchQuery(value);
    setPage(1);
  }, [setSearchQuery]);

  const handlePageChange = useCallback((_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUserClick = useCallback((id: number) => {
    router.push(`/dashboard/users/${id}`);
  }, [router]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Users
      </Typography>

      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search users by name, email, or username..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />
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
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Grid container spacing={2}>
              {users.map((user) => (
                <Grid item xs={12} key={user.id}>
                  <Card
                    onClick={() => handleUserClick(user.id)}
                    sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
                  >
                    <CardContent>
                      <Box display="flex" alignItems="center" mb={2}>
                        <Box
                          component="img"
                          src={user.image}
                          alt={`${user.firstName} ${user.lastName}`}
                          sx={{
                            width: 60,
                            height: 60,
                            borderRadius: '50%',
                            mr: 2,
                            objectFit: 'cover',
                          }}
                        />
                        <Box>
                          <Typography variant="h6">
                            {user.firstName} {user.lastName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" gap={1} flexWrap="wrap">
                        <Chip
                          label={user.gender}
                          size="small"
                          color={user.gender === 'male' ? 'primary' : 'secondary'}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {user.phone}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {user.company?.name || 'N/A'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          <TableContainer component={Paper} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Gender</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Company</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No users found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <UserRow key={user.id} user={user} onUserClick={handleUserClick} />
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={3}>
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
            Showing {users.length} of {total} users
          </Typography>
        </>
      )}
    </Container>
  );
}

