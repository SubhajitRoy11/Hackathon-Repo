import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, Divider, Chip, CircularProgress
} from '@mui/material';
import DashboardIcon   from '@mui/icons-material/Dashboard';
import AddCircleIcon   from '@mui/icons-material/AddCircle';
import InboxIcon       from '@mui/icons-material/Inbox';
import PublicIcon      from '@mui/icons-material/Public';
import LogoutIcon      from '@mui/icons-material/Logout';

const W = 230;

const ROLE_LABEL = { staff: 'Staff', secretariat: 'Secretariat', case_manager: 'Case Manager', admin: 'Admin' };

const NAV = [
  { href: '/dashboard', label: 'Dashboard',   icon: <DashboardIcon />,  roles: ['staff','secretariat','case_manager','admin'] },
  { href: '/submit',    label: 'Submit Case',  icon: <AddCircleIcon />,  roles: ['staff','secretariat','case_manager','admin'] },
  { href: '/cases',     label: 'All Cases',    icon: <InboxIcon />,      roles: ['secretariat','case_manager','admin'] },
  { href: '/hub',       label: 'Public Hub',   icon: <PublicIcon />,     roles: ['staff','secretariat','case_manager','admin'] },
];

export default function Layout({ children, title = '' }) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading]);

  if (loading || !user)
    return <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh"><CircularProgress /></Box>;

  const links = NAV.filter(n => n.roles.includes(user.role));

  return (
    <Box display="flex">
      {/* Top bar */}
      <AppBar position="fixed" sx={{ zIndex: t => t.zIndex.drawer + 1 }} elevation={2}>
        <Toolbar>
          <Typography variant="h6" sx={{ ml: `${W}px` }} fontWeight="bold">
            NeoConnect {title && `— ${title}`}
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer variant="permanent" sx={{ width: W, '& .MuiDrawer-paper': { width: W } }}>
        <Toolbar />
        <Box px={2} py={1.5}>
          <Typography variant="subtitle2" fontWeight={700}>{user.name}</Typography>
          <Chip label={ROLE_LABEL[user.role]} size="small" color="primary" sx={{ mt: 0.5 }} />
        </Box>
        <Divider />
        <List dense>
          {links.map(({ href, label, icon }) => (
            <ListItemButton key={href} component={Link} href={href} selected={router.pathname === href}>
              <ListItemIcon sx={{ minWidth: 36 }}>{icon}</ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          ))}
        </List>
        <Divider />
        <List dense>
          <ListItemButton onClick={() => { logout(); router.push('/login'); }}>
            <ListItemIcon sx={{ minWidth: 36 }}><LogoutIcon /></ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </List>
      </Drawer>

      {/* Page content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        {children}
      </Box>
    </Box>
  );
}
