import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Chip, CircularProgress,
  Accordion, AccordionSummary, AccordionDetails, LinearProgress, Alert
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faBrain, faCalendarCheck, faLightbulb, faHeart } from '@fortawesome/free-solid-svg-icons';
import { NavBar } from './NavBar';
import axios from './axios';

const useStyles = makeStyles((theme) => ({
  root: {
    minHeight: '100vh',
    backgroundColor: '#f4f6f9',
  },
  container: {
    maxWidth: 900,
    margin: '0 auto',
    padding: theme.spacing(4),
  },
  card: {
    borderRadius: 16,
    marginBottom: theme.spacing(3),
  },
  priorityHigh: { borderLeft: '4px solid #f44336' },
  priorityMedium: { borderLeft: '4px solid #ff9800' },
  priorityLow: { borderLeft: '4px solid #4caf50' },
}));

export const Coaching = (props) => {
  const classes = useStyles();
  const [feedback, setFeedback] = useState(null);
  const [weeklyCheckIn, setWeeklyCheckIn] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [tier, setTier] = useState('free');

  useEffect(() => {
    axios.get('/payment/status')
      .then((res) => setTier(res.data.tier))
      .catch(() => {});
  }, []);

  const fetchFeedback = () => {
    setLoading(true);
    axios.get('/coaching/feedback')
      .then((res) => setFeedback(res.data.feedback))
      .catch((err) => alert(err.response?.data?.message || 'Error fetching feedback'))
      .finally(() => setLoading(false));
  };

  const fetchWeeklyCheckIn = () => {
    setCheckInLoading(true);
    axios.get('/coaching/weekly-checkin')
      .then((res) => setWeeklyCheckIn(res.data.checkIn))
      .catch((err) => alert(err.response?.data?.message || 'Error'))
      .finally(() => setCheckInLoading(false));
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return classes.priorityHigh;
      case 'medium': return classes.priorityMedium;
      default: return classes.priorityLow;
    }
  };

  if (tier === 'free') {
    return (
      <div className={classes.root}>
        <NavBar status={props.status} />
        <Box className={classes.container} sx={{ textAlign: 'center', pt: 8 }}>
          <FontAwesomeIcon icon={faBrain} style={{ fontSize: 80, color: '#1976d2', marginBottom: 24 }} />
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            AI Coaching
          </Typography>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            Get personalized AI coaching feedback, weekly check-ins, and adaptive plan adjustments
          </Typography>
          <Alert severity="info" sx={{ mt: 3, maxWidth: 500, mx: 'auto' }}>
            AI Coaching is a Premium feature. Upgrade to get personalized guidance from our AI coach.
          </Alert>
          <Button
            variant="contained"
            size="large"
            href="/pricing"
            sx={{ mt: 3, borderRadius: 3 }}
          >
            Upgrade to Premium
          </Button>
        </Box>
      </div>
    );
  }

  return (
    <div className={classes.root}>
      <NavBar status={props.status} />
      <Box className={classes.container}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          <FontAwesomeIcon icon={faBrain} style={{ marginRight: 12, color: '#1976d2' }} />
          AI Coaching
        </Typography>

        {/* Get Feedback Button */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
          <Button
            variant="contained"
            onClick={fetchFeedback}
            disabled={loading}
            sx={{ borderRadius: 3 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Get AI Feedback'}
          </Button>
          <Button
            variant="outlined"
            onClick={fetchWeeklyCheckIn}
            disabled={checkInLoading}
            sx={{ borderRadius: 3 }}
          >
            {checkInLoading ? <CircularProgress size={24} /> : 'Weekly Check-In'}
          </Button>
        </Box>

        {/* Coaching Feedback */}
        {feedback && (
          <>
            {/* Motivational Message */}
            <Card className={classes.card} elevation={3}>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <FontAwesomeIcon icon={faHeart} style={{ fontSize: 40, color: '#e91e63', marginBottom: 12 }} />
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  {feedback.motivationalMessage}
                </Typography>
              </CardContent>
            </Card>

            {/* Overall Progress */}
            <Card className={classes.card} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>Overall Progress</Typography>
                <Typography variant="body1">{feedback.overallProgress}</Typography>
              </CardContent>
            </Card>

            {/* Mood Trend */}
            {feedback.moodTrend && (
              <Card className={classes.card} elevation={2}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>Mood Trend</Typography>
                  <Typography variant="body1">{feedback.moodTrend}</Typography>
                </CardContent>
              </Card>
            )}

            {/* Strengths */}
            <Card className={classes.card} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>Your Strengths</Typography>
                {(feedback.strengths || []).map((s, i) => (
                  <Chip key={i} label={s} color="success" variant="outlined" sx={{ m: 0.5 }} />
                ))}
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Typography variant="h5" fontWeight="bold" sx={{ mt: 3, mb: 2 }}>
              <FontAwesomeIcon icon={faLightbulb} style={{ marginRight: 8, color: '#ff9800' }} />
              Recommendations
            </Typography>
            {(feedback.recommendations || []).map((rec, i) => (
              <Card key={i} className={`${classes.card} ${getPriorityClass(rec.priority)}`} elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" fontWeight="bold">{rec.title}</Typography>
                    <Chip label={rec.priority} size="small" color={
                      rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'warning' : 'success'
                    } />
                  </Box>
                  <Typography variant="body1" sx={{ mt: 1 }}>{rec.description}</Typography>
                </CardContent>
              </Card>
            ))}
          </>
        )}

        {/* Weekly Check-In */}
        {weeklyCheckIn && (
          <>
            <Typography variant="h5" fontWeight="bold" sx={{ mt: 4, mb: 2 }}>
              <FontAwesomeIcon icon={faCalendarCheck} style={{ marginRight: 8, color: '#4caf50' }} />
              Weekly Check-In
            </Typography>

            <Card className={classes.card} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>Summary</Typography>
                <Typography variant="body1">{weeklyCheckIn.weekSummary}</Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="textSecondary">Completion Rate</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={weeklyCheckIn.completionRate || 0}
                    sx={{ height: 10, borderRadius: 5, mt: 0.5 }}
                  />
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {weeklyCheckIn.completionRate}%
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Wins */}
            <Card className={classes.card} elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>Wins This Week</Typography>
                {(weeklyCheckIn.wins || []).map((win, i) => (
                  <Typography key={i} variant="body1" sx={{ py: 0.5 }}>+ {win}</Typography>
                ))}
              </CardContent>
            </Card>

            {/* Next Week's Tasks */}
            <Accordion className={classes.card}>
              <AccordionSummary expandIcon={<FontAwesomeIcon icon={faChevronDown} />}>
                <Typography fontWeight="bold">Adjusted Tasks for Next Week</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {(weeklyCheckIn.adjustedTasks || []).map((task, i) => (
                  <Box key={i} sx={{ mb: 2 }}>
                    <Typography variant="body1" fontWeight="bold">{task.task}</Typography>
                    <Typography variant="body2" color="textSecondary">{task.reason}</Typography>
                  </Box>
                ))}
              </AccordionDetails>
            </Accordion>

            {/* Encouragement */}
            <Card className={classes.card} elevation={3} sx={{ backgroundColor: '#e8f5e9' }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h6">{weeklyCheckIn.encouragement}</Typography>
              </CardContent>
            </Card>
          </>
        )}
      </Box>
    </div>
  );
};
