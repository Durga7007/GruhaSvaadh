import React, { useEffect, useState } from 'react';
import { Container, Typography, Grid, Card, CardContent, CardActions, Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, TextField, IconButton, Snackbar, Alert, CircularProgress, Avatar, Tooltip, Paper, Divider, useTheme, useMediaQuery } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Person as PersonIcon, Phone as PhoneIcon, Email as EmailIcon, Home as HomeIcon, Search as SearchIcon } from '@mui/icons-material';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = {
  black: '#000000',
  white: '#ffffff',
  primary: '#cd9355',
  secondary: '#b45d00',
  background: '#f5f5f5',
  lightPrimary: '#e6c9aa',
  error: '#f44336',
  success: '#4caf50'
};

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  },
  exit: {
    y: -20,
    opacity: 0,
    transition: {
      duration: 0.3
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { 
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  },
  hover: {
    scale: 1.05,
    boxShadow: '0 8px 20px rgba(205, 147, 85, 0.2)',
    transition: { duration: 0.3 }
  }
};

const ManageProviders = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [providers, setProviders] = useState([]);
  const [filteredProviders, setFilteredProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openAdd, setOpenAdd] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newProvider, setNewProvider] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    avatar: ''
  });
  const [deleteId, setDeleteId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:7000/users');
      const providersList = res.data.filter(u => u.role === 'provider');
      setProviders(providersList);
      setFilteredProviders(providersList);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to fetch providers', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };
  
  // Filter providers based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProviders(providers);
    } else {
      const filtered = providers.filter(provider => 
        provider.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.phone?.toString().includes(searchTerm)
      );
      setFilteredProviders(filtered);
    }
  }, [searchTerm, providers]);

  useEffect(() => {
    fetchProviders();
  }, []);

  const handleAddProvider = async () => {
    try {
      await axios.post('http://localhost:7000/users', {
        ...newProvider,
        role: 'provider'
      });
      setSnackbar({ open: true, message: 'Provider added successfully', severity: 'success' });
      setOpenAdd(false);
      setNewProvider({ name: '', email: '', phone: '', address: '', avatar: '' });
      fetchProviders();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to add provider', severity: 'error' });
    }
  };

  const handleDeleteProvider = async () => {
    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:7000/users/${deleteId}`);
      setSnackbar({ open: true, message: 'Provider deleted successfully', severity: 'success' });
      setDeleteId(null);
      fetchProviders();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to delete provider', severity: 'error' });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: COLORS.background, minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 2 : 0 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: COLORS.black }}>
                Manage Providers
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, width: isMobile ? '100%' : 'auto', flexDirection: isMobile ? 'column' : 'row' }}>
                <Paper
                  component={motion.div}
                  whileHover={{ scale: 1.02 }}
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    px: 2, 
                    py: 1, 
                    borderRadius: 2,
                    width: isMobile ? '100%' : '300px'
                  }}
                >
                  <SearchIcon sx={{ color: COLORS.secondary, mr: 1 }} />
                  <TextField
                    placeholder="Search providers..."
                    variant="standard"
                    fullWidth
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{ disableUnderline: true }}
                  />
                </Paper>
                <Button
                  component={motion.button}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setOpenAdd(true)}
                  sx={{ 
                    bgcolor: COLORS.primary, 
                    color: COLORS.white, 
                    fontWeight: 600, 
                    py: 1.5,
                    px: 3,
                    borderRadius: 2,
                    '&:hover': { bgcolor: COLORS.secondary },
                    width: isMobile ? '100%' : 'auto'
                  }}
                >
                  Add Provider
                </Button>
              </Box>
            </Box>
          </motion.div>
          
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 8, flexDirection: 'column', gap: 2 }}>
              <motion.div
                animate={{ 
                  rotate: 360,
                  scale: [1, 1.1, 1],
                }}
                transition={{ 
                  rotate: { duration: 1.5, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 1, repeat: Infinity, repeatType: 'reverse' }
                }}
              >
                <CircularProgress size={60} sx={{ color: COLORS.primary }} />
              </motion.div>
              <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
                Loading providers...
              </Typography>
            </Box>
          ) : filteredProviders.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3, mt: 4 }}>
                <Typography variant="h6" color="textSecondary">
                  {searchTerm ? 'No providers match your search' : 'No providers found'}
                </Typography>
                {searchTerm && (
                  <Button 
                    variant="outlined" 
                    sx={{ mt: 2, borderColor: COLORS.primary, color: COLORS.primary }}
                    onClick={() => setSearchTerm('')}
                  >
                    Clear Search
                  </Button>
                )}
              </Paper>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <Grid container spacing={3}>
                <AnimatePresence>
                  {filteredProviders.map((provider, index) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={provider.id || provider.userid}>
                      <motion.div
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        whileHover="hover"
                        custom={index}
                        transition={{ delay: index * 0.05 }}
                        layout
                      >
                        <Card sx={{ 
                          borderRadius: 3, 
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)', 
                          border: `1px solid ${COLORS.primary}20`,
                          height: 350, 
                          display: 'flex',
                          flexDirection: 'column',
                          overflow: 'hidden'
                        }}>
                          <Box sx={{ 
                            display: 'flex', 
                            justifyContent: 'center', 
                            pt: 3, 
                            mb: 1,
                            position: 'relative'
                          }}>
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: [0, -5, 5, -5, 0] }}
                              transition={{ duration: 0.5 }}
                            >
                              <Avatar 
                                src={provider.avatar} 
                                sx={{ 
                                  width: 80, 
                                  height: 80, 
                                  bgcolor: COLORS.primary,
                                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                                }}
                              >
                                {provider.name ? provider.name.charAt(0).toUpperCase() : <PersonIcon />}
                              </Avatar>
                            </motion.div>
                          </Box>
                          <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.primary, mb: 1, textAlign: 'center', height: 32, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {provider.name}
                            </Typography>
                            <Divider sx={{ my: 1.5, width: '50%', mx: 'auto', bgcolor: COLORS.lightPrimary }} />
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                              <EmailIcon sx={{ color: COLORS.secondary, mr: 1, fontSize: 18 }} />
                              <Typography variant="body2" sx={{ color: COLORS.secondary, height: 24, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {provider.email}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <PhoneIcon sx={{ color: COLORS.black, opacity: 0.7, mr: 1, fontSize: 18 }} />
                              <Typography variant="body2" sx={{ color: COLORS.black, opacity: 0.7, height: 24, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {provider.phone}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <HomeIcon sx={{ color: COLORS.black, opacity: 0.7, mr: 1, fontSize: 18, alignSelf: 'flex-start'}} />
                              <Typography variant="body2" sx={{ color: COLORS.black, opacity: 0.7, textAlign: 'center', height: 48, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {provider.address}
                              </Typography>
                            </Box>
                          </CardContent>
                          <CardActions sx={{ justifyContent: 'center' }}>
                            <Tooltip title="Delete Provider">
                              <IconButton 
                                component={motion.button}
                                whileHover={{ scale: 1.2, rotate: 10 }}
                                whileTap={{ scale: 0.9 }}
                                color="error" 
                                onClick={() => setDeleteId(provider.id || provider.userid)}
                                sx={{ 
                                  bgcolor: 'rgba(244, 67, 54, 0.1)', 
                                  '&:hover': { bgcolor: 'rgba(244, 67, 54, 0.2)' } 
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </CardActions>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </AnimatePresence>
              </Grid>
            </motion.div>
          )}
        </motion.div>

        {/* Add Provider Dialog */}
        <AnimatePresence>
          {openAdd && (
            <Dialog 
              open={openAdd} 
              onClose={() => setOpenAdd(false)} 
              maxWidth="sm" 
              fullWidth
              PaperComponent={motion.div}
              PaperProps={{
                initial: { opacity: 0, y: -20 },
                animate: { opacity: 1, y: 0 },
                exit: { opacity: 0, y: 20 },
                transition: { duration: 0.3 }
              }}
            >
              <DialogTitle sx={{ 
                bgcolor: COLORS.primary, 
                color: COLORS.white,
                py: 2,
                fontWeight: 600
              }}>
                Add New Provider
              </DialogTitle>
              <DialogContent sx={{ pt: 3, pb: 2 }}>
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={containerVariants}
                >
                  <motion.div variants={itemVariants}>
                    <TextField
                      label="Name"
                      fullWidth
                      margin="normal"
                      value={newProvider.name}
                      onChange={e => setNewProvider({ ...newProvider, name: e.target.value })}
                      InputProps={{
                        startAdornment: (
                          <PersonIcon sx={{ color: COLORS.secondary, mr: 1 }} />
                        ),
                      }}
                    />
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <TextField
                      label="Email"
                      fullWidth
                      margin="normal"
                      value={newProvider.email}
                      onChange={e => setNewProvider({ ...newProvider, email: e.target.value })}
                      InputProps={{
                        startAdornment: (
                          <EmailIcon sx={{ color: COLORS.secondary, mr: 1 }} />
                        ),
                      }}
                    />
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <TextField
                      label="Phone"
                      fullWidth
                      margin="normal"
                      value={newProvider.phone}
                      onChange={e => setNewProvider({ ...newProvider, phone: e.target.value })}
                      InputProps={{
                        startAdornment: (
                          <PhoneIcon sx={{ color: COLORS.secondary, mr: 1 }} />
                        ),
                      }}
                    />
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <TextField
                      label="Address"
                      fullWidth
                      margin="normal"
                      value={newProvider.address}
                      onChange={e => setNewProvider({ ...newProvider, address: e.target.value })}
                      InputProps={{
                        startAdornment: (
                          <HomeIcon sx={{ color: COLORS.secondary, mr: 1 }} />
                        ),
                      }}
                    />
                  </motion.div>
                  <motion.div variants={itemVariants}>
                    <TextField
                      label="Avatar URL"
                      fullWidth
                      margin="normal"
                      value={newProvider.avatar}
                      onChange={e => setNewProvider({ ...newProvider, avatar: e.target.value })}
                    />
                  </motion.div>
                </motion.div>
              </DialogContent>
              <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button 
                  onClick={() => setOpenAdd(false)} 
                  color="secondary"
                  component={motion.button}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleAddProvider} 
                  variant="contained" 
                  component={motion.button}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  sx={{ 
                    bgcolor: COLORS.primary, 
                    color: COLORS.white, 
                    fontWeight: 600,
                    px: 3
                  }}
                >
                  Add Provider
                </Button>
              </DialogActions>
            </Dialog>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Dialog */}
        <AnimatePresence>
          {!!deleteId && (
            <Dialog 
              open={!!deleteId} 
              onClose={() => setDeleteId(null)}
              PaperComponent={motion.div}
              PaperProps={{
                initial: { opacity: 0, scale: 0.8 },
                animate: { opacity: 1, scale: 1 },
                exit: { opacity: 0, scale: 0.8 },
                transition: { duration: 0.3 }
              }}
            >
              <DialogTitle sx={{ color: COLORS.error, fontWeight: 600 }}>
                Delete Provider
              </DialogTitle>
              <DialogContent>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Typography>Are you sure you want to delete this provider?</Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    This action cannot be undone.
                  </Typography>
                </motion.div>
              </DialogContent>
              <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button 
                  onClick={() => setDeleteId(null)} 
                  color="secondary"
                  component={motion.button}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleDeleteProvider} 
                  color="error" 
                  variant="contained"
                  component={motion.button}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={deleteLoading}
                  startIcon={deleteLoading ? <CircularProgress size={20} color="inherit" /> : <DeleteIcon />}
                >
                  {deleteLoading ? 'Deleting...' : 'Delete'}
                </Button>
              </DialogActions>
            </Dialog>
          )}
        </AnimatePresence>

        {/* Snackbar for notifications */}
        <Snackbar 
          open={snackbar.open} 
          autoHideDuration={3000} 
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default ManageProviders;