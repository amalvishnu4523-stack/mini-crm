import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, CircularProgress } from '@mui/material';
import { getDashboardStats } from '../api/dashboardService';

function StatCard({ title, value }) {
  return (
    <Paper sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="body2" color="text.secondary" mb={1}>
        {title}
      </Typography>
      <Typography variant="h4" fontWeight="bold">
        {value}
      </Typography>
    </Paper>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then((res) => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        Dashboard
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard title="Total Leads" value={data.totalLeads} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard title="Qualified Leads" value={data.qualifiedLeads} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard title="Tasks Due Today" value={data.tasksDueToday} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard title="Completed Tasks" value={data.completedTasks} />
        </Grid>
      </Grid>
    </Box>
  );
}
