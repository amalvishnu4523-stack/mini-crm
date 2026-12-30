import React, { useEffect, useState } from 'react';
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material';
import { getTasks, createTask, updateTaskStatus } from '../api/taskService';
import { getLeads } from '../api/leadService';
import { getUsers } from '../api/userService';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['Pending', 'In Progress', 'Done'];

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', lead: '', assignedTo: '', dueDate: '', status: 'Pending' });
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await getTasks();
      setTasks(res.data);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    getLeads({ limit: 100 }).then((r) => setLeads(r.data.leads));
    getUsers().then((r) => setUsers(r.data));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.lead || !form.assignedTo) {
      setError('Title, lead and assigned user are required');
      return;
    }
    try {
      await createTask(form);
      setOpen(false);
      setForm({ title: '', lead: '', assignedTo: '', dueDate: '', status: 'Pending' });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleStatusUpdate = async (taskId, newStatus) => {
    setError('');
    try {
      await updateTaskStatus(taskId, newStatus);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  return (
    <Box>
      <Stack direction="row" mb={2} sx={{ alignItems: 'center' }}>
        <Typography variant="h5" fontWeight="bold" sx={{ flexGrow: 1 }}>Tasks</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>+ Add Task</Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center"><CircularProgress size={24} /></TableCell>
              </TableRow>
            ) : tasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">No tasks found</TableCell>
              </TableRow>
            ) : (
              tasks.map((task) => {
                const isAssigned = task.assignedTo?._id === user?.id;
                return (
                  <TableRow key={task._id}>
                    <TableCell>{task.title}</TableCell>
                    <TableCell>{task.lead?.name || '-'}</TableCell>
                    <TableCell>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>{task.status}</TableCell>
                    <TableCell>
                      {task.status !== 'Done' && (
                        <Button
                          size="small"
                          variant="outlined"
                          disabled={!isAssigned}
                          onClick={() => handleStatusUpdate(task._id, 'Done')}
                          title={!isAssigned ? 'Only the assigned user can mark this done' : ''}
                        >
                          Done
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add Task</DialogTitle>
        <form onSubmit={handleCreate}>
          <DialogContent>
            {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                fullWidth size="small" required
              />
              <FormControl fullWidth size="small">
                <InputLabel>Lead</InputLabel>
                <Select value={form.lead} onChange={(e) => setForm({ ...form, lead: e.target.value })} label="Lead">
                  <MenuItem value="">Select lead</MenuItem>
                  {leads.map((l) => <MenuItem key={l._id} value={l._id}>{l.name}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl fullWidth size="small">
                <InputLabel>Assign To</InputLabel>
                <Select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} label="Assign To">
                  <MenuItem value="">Select user</MenuItem>
                  {users.map((u) => <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>)}
                </Select>
              </FormControl>
              <TextField
                label="Due Date"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                fullWidth size="small"
                InputLabelProps={{ shrink: true }}
              />
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} label="Status">
                  {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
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
