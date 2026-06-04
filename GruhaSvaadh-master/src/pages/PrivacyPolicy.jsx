import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Paper, IconButton, Divider, Fade } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, Routes, Route } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import SecurityIcon from '@mui/icons-material/Security';
import InfoIcon from '@mui/icons-material/Info';
import PersonIcon from '@mui/icons-material/Person';
import PolicyIcon from '@mui/icons-material/Policy';
import ShareIcon from '@mui/icons-material/Share';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import GavelIcon from '@mui/icons-material/Gavel';
import UpdateIcon from '@mui/icons-material/Update';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';

// Keep the existing color palette
const colorPalette = {
  primary: '#000000',
  secondary: '#ffffff',
  accent1: '#e6c9aa',
  accent2: '#cd9355',
  accent3: '#b45d00',
};

const sectionData = [
  {
    id: 'introduction',
    title: 'Introduction',
    icon: <InfoIcon />,
    content: 'At GruhaSvaadh, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our home services platform. Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the platform.'
  },
  {
    id: 'information-collection',
    title: 'Information We Collect',
    icon: <PersonIcon />,
    content: 'We collect information that you voluntarily provide to us when you register on our platform, express interest in obtaining information about us or our services, or otherwise contact us. The personal information we collect may include your name, email address, phone number, and residential address.'
  },
  {
    id: 'information-usage',
    title: 'How We Use Your Information',
    icon: <PolicyIcon />,
    content: 'We use the information we collect to provide, maintain, and improve our services, communicate with you about services, protect our users, and comply with legal obligations. This includes processing your bookings, sending service notifications, and enhancing your user experience on our platform.'
  },
  {
    id: 'information-sharing',
    title: 'Information Sharing and Disclosure',
    icon: <ShareIcon />,
    content: 'We may share your information with service providers to facilitate your service requests. We may also share information when required by law, to protect rights and safety, or with your consent. We do not sell or rent your personal information to third parties.'
  },
  {
    id: 'data-security',
    title: 'Data Security',
    icon: <SecurityIcon />,
    content: 'We implement appropriate technical and organizational measures to maintain the security of your personal information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.'
  },
  {
    id: 'your-rights',
    title: 'Your Rights',
    icon: <DataUsageIcon />,
    content: 'You have the right to access, correct, or delete your personal information. You can also object to processing of your information or request data portability. To exercise these rights, please contact us through our support channels.'
  },
  {
    id: 'policy-changes',
    title: 'Changes to This Policy',
    icon: <UpdateIcon />,
    content: 'We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the effective date at the top of this Privacy Policy.'
  },
  {
    id: 'contact-us',
    title: 'Contact Us',
    icon: <ContactSupportIcon />,
    content: 'If you have any questions about this Privacy Policy or our practices, please contact us at support@gruhasvaadh.com or through our contact form.'
  }
];

// Main Privacy Policy component
const PrivacyPolicy = () => {
  const location = useLocation();
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setShowScrollTop(scrollPosition > 500);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <Routes>
      <Route path="/" element={<PrivacyPolicyMain />} />
      <Route path="/:sectionId" element={<SectionDetail />} />
    </Routes>
  );
};

// Main page with all sections
const PrivacyPolicyMain = () => {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      sx={{ 
        backgroundColor: colorPalette.secondary,
        minHeight: '100vh',
        py: 8,
        position: 'relative',
      }}
    >
      <Container maxWidth="lg">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Typography 
            variant="h3" 
            sx={{ 
              textAlign: 'center',
              mb: 6,
              fontWeight: 700,
              color: colorPalette.primary,
              position: 'relative',
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: '-10px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '80px',
                height: '3px',
                backgroundColor: colorPalette.accent2,
                borderRadius: '2px'
              }
            }}
          >
            Privacy Policy
          </Typography>
        </motion.div>

        <Box 
          sx={{ 
            display: 'grid', 
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)'
            },
            gap: 4
          }}
        >
          {sectionData.map((section, index) => (
            <SectionCard 
              key={section.id}
              section={section}
              delay={0.2 + index * 0.1}
            />
          ))}
        </Box>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <Box sx={{ textAlign: 'center', mt: 8, color: colorPalette.accent3 }}>
            <Typography variant="body2">
              &copy; {new Date().getFullYear()} GruhaSvaadh. All rights reserved.
            </Typography>
          </Box>
        </motion.div>
      </Container>
      
      <ScrollTopButton />
    </Box>
  );
};

