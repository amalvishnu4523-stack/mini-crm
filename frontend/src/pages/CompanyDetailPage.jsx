import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import { getCompany } from '../api/companyService';

export default function CompanyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCompany(id)
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => { setError('Failed to load company'); setLoading(false); });
  }, [id]);

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  const { company, leads } = data;

  return (
    <Box>
      <Button size="small" onClick={() => navigate('/companies')} sx={{ mb: 2 }}>
        ← Back
      </Button>
      <Typography variant="h5" fontWeight="bold" mb={1}>{company.name}</Typography>
      <Paper sx={{ p: 2, mb: 3, maxWidth: 400 }}>
        <Typography variant="body2"><b>Industry:</b> {company.industry || '-'}</Typography>
        <Typography variant="body2"><b>Location:</b> {company.location || '-'}</Typography>
      </Paper>

      <Typography variant="h6" mb={1}>Associated Leads</Typography>
      <Divider sx={{ mb: 2 }} />
      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">No leads</TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow key={lead._id}>
                  <TableCell>{lead.name}</TableCell>
                  <TableCell>{lead.email}</TableCell>
                  <TableCell>{lead.status}</TableCell>
                  <TableCell>{lead.assignedTo?.name || '-'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}
