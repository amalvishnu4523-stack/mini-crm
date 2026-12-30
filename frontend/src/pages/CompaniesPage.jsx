import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material';
import { getCompanies, createCompany } from '../api/companyService';

export default function CompaniesPage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', industry: '', location: '' });
  const [error, setError] = useState('');

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await getCompanies();
      setCompanies(res.data);
    } catch {
      setError('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name) { setError('Company name is required'); return; }
    try {
      await createCompany(form);
      setOpen(false);
      setForm({ name: '', industry: '', location: '' });
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create company');
    }
  };

  return (
    <Box>
      <Stack direction="row" mb={2} sx={{ alignItems: 'center' }}>
        <Typography variant="h5" fontWeight="bold" sx={{ flexGrow: 1 }}>Companies</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>+ Add Company</Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Company Name</TableCell>
              <TableCell>Industry</TableCell>
              <TableCell>Location</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} align="center"><CircularProgress size={24} /></TableCell>
              </TableRow>
            ) : companies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center">No companies found</TableCell>
              </TableRow>
            ) : (
              companies.map((c) => (
                <TableRow
                  key={c._id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/companies/${c._id}`)}
                >
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.industry || '-'}</TableCell>
                  <TableCell>{c.location || '-'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add Company</DialogTitle>
        <form onSubmit={handleCreate}>
          <DialogContent>
            {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
            <Stack spacing={2}>
              <TextField label="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} fullWidth size="small" required />
              <TextField label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} fullWidth size="small" />
              <TextField label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} fullWidth size="small" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
