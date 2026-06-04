import React, { useEffect } from 'react';
import { AppBar, Toolbar, Button, Box } from '@mui/material';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined';
import HomeRepairServiceIcon from '@mui/icons-material/HomeRepairService';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LoginIcon from '@mui/icons-material/Login';

const Navbar = () => {
    const Navigate = useNavigate();
    const { cookie } = useAuth();

    useEffect(() => {
        console.log('Full cookie object:', cookie);
        console.log('User role:', cookie?.role);
        console.log('User name:', cookie?.name);
    }, [cookie]);

    const renderNavButtons = () => {
        if (!cookie) {
            return (
                <>
                    <Button color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                        onClick={() => Navigate('/')} startIcon={<WidgetsOutlinedIcon />}>Home</Button>
                    <Button color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                        onClick={() => Navigate('/explore')} startIcon={<HomeRepairServiceIcon />}>Explore</Button>
                </>
            );
        }

        // User is logged in - show role-specific buttons
        const buttons = [
            <Button key="home" color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                onClick={() => Navigate('/')} startIcon={<WidgetsOutlinedIcon />}>Home</Button>,
            <Button key="explore" color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                onClick={() => Navigate('/explore')} startIcon={<HomeRepairServiceIcon />}>Explore</Button>
        ];

        // Modify the admin check
        if (cookie && cookie.role === 'admin') {
            buttons.push(
                <Button key="admin" color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                    onClick={() => Navigate('/admin-dashboard')} startIcon={<HomeRepairServiceIcon />}>
                    Dashboard
                </Button>
            );
            // Add Bookings for admin
            buttons.push(
                <Button key="admin-bookings" color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                    onClick={() => Navigate('/bookings')} startIcon={<PendingActionsOutlinedIcon />}>
                    Bookings
                </Button>
            );
        }

        // Add other role-specific buttons
        if (cookie.role === 'provider') {
            buttons.push(
                <Button key="provider" color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                    onClick={() => Navigate('/provider-dashboard')}>Dashboard</Button>
            );
        }
        if (cookie.role === 'user' || cookie.role === 'provider') {
            buttons.push(
                <Button key="bookings" color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                    onClick={() => Navigate('/bookings')} startIcon={<PendingActionsOutlinedIcon />}>Bookings</Button>
            );
        }

        return buttons;
    };

    return (
        <AppBar position="static" sx={{ backgroundColor: '#ffffff', color: '#000000', boxShadow: 'none', borderBottom: '2px solid #cd9355' }}>
            <Toolbar>
                <img src="LogoNBG.png" alt="GruhaSvaadh" style={{ height: '60px', marginRight: 'auto' }} 
                    onClick={() => Navigate('/')} />
                
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: '20px', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
                    {renderNavButtons()}
                </Box>

                {cookie ? (
                    <Button color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                        onClick={() => Navigate('/profile')} startIcon={<AccountCircleIcon />}>
                        {cookie.name || 'Profile'}
                    </Button>
                ) : (
                    <Button color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }} 
                        onClick={() => Navigate('/login')} startIcon={<LoginIcon />}>
                        Login
                    </Button>
                )}
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;