import React from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, ListItemButton, Typography } from '@mui/material';
import { AccountBalance as PropertyIcon, Settings as MastersIcon, Logout as LogoutIcon } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 280;

const Sidebar = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (onLogout) onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid #e0e0e0', bgcolor: '#ffffff', display: 'flex', flexDirection: 'column' },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" component="div" sx={{ fontWeight: 600, color: '#1976d2', cursor: 'pointer' }} onClick={() => navigate('/')}>
          Propella
        </Typography>
      </Box>

      <List sx={{ px: 2 }}>
        <ListItem disablePadding sx={{ mb: 1 }}>
          <ListItemButton onClick={() => navigate('/properties')} sx={{ borderRadius: 1, bgcolor: isActive('/properties') ? 'rgba(25,118,210,0.08)' : 'transparent' }}>
            <ListItemIcon><PropertyIcon color={isActive('/properties') ? 'primary' : 'action'} /></ListItemIcon>
            <ListItemText primary="Manage Property" primaryTypographyProps={{ color: isActive('/properties') ? 'primary' : 'textPrimary', fontWeight: isActive('/properties') ? 500 : 400 }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 1 }}>
          <ListItemButton onClick={() => navigate('/masters')} sx={{ borderRadius: 1, bgcolor: isActive('/masters') ? 'rgba(25,118,210,0.08)' : 'transparent' }}>
            <ListItemIcon><MastersIcon color={isActive('/masters') ? 'primary' : 'action'} /></ListItemIcon>
            <ListItemText primary="Masters" primaryTypographyProps={{ color: isActive('/masters') ? 'primary' : 'textPrimary', fontWeight: isActive('/masters') ? 500 : 400 }} />
          </ListItemButton>
        </ListItem>
      </List>

      <Box sx={{ mt: 'auto', mb: 2, px: 2 }}>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout} sx={{ borderRadius: 1, color: 'error.main', '&:hover': { bgcolor: 'error.light' } }}>
            <ListItemIcon><LogoutIcon color="error" /></ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ color: 'error.main', fontWeight: 500 }} />
          </ListItemButton>
        </ListItem>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
