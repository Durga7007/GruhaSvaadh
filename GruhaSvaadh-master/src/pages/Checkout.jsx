import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box, Typography, Button, CircularProgress, Alert,
  Divider, Grid, Dialog, DialogTitle, DialogContent, DialogActions,
  Radio, RadioGroup, FormControlLabel, Paper, Stack, IconButton
} from '@mui/material';
import { ArrowBack, CreditCard, Payment, AccountBalance, LocalAtm } from '@mui/icons-material';
import LoadingScreen from '../components/LoadingScreen';

const colorPalette = {
  primary: '#344955',
  secondary: '#F5F7FA',
  accent: '#4AD7D1',
  background: '#FFFFFF',
  textPrimary: '#2D3436',
  textSecondary: '#636E72',
  border: '#DFE6E9',
  error: '#D32F2F',
  success: '#388E3C',
  warning: '#FFA000'
};

const paymentMethods = [
  { id: 'card', label: 'Credit/Debit Card', icon: <CreditCard />, available: false },
  { id: 'upi', label: 'UPI Payment', icon: <Payment />, available: false },
  { id: 'netbanking', label: 'Net Banking', icon: <AccountBalance />, available: false },
  { id: 'cod', label: 'Cash on Delivery', icon: <LocalAtm />, available: true }
];

const Checkout = ({ cookie }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [modalOpen, setModalOpen] = useState(false);

  const bookingDetails = location.state?.bookingDetails;

  const handlePayment = async () => {
    const selectedMethod = paymentMethods.find(m => m.id === paymentMethod);

    if (!selectedMethod?.available) {
      setModalOpen(true);
      return;
    }

    if (!cookie?.id) {
      setError('User not logged in properly. Please login again.');
      return;
    }

    setProcessing(true);
    try {
      const bookingData = {
        ...bookingDetails,
        userid: cookie.id
      };

      await axios.post('http://localhost:7000/bookings', bookingData);

      setPaymentSuccess(true);
      setTimeout(() => navigate('/bookings'), 2000);
    } catch (err) {
      setError('Failed to complete booking. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleMethodChange = (e) => {
    setPaymentMethod(e.target.value);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (!bookingDetails) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Alert severity="error">No booking details found. Please start again.</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colorPalette.secondary, py: 6, px: { xs: 2, sm: 4 } }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={handleBack} sx={{ mr: 2 }}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 700, color: colorPalette.primary }}>
            Checkout
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Order Summary */}
          <Grid item xs={12} md={7}>
            <Paper elevation={0} sx={{
              borderRadius: 3, p: 3,
              backgroundColor: colorPalette.background,
              border: `1px solid ${colorPalette.border}`
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: colorPalette.primary }}>
                Order Summary
              </Typography>

              <Stack spacing={2} sx={{ mb: 3 }}>
                <SummaryRow label="Service" value={bookingDetails.servicename} />
                <SummaryRow label="Date & Time" value={`${bookingDetails.bookingdate} at ${bookingDetails.bookingtime}`} />
                <SummaryRow label="Priority" value={bookingDetails.bookingpriority} />
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Typography variant="h6" fontWeight={600}>Total Amount:</Typography>
                <Typography variant="h5" fontWeight={700} color={colorPalette.primary}>
                  ₹{bookingDetails.bookingprice}
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Payment Methods */}
          <Grid item xs={12} md={5}>
            <Paper elevation={0} sx={{
              borderRadius: 3, p: 3,
              backgroundColor: colorPalette.background,
              border: `1px solid ${colorPalette.border}`
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: colorPalette.primary }}>
                Payment Method
              </Typography>

              <RadioGroup value={paymentMethod} onChange={handleMethodChange} sx={{ mb: 3 }}>
                {paymentMethods.map(method => (
                  <PaymentOption key={method.id} method={method} selected={paymentMethod} setSelected={setPaymentMethod} />
                ))}
              </RadioGroup>

              {paymentMethod === 'cod' && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  Pay cash to the service provider after completion.
                </Alert>
              )}

              {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
              {paymentSuccess ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Payment successful! Redirecting...
                </Alert>
              ) : (
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handlePayment}
                  disabled={processing}
                  sx={{
                    backgroundColor: colorPalette.accent,
                    color: '#fff',
                    fontWeight: 600,
                    py: 1.5,
                    borderRadius: 2,
                    fontSize: '1rem',
                    textTransform: 'none',
                    '&:hover': {
                      backgroundColor: '#3AAFA9',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }
                  }}
                >
                  {processing ? <CircularProgress size={24} sx={{ color: 'inherit' }} /> : 'Confirm & Pay'}
                </Button>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Modal for unavailable payments */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Payment Method Unavailable</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Selected payment method is currently unavailable. Please select another option.
          </Typography>
          <Typography variant="body2" color="textSecondary">
            We currently only accept Cash on Delivery.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal} sx={{ textTransform: 'none', fontWeight: 600, color: colorPalette.primary }}>
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Small reusable components
const SummaryRow = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
    <Typography color="textSecondary">{label}:</Typography>
    <Typography fontWeight={500}>{value}</Typography>
  </Box>
);

const PaymentOption = ({ method, selected, setSelected }) => (
  <Paper
    elevation={0}
    onClick={() => setSelected(method.id)}
    sx={{
      mb: 2,
      p: 2,
      borderRadius: 2,
      border: `1px solid ${selected === method.id ? colorPalette.accent : colorPalette.border}`,
      backgroundColor: selected === method.id ? '#F0FDFA' : 'inherit',
      cursor: 'pointer',
      '&:hover': { borderColor: colorPalette.accent }
    }}
  >
    <FormControlLabel
      value={method.id}
      control={<Radio color="primary" />}
      label={
        <Box sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
          <Box sx={{ mr: 2, color: colorPalette.primary }}>{method.icon}</Box>
          <Typography>{method.label}</Typography>
        </Box>
      }
      sx={{ width: '100%', m: 0 }}
    />
  </Paper>
);

export default Checkout;
