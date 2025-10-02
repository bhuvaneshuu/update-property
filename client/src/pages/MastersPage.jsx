import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Switch
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

const MastersPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [masterData, setMasterData] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [newItemValue, setNewItemValue] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [error, setError] = useState('');

  const tabs = [
    { label: 'Property Types', key: 'propertyTypes' },
    { label: 'Projects', key: 'projects' },
    { label: 'Furnishing Types', key: 'furnishingTypes' },
    { label: 'Orientations', key: 'orientations' },
    { label: 'Views', key: 'views' },
    { label: 'Amenities', key: 'amenities' },
    { label: 'Pet Policies', key: 'petPolicies' },
    { label: 'Zones', key: 'zones' },
  ];

  useEffect(() => {
    fetchMasterData();
  }, []);

  // Fetch all master data from backend
  const fetchMasterData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/masters');
      const data = await response.json();
      setMasterData(data);
    } catch (err) {
      console.error('Error fetching master data:', err);
      setError('Failed to load master data');
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleOpenDialog = () => {
    setNewItemValue('');
    setSelectedProject('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewItemValue('');
    setSelectedProject('');
  };

  // Add new master item
  const handleSubmit = async () => {
    try {
      const currentTab = tabs[activeTab].key;
      if (!newItemValue.trim()) {
        setError('Value cannot be empty');
        return;
      }

      const body = { value: newItemValue };
      if (currentTab === 'zones') body.project = selectedProject;

      const response = await fetch(`http://localhost:5000/api/masters/${currentTab}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to add data');
        return;
      }

      fetchMasterData();
      handleCloseDialog();
      setError('');
    } catch (err) {
      console.error('Error adding master data:', err);
      setError('Failed to add data');
    }
  };

  // Toggle active/inactive status
  const handleToggle = async (item) => {
    try {
      const currentTab = tabs[activeTab].key;
      let url = '';

      if (currentTab === 'zones') {
        url = `http://localhost:5000/api/masters/zones/${encodeURIComponent(item.project)}/${encodeURIComponent(item.value)}/toggle`;
      } else {
        url = `http://localhost:5000/api/masters/${currentTab}/${encodeURIComponent(item.value)}/toggle`;
      }

      const response = await fetch(url, { method: 'PATCH' });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to toggle item');
        return;
      }

      const responseData = await response.json();

      // Update UI using backend response
      setMasterData((prev) => {
        const updated = { ...prev };
        if (currentTab === 'zones') {
          updated.zones = updated.zones || {};
          updated.zones[item.project] = responseData.data; // backend returns updated zones
        } else {
          updated[currentTab] = prev[currentTab].map((i) =>
            i.value === responseData.data.value ? responseData.data : i
          );
        }
        return updated;
      });

      setError('');
    } catch (err) {
      console.error('Error toggling item:', err);
      setError('Failed to toggle item');
    }
  };

  if (!masterData) return <Typography>Loading...</Typography>;

  const currentTabKey = tabs[activeTab].key;

  // Flatten zones into array for display
  const tabItems =
    currentTabKey === 'zones'
      ? Object.keys(masterData.zones || {}).flatMap((project) =>
          (masterData.zones[project] || []).map((z) => ({ ...z, project }))
        )
      : masterData[currentTabKey] || [];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Master Data Management
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            {tabs.map((tab) => (
              <Tab key={tab.key} label={tab.label} />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
          >
            Add New
          </Button>
        </Box>

        <List>
          {tabItems.map((item) => (
            <ListItem key={item.value + (item.project || '')}>
              <ListItemText
                primary={item.value + (item.project ? ` (${item.project})` : '')}
                secondary={item.active ? 'Active' : 'Inactive'}
              />
              <Switch
                checked={item.active}
                onChange={() => handleToggle(item)}
                color="primary"
              />
            </ListItem>
          ))}
        </List>

        <Dialog open={openDialog} onClose={handleCloseDialog}>
          <DialogTitle>Add New Item</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Value"
              fullWidth
              value={newItemValue}
              onChange={(e) => setNewItemValue(e.target.value)}
            />

            {currentTabKey === 'zones' && (
              <TextField
                select
                label="Select Project"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                fullWidth
                margin="dense"
              >
                {masterData.projects?.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.value}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained">
              Add
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Container>
  );
};

export default MastersPage;
