import React from 'react';
import { Container, Grid, Typography, Box, IconButton } from '@mui/material';
import { Facebook, Twitter, Instagram, LinkedIn, Phone, Email, LocationOn } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';

const colorPalette = {
    primary: '#000000',
    secondary: '#ffffff',
    accent1: '#cd9355',
    accent2: '#cd9355',
    accent3: '#b45d00',
    background: '#2d2d2d',
};

// Update the FooterLink component to accept onClick prop
const FooterLink = ({ children, onClick }) => (
    <Typography
        variant="body2"
        onClick={onClick}
        sx={{
            color: 'rgba(255, 255, 255, 0.7)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            '&:hover': {
                color: colorPalette.accent1,
                transform: 'translateX(5px)',
            }
        }}
    >
        {children}
    </Typography>
);

// In the Footer component, update the Company section:
<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <FooterLink onClick={() => {
        navigate('/about');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }}>
        About Us
    </FooterLink>
    <FooterLink>Contact Us</FooterLink>
    <FooterLink>Privacy Policy</FooterLink>
    <FooterLink>Terms of Service</FooterLink>
</Box>
const SocialButton = ({ icon }) => (
    <IconButton
        sx={{
            color: colorPalette.accent1,
            transition: 'all 0.3s ease',
            '&:hover': {
                transform: 'translateY(-3px)',
                color: colorPalette.accent2,
                backgroundColor: 'rgba(205, 147, 85, 0.1)',
            }
        }}
    >
        {icon}
    </IconButton>
);

const Footer = () => {
    const navigate = useNavigate();

    const handleLogoClick = () => {
        navigate('/');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Box sx={{
            backgroundColor: colorPalette.background,
            color: colorPalette.secondary,
            pt: 6,
            pb: 3,
            mt: 'auto',
            position: 'relative',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: `linear-gradient(90deg, ${colorPalette.accent1}, ${colorPalette.accent2}, ${colorPalette.accent3})`,
            }
        }}>
            <Container maxWidth="lg">
                <Grid container spacing={4}>
                    <Grid item xs={12} md={4}>
                        <Box 
                            sx={{ 
                                mb: 3, 
                                transform: 'scale(0.9)', 
                                transformOrigin: 'left',
                                cursor: 'pointer',
                                transition: 'transform 0.3s ease',
                                '&:hover': {
                                    transform: 'scale(0.95)'
                                }
                            }}
                            onClick={handleLogoClick}
                        >
                            <img src="/LogoNBG.png" alt="GruhaSvaadh" style={{ height: '80px' }} />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 3, color: 'rgba(255, 255, 255, 0.7)' }}>
                            Your trusted partner for professional home services. Quality work, reliable experts.
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <SocialButton icon={<Facebook />} />
                            <SocialButton icon={<Twitter />} />
                            <SocialButton icon={<Instagram />} />
                            <SocialButton icon={<LinkedIn />} />
                        </Box>
                    </Grid>

                    <Grid item xs={6} md={2}>
                        <Typography variant="h6" sx={{ mb: 3, color: colorPalette.accent1 }}>
                            Company
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FooterLink onClick={() => {
                                navigate('/about');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}>
                                About Us
                            </FooterLink>
                            <FooterLink onClick={() => {
                                navigate('/contact');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}>Contact Us</FooterLink>
                            <FooterLink onClick={() => {
                                navigate('/privacypolicy');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}>Privacy Policy</FooterLink>
                            <FooterLink>Terms of Service</FooterLink>
                        </Box>
                    </Grid>

                    <Grid item xs={6} md={3}>
                        <Typography variant="h6" sx={{ mb: 3, color: colorPalette.accent1 }}>
                            Services
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FooterLink>Home Cleaning</FooterLink>
                            <FooterLink>Plumbing</FooterLink>
                            <FooterLink>Electrical Work</FooterLink>
                            <FooterLink>Painting</FooterLink>
                        </Box>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <Typography variant="h6" sx={{ mb: 3, color: colorPalette.accent1 }}>
                            Address
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocationOn sx={{ color: colorPalette.accent1 }} />
                                <FooterLink>123 Service Street, Bangalore</FooterLink>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Phone sx={{ color: colorPalette.accent1 }} />
                                <FooterLink>+91 123 456 7890</FooterLink>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Email sx={{ color: colorPalette.accent1 }} />
                                <FooterLink>support@gruhasvaadh.com</FooterLink>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

                <Box sx={{
                    mt: 6,
                    pt: 3,
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    textAlign: 'center'
                }}>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                        © {new Date().getFullYear()} GruhaSvaadh. All rights reserved.
                    </Typography>
                </Box>
            </Container>
        </Box>
    );
};

export default Footer;