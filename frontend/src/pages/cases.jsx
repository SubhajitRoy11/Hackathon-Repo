import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { getMyCases, updateStatus } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import {
  Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  Chip, Button, Drawer, Box, Stack, TextField, FormControl,
  InputLabel, Select, MenuItem, Alert, Divider, IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const STATUS_COLOR = { New: 'info', Assigned: 'warning', 'In Progress': 'secondary', Pending: 'default', Resolved: 'success', Escalated: 'error' };
const SEV_COLOR    = { Low: 'success', Medium: 'warning', High: 'error' };
const STATUSES     = ['New', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Escalated'];

export default function AllCases() {
  const { user }          = useAuth();
  const [cases, setCases] = useState([]);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote]           = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [whatChanged, setWhatChanged] = useState('');
  const [msg, setMsg]     = useState('');

  const fetch = () => getMyCases().then(r => setCases(r.data));
  useEffect(() => { fetch(); }, []);

  const openPanel = (c) => {
    setSelected(c);
    setNewStatus(c.status);
    setActionTaken(c.actionTaken || '');
    setWhatChanged(c.whatChanged || '');
    setNote('');
  };

  const handleUpdate = async () => {
    // FEATURE: Case Lifecycle update
    await updateStatus(selected._id, { status: newStatus, note, actionTaken, whatChanged });
    setMsg('Case updated!');
    setSelected(null);
    fetch();
  };

  return (
    <Layout title="All Cases">
      <Typography variant="h5" fontWeight="bold" gutterBottom>Case Inbox</Typography>
      {msg && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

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
              <TableCell><b>Submitted By</b></TableCell>
              <TableCell><b>Date</b></TableCell>
              <TableCell><b>Action</b></TableCell>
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
                <TableCell>{c.isAnonymous ? 'Anonymous' : c.submittedBy?.name || '—'}</TableCell>
                <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Button size="small" variant="outlined" onClick={() => openPanel(c)}>
                    Update
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {cases.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Typography color="text.secondary" variant="body2" py={2}>No cases</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Slide-in update panel */}
      <Drawer anchor="right" open={!!selected} onClose={() => setSelected(null)}>
        <Box sx={{ width: 380, p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Update Case</Typography>
            <IconButton onClick={() => setSelected(null)}><CloseIcon /></IconButton>
          </Stack>

          {selected && (
            <Stack spacing={2}>
              <Typography variant="body2" color="primary" fontFamily="monospace" fontWeight="bold">
                {selected.trackingId}
              </Typography>
              <Typography variant="subtitle1" fontWeight={600}>{selected.title}</Typography>
              <Typography variant="body2" color="text.secondary">{selected.description}</Typography>

              {/* Previous notes */}
              {selected.notes?.length > 0 && (
                <>
                  <Divider />
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>PREVIOUS NOTES</Typography>
                  {selected.notes.map((n, i) => (
                    <Box key={i} bgcolor="#f5f5f5" p={1.5} borderRadius={1}>
                      <Typography variant="body2">{n.text}</Typography>
                    </Box>
                  ))}
                </>
              )}

              <Divider />

              {/* FEATURE: Lifecycle — change status */}
              <FormControl fullWidth size="small">
                <InputLabel>Move to Status</InputLabel>
                <Select value={newStatus} label="Move to Status" onChange={e => setNewStatus(e.target.value)}>
                  {STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>

              <TextField
                label="Add Note"
                value={note}
                onChange={e => setNote(e.target.value)}
                multiline rows={3}
                fullWidth size="small"
                placeholder="Describe what you've done..."
              />

              {/* Extra fields only shown when resolving — feeds Public Hub */}
              {newStatus === 'Resolved' && (
                <>
                  <Alert severity="info" sx={{ py: 0.5 }}>
                    These fields appear on the Public Hub so staff can see what changed.
                  </Alert>
                  <TextField
                    label="Action Taken"
                    value={actionTaken}
                    onChange={e => setActionTaken(e.target.value)}
                    fullWidth size="small"
                    placeholder="What action did management take?"
                  />
                  <TextField
                    label="What Changed"
                    value={whatChanged}
                    onChange={e => setWhatChanged(e.target.value)}
                    fullWidth size="small"
                    placeholder="What is different now because of this?"
                  />
                </>
              )}

              <Button variant="contained" onClick={handleUpdate} size="large">
                Save Update
              </Button>
            </Stack>
          )}
        </Box>
      </Drawer>
    </Layout>
  );
}
