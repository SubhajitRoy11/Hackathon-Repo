import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { login as loginAPI, register as registerAPI } from '@/utils/api';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Alert, Select, MenuItem, FormControl, InputLabel, Stack, Link
} from '@mui/material';

export default function LoginPage() {
  const [isReg, setIsReg] = useState(false);
  const [form, setForm]   = useState({ name: '', email: '', password: '', role: 'staff', department: '' });
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);
  const { login }         = useAuth();
  const router            = useRouter();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      // FEATURE: JWT Auth
      // register or login → backend returns { token, name, role, ... }
      // we save it to context + localStorage so user stays logged in
      const { data } = await (isReg ? registerAPI : loginAPI)(form);
      login(data);          // saves user + attaches token to all axios calls
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally { setBusy(false); }
  };

  return (
    <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" bgcolor="#f0f4f8">
      <Card sx={{ width: 420, p: 2 }} elevation={4}>
        <CardContent>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            NeoConnect — {isReg ? 'Create Account' : 'Sign In'}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Staff Feedback & Complaint Platform
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Stack component="form" onSubmit={submit} spacing={2}>
            {isReg && <TextField label="Full Name" name="name" value={form.name} onChange={handle} required fullWidth size="small" />}

            <TextField label="Email" name="email" type="email" value={form.email} onChange={handle} required fullWidth size="small" />
            <TextField label="Password" name="password" type="password" value={form.password} onChange={handle} required fullWidth size="small" />

            {isReg && (
              <>
                <FormControl fullWidth size="small">
                  <InputLabel>Role</InputLabel>
                  <Select name="role" value={form.role} label="Role" onChange={handle}>
                    <MenuItem value="staff">Staff</MenuItem>
                    <MenuItem value="secretariat">Secretariat</MenuItem>
                    <MenuItem value="case_manager">Case Manager</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </FormControl>
                <TextField label="Department" name="department" value={form.department} onChange={handle} fullWidth size="small" />
              </>
            )}

            <Button type="submit" variant="contained" fullWidth size="large" disabled={busy}>
              {busy ? 'Please wait...' : isReg ? 'Register' : 'Sign In'}
            </Button>
          </Stack>

          <Typography variant="body2" textAlign="center" mt={2}>
            {isReg ? 'Already have an account? ' : "Don't have an account? "}
            <Link component="button" onClick={() => { setIsReg(!isReg); setError(''); }}>
              {isReg ? 'Sign in' : 'Register'}
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
