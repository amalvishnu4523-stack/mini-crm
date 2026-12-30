import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Paper,
  Stack,
} from '@mui/material';
import { getLead, createLead, updateLead } from '../api/leadService';
import { getCompanies } from '../api/companyService';
import { getUsers } from '../api/userService';

const STATUSES = ['New', 'Contacted', 'Qualified', 'Lost'];

export default function LeadFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'New',
    assignedTo: '',
    company: '',
  });
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getUsers().then((r) => setUsers(r.data));
    getCompanies().then((r) => setCompanies(r.data));
    if (isEdit) {
      getLead(id).then((r) => {
        const l = r.data;
        setForm({
          name: l.name || '',
          email: l.email || '',
          phone: l.phone || '',
          status: l.status || 'New',
          assignedTo: l.assignedTo?._id || '',
          company: l.company?._id || '',
        });
      });
    }
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email) {
      setError('Name and email are required');
      return;
    }
    try {
      const payload = { ...form };
      if (!payload.assignedTo) delete payload.assignedTo;
      if (!payload.company) delete payload.company;

      if (isEdit) {
        await updateLead(id, payload);
      } else {
        await createLead(payload);
      }
      navigate('/leads');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save lead');
    }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={2}>
        {isEdit ? 'Edit Lead' : 'Add Lead'}
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper sx={{ p: 3, maxWidth: 500 }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField label="Name" name="name" value={form.name} onChange={handleChange} fullWidth size="small" required />
            <TextField label="Email" name="email" type="email" value={form.email} onChange={handleChange} fullWidth size="small" required />
            <TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} fullWidth size="small" />

            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select name="status" value={form.status} onChange={handleChange} label="Status">
                {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Assigned To</InputLabel>
              <Select name="assignedTo" value={form.assignedTo} onChange={handleChange} label="Assigned To">
                <MenuItem value="">None</MenuItem>
                {users.map((u) => <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>)}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Company</InputLabel>
              <Select name="company" value={form.company} onChange={handleChange} label="Company">
                <MenuItem value="">None</MenuItem>
                {companies.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
              </Select>
            </FormControl>

            <Stack direction="row" spacing={2}>
              <Button type="submit" variant="contained">Save</Button>
              <Button variant="outlined" onClick={() => navigate('/leads')}>Cancel</Button>
            </Stack>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}
