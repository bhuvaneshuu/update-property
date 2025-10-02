import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Chip,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  ImageList,
  ImageListItem,
  Tab,
  Tabs,
} from '@mui/material';
import { useParams } from 'react-router-dom';

const PropertyDetailPage = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('active');

  useEffect(() => {
    fetchPropertyDetails();
  }, [id]);

  const fetchPropertyDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/properties/${id}`);
      const data = await response.json();
      setProperty(data);
      setSelectedStatus(data.status);
    } catch (error) {
      console.error('Error fetching property details:', error);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/properties/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        setSelectedStatus(newStatus);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (!property) {
    return <Typography>Loading...</Typography>;
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const propertyDetails = [
    { label: 'Property ID', value: property.propertyId },
    { label: 'Property Type', value: property.propertyType },
    { label: 'Transaction Type', value: property.transactionType },
    { label: 'Size', value: `${property.size} m²` },
    { label: 'Price per m²', value: formatPrice(property.pricePerSqm) },
    { label: 'Bedrooms', value: property.bedrooms },
    { label: 'Bathrooms', value: property.bathrooms },
    { label: 'Floors', value: property.floors },
    { label: 'Floor Number', value: property.floorNumber },
    { label: 'Furnishing', value: property.furnishing },
    { label: 'Year Built', value: property.yearBuilt },
    { label: 'Orientation', value: property.orientation },
    { label: 'View', value: property.view },
    { label: 'Parking', value: property.parkingAvailability },
    { label: 'Pet Policy', value: property.petPolicy },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h4" gutterBottom>
                {property.propertyTitle}
              </Typography>
              <Box>
                <Button
                  variant={selectedStatus === 'active' ? 'contained' : 'outlined'}
                  color="primary"
                  onClick={() => handleStatusChange('active')}
                  sx={{ mr: 1 }}
                >
                  Active
                </Button>
                <Button
                  variant={selectedStatus === 'inactive' ? 'contained' : 'outlined'}
                  color="error"
                  onClick={() => handleStatusChange('inactive')}
                >
                  Inactive
                </Button>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                <Tab label="Details" />
                <Tab label="Images" />
                <Tab label="Location & Amenities" />
                <Tab label="Contact" />
              </Tabs>
            </Box>
          </Grid>

          <Grid item xs={12}>
            {activeTab === 0 && (
              <TableContainer>
                <Table>
                  <TableBody>
                    {propertyDetails.map((detail) => (
                      <TableRow key={detail.label}>
                        <TableCell component="th" scope="row" sx={{ width: '30%' }}>
                          {detail.label}
                        </TableCell>
                        <TableCell>{detail.value}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {activeTab === 1 && (
              <ImageList sx={{ width: '100%' }} cols={3} gap={8}>
                {property.images.map((image, index) => (
                  <ImageListItem key={index}>
                    <img
                      src={image.url}
                      alt={`Property image ${index + 1}`}
                      loading="lazy"
                      style={{ width: '100%', height: 200, objectFit: 'cover' }}
                    />
                    <Typography variant="caption" sx={{ mt: 1 }}>
                      {image.category}
                    </Typography>
                  </ImageListItem>
                ))}
              </ImageList>
            )}

            {activeTab === 2 && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Address
                  </Typography>
                  <Typography paragraph>{property.address}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6" gutterBottom>
                    Amenities
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {property.amenities.map((amenity) => (
                      <Chip key={amenity} label={amenity} />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6" gutterBottom>
                    Nearby Amenities
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {property.nearbyAmenities.map((amenity) => (
                      <Chip key={amenity} label={amenity} />
                    ))}
                  </Box>
                </Grid>
              </Grid>
            )}

            {activeTab === 3 && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Contact Information
                  </Typography>
                  <TableContainer>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell>Consultant Name</TableCell>
                          <TableCell>{property.consultantName}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Phone</TableCell>
                          <TableCell>{property.consultantPhone}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Email</TableCell>
                          <TableCell>{property.consultantEmail}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default PropertyDetailPage;