import { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { submitCase } from '@/utils/api';
import {
  Typography, Card, CardContent, TextField, Button, Alert,
  FormControl, InputLabel, Select, MenuItem, FormControlLabel,
  Switch, Grid, Stack, Box, Chip
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function SubmitCase() {
  const router  = useRouter();
  const [form, setForm] = useState({
    title: '', description: '', category: 'Other',
    department: '', location: '', severity: 'Medium', isAnonymous: false
  });
  const [file, setFile]       = useState(null);
  const [busy, setBusy]       = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [trackingId, setTrackingId] = useState('');

  const handle = e => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const submit = async e => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      // FEATURE: Case Submission
      // Use FormData (not JSON) because we need to send a file along with text fields
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('attachment', file);

      const { data } = await submitCase(fd);
      // FEATURE: Auto Tracking ID — backend returns it in the response
      setTrackingId(data.trackingId);
      setSuccess('Your case has been submitted successfully!');
      setTimeout(() => router.push('/dashboard'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally { setBusy(false); }
  };

  // After success — show the tracking ID prominently
  if (success) return (
    <Layout title="Submit Case">
      <Box maxWidth={500} mx="auto" mt={4} textAlign="center">
        <CheckCircleIcon color="success" sx={{ fontSize: 64, mb: 2 }} />
        <Typography variant="h5" fontWeight="bold" gutterBottom>Case Submitted!</Typography>
        <Typography variant="body1" color="text.secondary" mb={3}>{success}</Typography>
        <Chip
          label={`Your Tracking ID: ${trackingId}`}
          color="primary"
          sx={{ fontSize: 18, fontFamily: 'monospace', fontWeight: 'bold', p: 2, height: 48 }}
        />
        <Typography variant="body2" color="text.secondary" mt={2}>Redirecting to dashboard...</Typography>
      </Box>
    </Layout>
  );

  return (
    <Layout title="Submit Case">
      <Typography variant="h5" fontWeight="bold" gutterBottom>Raise an Issue</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        All submissions receive a unique tracking ID (NEO-YYYY-001). You can track progress on the dashboard.
      </Typography>

      <Card variant="outlined" sx={{ maxWidth: 700 }}>
        <CardContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Stack component="form" onSubmit={submit} spacing={2.5}>

            {/* Anonymous toggle */}
            <FormControlLabel
              control={<Switch checked={form.isAnonymous} onChange={handle} name="isAnonymous" color="warning" />}
              label={
                <Box>
                  <Typography variant="body2" fontWeight={600}>Submit Anonymously</Typography>
                  <Typography variant="caption" color="text.secondary">Your name will NOT be saved or shown to anyone</Typography>
                </Box>
              }
            />

            <TextField
              label="Case Title *"
              name="title"
              value={form.title}
              onChange={handle}
              required
              fullWidth
              size="small"
              placeholder="Brief summary of the issue"
            />

            <TextField
              label="Description *"
              name="description"
              value={form.description}
              onChange={handle}
              required
              fullWidth
              multiline
              rows={4}
              size="small"
              placeholder="Describe the issue in detail..."
            />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Category *</InputLabel>
                  <Select name="category" value={form.category} label="Category *" onChange={handle}>
                    {['Safety', 'Policy', 'Facilities', 'HR', 'Other'].map(c =>
                      <MenuItem key={c} value={c}>{c}</MenuItem>
                    )}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Severity *</InputLabel>
                  <Select name="severity" value={form.severity} label="Severity *" onChange={handle}>
                    <MenuItem value="Low">Low</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField label="Department *" name="department" value={form.department} onChange={handle} required fullWidth size="small" />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Location *" name="location" value={form.location} onChange={handle} required fullWidth size="small" />
              </Grid>
            </Grid>

            {/* File attachment */}
            <Box>
              <Button variant="outlined" component="label" startIcon={<UploadFileIcon />} size="small">
                {file ? file.name : 'Attach Photo or PDF (optional, max 5MB)'}
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => setFile(e.target.files[0])} />
              </Button>
            </Box>

            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {busy ? 'Submitting...' : 'Submit Case'}
            </Button>

          </Stack>
        </CardContent>
      </Card>
    </Layout>
  );
}
