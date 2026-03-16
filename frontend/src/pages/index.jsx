import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { Box, CircularProgress } from '@mui/material';

export default function Index() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading) router.push(user ? '/dashboard' : '/login'); }, [user, loading]);
  return <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh"><CircularProgress /></Box>;
}
