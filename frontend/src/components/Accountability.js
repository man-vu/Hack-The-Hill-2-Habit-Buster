import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField, Chip, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions, Tab, Alert
} from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { makeStyles } from '@mui/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faHandshake, faTrophy, faEnvelope, faFire } from '@fortawesome/free-solid-svg-icons';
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
    marginBottom: theme.spacing(2),
    transition: 'transform 0.2s',
    '&:hover': {
      transform: 'translateY(-2px)',
    },
  },
}));

export const Accountability = (props) => {
  const classes = useStyles();
  const [tab, setTab] = useState('1');
  const [partners, setPartners] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [messages, setMessages] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [registered, setRegistered] = useState(false);
  const [tier, setTier] = useState('free');

  // Challenge creation
  const [challengeDialog, setChallengeDialog] = useState(false);
  const [newChallenge, setNewChallenge] = useState({ title: '', description: '', durationDays: 30 });

  // Encouragement
  const [encourageDialog, setEncourageDialog] = useState(false);
  const [encourageTarget, setEncourageTarget] = useState('');
  const [encourageMsg, setEncourageMsg] = useState('');

  useEffect(() => {
    axios.get('/payment/status')
      .then((res) => setTier(res.data.tier))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tier === 'premium') {
      loadData();
    }
  }, [tier]);

  const loadData = () => {
    axios.get('/partners/find').then((res) => setPartners(res.data.partners || [])).catch(() => {});
    axios.get('/challenges').then((res) => setChallenges(res.data.challenges || [])).catch(() => {});
    axios.get('/partners/messages').then((res) => setMessages(res.data.messages || [])).catch(() => {});
  };

  const handleRegister = () => {
    axios.post('/partners/register', { displayName })
      .then(() => {
        setRegistered(true);
        loadData();
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  const handleCreateChallenge = () => {
    axios.post('/challenges/create', newChallenge)
      .then((res) => {
        alert(`Challenge created! ID: ${res.data.challengeId}`);
        setChallengeDialog(false);
        loadData();
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  const handleJoinChallenge = (challengeId) => {
    axios.post('/challenges/join', { challengeId })
      .then(() => {
        alert('Joined challenge!');
        loadData();
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  const handleSendEncouragement = () => {
    axios.post('/partners/encourage', { partnerEmail: encourageTarget, message: encourageMsg })
      .then(() => {
        alert('Encouragement sent!');
        setEncourageDialog(false);
        setEncourageMsg('');
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  if (tier === 'free') {
    return (
      <div className={classes.root}>
        <NavBar status={props.status} />
        <Box className={classes.container} sx={{ textAlign: 'center', pt: 8 }}>
          <FontAwesomeIcon icon={faUsers} style={{ fontSize: 80, color: '#1976d2', marginBottom: 24 }} />
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Accountability Partners
          </Typography>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            Find partners, join group challenges, and stay motivated together
          </Typography>
          <Alert severity="info" sx={{ mt: 3, maxWidth: 500, mx: 'auto' }}>
            Accountability Partners is a Premium feature. Upgrade to connect with others on the same journey.
          </Alert>
          <Button variant="contained" size="large" href="/pricing" sx={{ mt: 3, borderRadius: 3 }}>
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
          <FontAwesomeIcon icon={faUsers} style={{ marginRight: 12, color: '#1976d2' }} />
          Accountability
        </Typography>

        {/* Register for partnership */}
        {!registered && (
          <Card className={classes.card} elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Join the Community</Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <TextField
                  label="Display Name"
                  variant="outlined"
                  size="small"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <Button variant="contained" onClick={handleRegister} sx={{ borderRadius: 3 }}>
                  Find Partners
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        <TabContext value={tab}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <TabList onChange={(e, v) => setTab(v)}>
              <Tab icon={<FontAwesomeIcon icon={faHandshake} />} label="Partners" value="1" />
              <Tab icon={<FontAwesomeIcon icon={faTrophy} />} label="Challenges" value="2" />
              <Tab icon={<FontAwesomeIcon icon={faEnvelope} />} label={`Messages (${messages.length})`} value="3" />
            </TabList>
          </Box>

          {/* Partners Tab */}
          <TabPanel value="1">
            {partners.length === 0 ? (
              <Typography color="textSecondary" sx={{ py: 4, textAlign: 'center' }}>
                No partners found yet. Register above to start matching!
              </Typography>
            ) : (
              partners.map((partner, i) => (
                <Card key={i} className={classes.card} elevation={2}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h6">{partner.username}</Typography>
                      <Typography variant="body2" color="textSecondary">Goal: {partner.goal}</Typography>
                      <Chip
                        icon={<FontAwesomeIcon icon={faFire} />}
                        label={`${partner.streak} day streak`}
                        size="small"
                        color="warning"
                        sx={{ mt: 1 }}
                      />
                    </Box>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setEncourageTarget(partner.username);
                        setEncourageDialog(true);
                      }}
                      sx={{ borderRadius: 3 }}
                    >
                      Encourage
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabPanel>

          {/* Challenges Tab */}
          <TabPanel value="2">
            <Button
              variant="contained"
              onClick={() => setChallengeDialog(true)}
              sx={{ mb: 3, borderRadius: 3 }}
            >
              Create Challenge
            </Button>

            {challenges.length === 0 ? (
              <Typography color="textSecondary" sx={{ py: 4, textAlign: 'center' }}>
                No active challenges. Create one to get started!
              </Typography>
            ) : (
              challenges.map((challenge, i) => (
                <Card key={i} className={classes.card} elevation={2}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="h6">
                          <FontAwesomeIcon icon={faTrophy} style={{ marginRight: 8, color: '#ff9800' }} />
                          {challenge.title}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">{challenge.description}</Typography>
                        <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                          <Chip label={`${challenge.durationDays} days`} size="small" />
                          <Chip label={`${challenge.participantCount} participants`} size="small" color="primary" />
                        </Box>
                      </Box>
                      <Button
                        variant="contained"
                        color="success"
                        onClick={() => handleJoinChallenge(challenge.challengeId)}
                        sx={{ borderRadius: 3 }}
                      >
                        Join
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              ))
            )}
          </TabPanel>

          {/* Messages Tab */}
          <TabPanel value="3">
            {messages.length === 0 ? (
              <Typography color="textSecondary" sx={{ py: 4, textAlign: 'center' }}>
                No messages yet. Send encouragement to get some back!
              </Typography>
            ) : (
              messages.map((msg, i) => (
                <Card key={i} className={classes.card} elevation={1}>
                  <CardContent>
                    <Typography variant="body2" color="textSecondary">{msg.from}</Typography>
                    <Typography variant="body1">{msg.message}</Typography>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(msg.timestamp).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              ))
            )}
          </TabPanel>
        </TabContext>
      </Box>

      {/* Create Challenge Dialog */}
      <Dialog open={challengeDialog} onClose={() => setChallengeDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create a Group Challenge</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Challenge Title"
            fullWidth
            variant="outlined"
            value={newChallenge.title}
            onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={newChallenge.description}
            onChange={(e) => setNewChallenge({ ...newChallenge, description: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Duration (days)"
            type="number"
            fullWidth
            variant="outlined"
            value={newChallenge.durationDays}
            onChange={(e) => setNewChallenge({ ...newChallenge, durationDays: parseInt(e.target.value) || 30 })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChallengeDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateChallenge} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Send Encouragement Dialog */}
      <Dialog open={encourageDialog} onClose={() => setEncourageDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Encouragement</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            To: {encourageTarget}
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Your message"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={encourageMsg}
            onChange={(e) => setEncourageMsg(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEncourageDialog(false)}>Cancel</Button>
          <Button onClick={handleSendEncouragement} variant="contained">Send</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
