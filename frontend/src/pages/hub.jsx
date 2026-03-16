import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { getPublicCases } from '@/utils/api';
import {
  Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, Alert, Box, Card, CardContent, Grid
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PublicIcon from '@mui/icons-material/Public';

const SEV_COLOR = { Low: 'success', Medium: 'warning', High: 'error' };

export default function PublicHub() {
  const [cases, setCases] = useState([]);

  // FEATURE: Public Hub — no token needed, anyone can see this
  useEffect(() => { getPublicCases().then(r => setCases(r.data)); }, []);

  return (
    <Layout title="Public Hub">
      {/* Header banner */}
      <Card variant="outlined" sx={{ mb: 3, bgcolor: '#e3f2fd', borderColor: '#1565c0' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1.5} mb={1}>
            <PublicIcon color="primary" />
            <Typography variant="h6" fontWeight="bold" color="primary.main">
              Public Impact Hub
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            This page shows every resolved case — what issue was raised, what action management took,
            and what actually changed. Full transparency for all staff.
          </Typography>
        </CardContent>
      </Card>

      {/* Summary stats */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={4}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircleIcon color="success" sx={{ fontSize: 36 }} />
              <Typography variant="h4" fontWeight="bold" color="success.main">{cases.length}</Typography>
              <Typography variant="body2" color="text.secondary">Cases Resolved & Published</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" fontWeight="bold" color="primary.main">
                {[...new Set(cases.map(c => c.department))].length}
              </Typography>
              <Typography variant="body2" color="text.secondary">Departments Addressed</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" fontWeight="bold" color="warning.main">
                {cases.filter(c => c.severity === 'High').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">High Severity Resolved</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* The impact table */}
      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Impact Log — What Was Raised → What Changed
      </Typography>

      <Paper variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell><b>Tracking ID</b></TableCell>
              <TableCell><b>Issue Raised</b></TableCell>
              <TableCell><b>Category</b></TableCell>
              <TableCell><b>Department</b></TableCell>
              <TableCell><b>Severity</b></TableCell>
              <TableCell><b>Action Taken</b></TableCell>
              <TableCell><b>What Changed</b></TableCell>
              <TableCell><b>Resolved On</b></TableCell>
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
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>{c.title}</Typography>
                </TableCell>
                <TableCell><Chip label={c.category} size="small" /></TableCell>
                <TableCell>{c.department}</TableCell>
                <TableCell><Chip label={c.severity} color={SEV_COLOR[c.severity]} size="small" /></TableCell>
                <TableCell>
                  <Typography variant="body2" color={c.actionTaken ? 'text.primary' : 'text.disabled'}>
                    {c.actionTaken || 'Not specified'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color={c.whatChanged ? 'success.main' : 'text.disabled'}>
                    {c.whatChanged || 'Not specified'}
                  </Typography>
                </TableCell>
                <TableCell>
                  {c.resolvedAt ? new Date(c.resolvedAt).toLocaleDateString() : '—'}
                </TableCell>
              </TableRow>
            ))}
            {cases.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography color="text.secondary" variant="body2" py={3}>
                    No resolved cases yet. Resolved cases will appear here automatically.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Layout>
  );
}
