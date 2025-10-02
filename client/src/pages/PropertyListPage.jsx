import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Button,
} from '@mui/material';
import { 
  Visibility as VisibilityIcon, 
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Add as AddIcon 
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case 'published':
      return { bg: '#4CAF50', color: 'white' };
    case 'sold':
    case 'rent':
      return { bg: '#2196F3', color: 'white' };
    default:
      return { bg: '#9E9E9E', color: 'white' };
  }
};

const PropertyListPage = () => {
  const [properties, setProperties] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/properties');
      const data = await response.json();
      setProperties(data.properties || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/properties/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.ok) {
          fetchProperties(); // Refresh the list
        }
      } catch (error) {
        console.error('Error deleting property:', error);
      }
    }
  };

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
              Dashboard - Manage Property
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'primary.main', 
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                Dashboard
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Manage Property
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Search here..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 300 }}
            />
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/properties/create')}
              sx={{
                bgcolor: '#0066FF',
                '&:hover': {
                  bgcolor: '#0052CC'
                }
              }}
            >
              Create Property Listing
            </Button>
          </Box>
        </Box>

        <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Property</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Total Space (SF)</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {properties.map((property) => (
                <TableRow key={property._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar
                        src={property.images?.[0]?.url}
                        variant="rounded"
                        sx={{ width: 40, height: 40 }}
                      />
                      <Box>
                        <Typography variant="subtitle2">{property.propertyTitle}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID: {property.propertyId}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{property.transactionType}</TableCell>
                  <TableCell>{property.category}</TableCell>
                  <TableCell>{property.size}</TableCell>
                  <TableCell sx={{ maxWidth: 250 }}>
                    <Typography noWrap>{property.address}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label="Published"
                      size="small"
                      sx={{
                        bgcolor: '#4CAF50',
                        color: 'white',
                        fontSize: '0.75rem',
                        height: 24
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/properties/${property._id}`)}
                        sx={{ 
                          color: '#1976d2',
                          '&:hover': { bgcolor: '#1976d20a' }
                        }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/properties/edit/${property._id}`)}
                        sx={{ 
                          color: '#4CAF50',
                          '&:hover': { bgcolor: '#4CAF500a' }
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(property._id)}
                        sx={{ 
                          color: '#f44336',
                          '&:hover': { bgcolor: '#f443360a' }
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Show
            </Typography>
            <select
              style={{
                padding: '4px 8px',
                borderRadius: '4px',
                border: '1px solid #ddd',
                marginRight: '8px'
              }}
              value={10}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <Typography variant="body2" color="text.secondary">
              entries
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary">
            Showing 1 to {properties.length} of {properties.length} entries
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" disabled>
              <Typography variant="body1">«</Typography>
            </IconButton>
            <IconButton
              size="small"
              sx={{
                bgcolor: '#0066FF',
                color: 'white',
                '&:hover': { bgcolor: '#0052CC' }
              }}
            >
              <Typography variant="body2">1</Typography>
            </IconButton>
            <IconButton size="small" disabled>
              <Typography variant="body1">»</Typography>
            </IconButton>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default PropertyListPage;