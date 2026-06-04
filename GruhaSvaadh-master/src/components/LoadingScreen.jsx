import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const LoadingScreen = ({ message = "Loading, please wait..." }) => (
  <Box
    sx={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: '#fffbe6',
      zIndex: 2000,
    }}
  >
    <CircularProgress size={60} sx={{ color: '#b45d00', mb: 3 }} />
    <Typography variant="h6" sx={{ color: '#b45d00', fontWeight: 600 }}>
      {message}
    </Typography>
  </Box>
);

export default LoadingScreen;