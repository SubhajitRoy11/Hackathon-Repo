import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { getMyCases } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import {
  Typography, Grid, Card, CardContent, Chip, Paper,
  Table, TableHead, TableRow, TableCell, TableBody, Box
} from '@mui/material';

const STATUS_COLOR = { New: 'info', Assigned: 'warning', 'In Progress': 'secondary', Pending: 'default', Resolved: 'success', Escalated: 'error' };
const SEV_COLOR    = { Low: 'success', Medium: 'warning', High: 'error' };

export default function Dashboard() {
  const { user }      = useAuth();
  const [cases, setCases] = useState([]);

  useEffect(() => { getMyCases().then(r => setCases(r.data)); }, []);

  const total    = cases.length;
  const open     = cases.filter(c => c.status !== 'Resolved').length;
  const resolved = cases.filter(c => c.status === 'Resolved').length;

  return (
    <Layout title="Dashboard">
      <Typography variant="h5" fontWeight="bold" gutterBottom>Welcome, {user?.name}</Typography>

      {/* Stats */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: 'Total Cases',    value: total,    color: 'primary.main' },
          { label: 'Open Cases',     value: open,     color: 'warning.main' },
          { label: 'Resolved',       value: resolved, color: 'success.main' },
        ].map(({ label, value, color }) => (
          <Grid item xs={12} sm={4} key={label}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h3" fontWeight="bold" color={color}>{value}</Typography>
                <Typography variant="body2" color="text.secondary">{label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Cases table */}
      <Typography variant="h6" gutterBottom>
        {user?.role === 'staff' ? 'My Submitted Cases' : 'All Cases'}
      </Typography>
      <Paper variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell><b>Tracking ID</b></TableCell>
              <TableCell><b>Title</b></TableCell>
              <TableCell><b>Category</b></TableCell>
              <TableCell><b>Department</b></TableCell>
              <TableCell><b>Severity</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Date</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cases.map(c => (
              <TableRow key={c._id} hover>
                <TableCell>
                  <Typography variant="body2" fontFamily="monospace" color="primary.main" fontWeight="bold">
                    {c.trackingId}
                  </Typography>
                </TableCell>
                <TableCell>{c.title}</TableCell>
                <TableCell>{c.category}</TableCell>
                <TableCell>{c.department}</TableCell>
                <TableCell><Chip label={c.severity} color={SEV_COLOR[c.severity]} size="small" /></TableCell>
                <TableCell><Chip label={c.status}   color={STATUS_COLOR[c.status]} size="small" /></TableCell>
                <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {cases.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="text.secondary" variant="body2" py={2}>No cases yet</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Layout>
  );
}
