import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, LinearProgress, Chip,
  Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faUsers, faChartLine, faSmile, faFire } from '@fortawesome/free-solid-svg-icons';
import { NavBar } from './NavBar';
import axios from './axios';

const useStyles = makeStyles((theme) => ({
  root: {
    minHeight: '100vh',
    backgroundColor: '#f4f6f9',
  },
  container: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: theme.spacing(4),
  },
  statCard: {
    borderRadius: 16,
    textAlign: 'center',
    padding: theme.spacing(2),
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: theme.palette.primary.main,
  },
  trendCard: {
    borderRadius: 16,
    marginBottom: theme.spacing(2),
  },
}));

const moodColors = {
  great: '#32CD32',
  good: '#98FF98',
  soso: '#FDFD96',
  bad: '#FFC067',
  verybad: '#FF6961',
};

export const CorporateDashboard = (props) => {
  const classes = useStyles();
  const [org, setOrg] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [addEmployeeDialog, setAddEmployeeDialog] = useState(false);
  const [employeeEmail, setEmployeeEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/corporate/organization')
      .then((res) => {
        setOrg(res.data.organization);
        if (res.data.organization) {
          return axios.get('/corporate/dashboard', {
            params: { orgId: res.data.organization.orgId }
          });
        }
        return null;
      })
      .then((res) => {
        if (res) setDashboard(res.data.dashboard);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAddEmployee = () => {
    axios.post('/corporate/add-employee', { orgId: org.orgId, employeeEmail })
      .then(() => {
        alert(`${employeeEmail} added and upgraded to premium!`);
        setAddEmployeeDialog(false);
        setEmployeeEmail('');
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  if (loading) {
    return (
      <div className={classes.root}>
        <NavBar status={props.status} />
        <Box className={classes.container} sx={{ textAlign: 'center', pt: 8 }}>
          <Typography>Loading...</Typography>
        </Box>
      </div>
    );
  }

  if (!org) {
    return (
      <div className={classes.root}>
        <NavBar status={props.status} />
        <Box className={classes.container} sx={{ textAlign: 'center', pt: 8 }}>
          <FontAwesomeIcon icon={faBuilding} style={{ fontSize: 80, color: '#3f51b5', marginBottom: 24 }} />
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Corporate Wellness Dashboard
          </Typography>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            You're not part of an organization yet.
          </Typography>
          <Button variant="contained" href="/pricing" sx={{ mt: 2, borderRadius: 3 }}>
            Register Organization
          </Button>
        </Box>
      </div>
    );
  }

  return (
    <div className={classes.root}>
      <NavBar status={props.status} />
      <Box className={classes.container}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold">
              <FontAwesomeIcon icon={faBuilding} style={{ marginRight: 12, color: '#3f51b5' }} />
              {org.orgName}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Chip label={`Role: ${org.role}`} color="primary" size="small" />
              <Chip label={`${org.memberCount} members`} size="small" />
              <Chip label={org.plan} size="small" color="secondary" />
            </Box>
          </Box>
          {org.role === 'admin' && (
            <Button
              variant="contained"
              onClick={() => setAddEmployeeDialog(true)}
              sx={{ borderRadius: 3 }}
            >
              Add Employee
            </Button>
          )}
        </Box>

        {dashboard && (
          <>
            {/* Key Metrics */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card className={classes.statCard} elevation={2}>
                  <CardContent>
                    <FontAwesomeIcon icon={faUsers} style={{ fontSize: 30, color: '#1976d2', marginBottom: 8 }} />
                    <Typography className={classes.statNumber}>{dashboard.totalMembers}</Typography>
                    <Typography variant="body2" color="textSecondary">Total Members</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card className={classes.statCard} elevation={2}>
                  <CardContent>
                    <FontAwesomeIcon icon={faFire} style={{ fontSize: 30, color: '#ff9800', marginBottom: 8 }} />
                    <Typography className={classes.statNumber}>{dashboard.activeMembers}</Typography>
                    <Typography variant="body2" color="textSecondary">Active This Week</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card className={classes.statCard} elevation={2}>
                  <CardContent>
                    <FontAwesomeIcon icon={faChartLine} style={{ fontSize: 30, color: '#4caf50', marginBottom: 8 }} />
                    <Typography className={classes.statNumber}>
                      {dashboard.aggregateStats.averageCompletionRate}%
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Avg Completion</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card className={classes.statCard} elevation={2}>
                  <CardContent>
                    <FontAwesomeIcon icon={faSmile} style={{ fontSize: 30, color: '#32CD32', marginBottom: 8 }} />
                    <Typography className={classes.statNumber}>
                      {dashboard.aggregateStats.averageStreak}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">Avg Streak (days)</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Mood Distribution */}
            <Card className={classes.trendCard} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Mood Distribution (Anonymized)
                </Typography>
                {Object.entries(dashboard.aggregateStats.moodDistribution).map(([mood, percentage]) => (
                  <Box key={mood} sx={{ mb: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{mood}</Typography>
                      <Typography variant="body2">{percentage}%</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={percentage}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        '& .MuiLinearProgress-bar': { backgroundColor: moodColors[mood] || '#ccc' },
                      }}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>

            {/* Weekly Trend */}
            <Card className={classes.trendCard} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Weekly Trend
                </Typography>
                {dashboard.weeklyTrend.map((week) => (
                  <Box key={week.week} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body1" fontWeight="bold">{week.week}</Typography>
                      <Chip label={`${week.completionRate}% completion`} size="small" color="success" />
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={week.completionRate}
                      color="success"
                      sx={{ height: 6, borderRadius: 3, mt: 0.5 }}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>

            {/* Top Challenges */}
            <Card className={classes.trendCard} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Top Habits Being Tracked
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {dashboard.aggregateStats.topChallenges.map((challenge, i) => (
                    <Chip key={i} label={challenge} variant="outlined" color="primary" />
                  ))}
                </Box>
              </CardContent>
            </Card>

            <Alert severity="info" sx={{ mt: 2 }}>
              All data shown is anonymized and aggregated. Individual employee data is never exposed.
            </Alert>
          </>
        )}
      </Box>

      {/* Add Employee Dialog */}
      <Dialog open={addEmployeeDialog} onClose={() => setAddEmployeeDialog(false)}>
        <DialogTitle>Add Employee</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            The employee will be automatically upgraded to premium.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Employee Email"
            type="email"
            fullWidth
            variant="outlined"
            value={employeeEmail}
            onChange={(e) => setEmployeeEmail(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddEmployeeDialog(false)}>Cancel</Button>
          <Button onClick={handleAddEmployee} variant="contained">Add</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
