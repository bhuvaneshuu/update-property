import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert, Checkbox, FormControlLabel, Link } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const validationSchema = Yup.object({
  username: Yup.string().required('Email is required').email('Enter a valid email'),
  password: Yup.string().required('Password is required'),
});

const LoginPage = ({ onLogin }) => {
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: { username: 'admin@gmail.com', password: 'admin123', rememberMe: false },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: values.username.trim(), password: values.password.trim() }),
        });
        const data = await response.json();
        console.log('Server response:', data);

        if (response.ok && data.token) {
          localStorage.setItem('token', data.token);
          if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
          if (onLogin) onLogin();
        } else {
          setError(data.message || 'Invalid credentials');
        }
      } catch (err) {
        console.error(err);
        setError('Connection failed. Check your internet.');
      }
    },
  });

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', py: 4 }}>
      <Container maxWidth="sm">
        <Paper elevation={0} sx={{ p: 4, borderRadius: 2, backgroundColor: 'white', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}>
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography component="h1" variant="h4" sx={{ color: '#1976d2', fontWeight: 600, mb: 1 }}>Property Listing</Typography>
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>Sign In</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>Welcome back! Sign in to get started</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <form onSubmit={formik.handleSubmit}>
            <TextField fullWidth label="Email" name="username" value={formik.values.username} onChange={formik.handleChange} error={formik.touched.username && Boolean(formik.errors.username)} helperText={formik.touched.username && formik.errors.username} sx={{ mb: 3 }} />
            <TextField fullWidth label="Password" type="password" name="password" value={formik.values.password} onChange={formik.handleChange} error={formik.touched.password && Boolean(formik.errors.password)} helperText={formik.touched.password && formik.errors.password} sx={{ mb: 3 }} />
            
            <FormControlLabel control={<Checkbox name="rememberMe" checked={formik.values.rememberMe} onChange={formik.handleChange} />} label="Remember Me" sx={{ mb: 2 }} />
            
            <Button type="submit" fullWidth variant="contained" size="large" endIcon={<ArrowForwardIcon />} sx={{ borderRadius: 1.5, py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 500 }}>Sign In</Button>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