// Scroll to top button component
const ScrollTopButton = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setShowScrollTop(scrollPosition > 500);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <Fade in={showScrollTop}>
      <IconButton
        onClick={scrollToTop}
        sx={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          backgroundColor: colorPalette.accent2,
          color: colorPalette.secondary,
          '&:hover': {
            backgroundColor: colorPalette.accent3,
          },
          zIndex: 1000,
          boxShadow: '0 3px 5px rgba(0,0,0,0.2)',
        }}
      >
        <ArrowUpwardIcon />
      </IconButton>
    </Fade>
  );
};

// Individual section card component
const SectionCard = ({ section, delay }) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
      }}
      transition={{ duration: 0.6, delay }}
    >
      <Paper 
        component={Link}
        to={`/privacy-policy/${section.id}`}
        elevation={0} 
        sx={{
          p: 4,
          borderRadius: 2,
          border: `1px solid ${colorPalette.accent1}`,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          textDecoration: 'none',
          color: 'inherit',
          '&:hover': {
            boxShadow: `0 8px 30px rgba(205, 147, 85, 0.15)`,
            transform: 'translateY(-4px)',
            transition: 'all 0.4s ease',
            backgroundColor: `rgba(230, 201, 170, 0.05)`,
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box sx={{ 
            mr: 2, 
            color: colorPalette.accent3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {section.icon}
          </Box>
          <Typography 
            variant="h5" 
            sx={{ 
              color: colorPalette.accent3,
              fontWeight: 600,
              flexGrow: 1
            }}
          >
            {section.title}
          </Typography>
        </Box>
        
        <Divider sx={{ 
          my: 1.5, 
          backgroundColor: colorPalette.accent1,
          opacity: 0.5
        }} />
        
        <Typography 
          variant="body1" 
          sx={{ 
            color: colorPalette.primary,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {section.content}
        </Typography>
        
        <Box sx={{ 
          mt: 'auto', 
          pt: 2, 
          textAlign: 'right',
          color: colorPalette.accent2,
          fontWeight: 500,
          fontSize: '0.9rem'
        }}>
          Read more
        </Box>
      </Paper>
    </motion.div>
  );
};

// Section detail page
const SectionDetail = () => {
  const location = useLocation();
  const sectionId = location.pathname.split('/').pop();
  const section = sectionData.find(s => s.id === sectionId);
  
  if (!section) {
    return (
      <Container>
        <Typography>Section not found</Typography>
        <Link to="/privacy-policy">Back to Privacy Policy</Link>
      </Container>
    );
  }
  
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ 
        backgroundColor: colorPalette.secondary,
        minHeight: '100vh',
        py: 8
      }}
    >
      <Container maxWidth="md">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <IconButton 
            component={Link} 
            to="/privacy-policy"
            sx={{ 
              mb: 3,
              color: colorPalette.accent3,
              '&:hover': {
                backgroundColor: `rgba(205, 147, 85, 0.1)`,
              }
            }}
          >
            <ArrowBackIcon /> 
            <Typography sx={{ ml: 1 }}>Back to Privacy Policy</Typography>
          </IconButton>
        </motion.div>

        <Paper 
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 3,
            border: `1px solid ${colorPalette.accent1}`,
            boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
          }}
        >
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7 }}
          >
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              mb: 4,
              pb: 2,
              borderBottom: `2px solid ${colorPalette.accent1}`
            }}>
              <Box sx={{ 
                mr: 2,
                p: 1.5,
                borderRadius: '50%',
                backgroundColor: `rgba(205, 147, 85, 0.1)`,
                color: colorPalette.accent3,
                display: 'flex',
              }}>
                {section.icon}
              </Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  color: colorPalette.accent3,
                  fontWeight: 700
                }}
              >
                {section.title}
              </Typography>
            </Box>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <Typography 
              variant="body1" 
              sx={{ 
                color: colorPalette.primary,
                fontSize: '1.1rem',
                lineHeight: 1.8,
                mb: 4
              }}
            >
              {section.content}
            </Typography>

            <Box sx={{ 
              backgroundColor: `rgba(230, 201, 170, 0.2)`,
              p: 3,
              borderRadius: 2,
              mt: 4
            }}>
              <Typography variant="h6" sx={{ color: colorPalette.accent3, mb: 1 }}>
                Need more information?
              </Typography>
              <Typography variant="body2">
                If you have specific questions about {section.title.toLowerCase()}, please contact our support team at <b>support@gruhasvaadh.com</b>.
              </Typography>
            </Box>
          </motion.div>
        </Paper>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            mt: 4,
            pt: 2,
            borderTop: `1px solid ${colorPalette.accent1}`,
          }}>
            <Typography variant="body2" sx={{ color: colorPalette.accent2 }}>
              Last updated: May 2023
            </Typography>
            <Typography variant="body2" sx={{ color: colorPalette.accent2 }}>
              &copy; {new Date().getFullYear()} GruhaSvaadh
            </Typography>
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
};

export default PrivacyPolicy;