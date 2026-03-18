import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Chip, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCrown, faStar, faCheck, faBuilding } from '@fortawesome/free-solid-svg-icons';
import { NavBar } from './NavBar';
import axios from './axios';

const useStyles = makeStyles((theme) => ({
  root: {
    minHeight: '100vh',
    backgroundColor: '#f4f6f9',
    paddingTop: theme.spacing(4),
  },
  header: {
    textAlign: 'center',
    marginBottom: theme.spacing(4),
  },
  cardContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: theme.spacing(3),
    flexWrap: 'wrap',
    padding: theme.spacing(2),
  },
  card: {
    width: 320,
    borderRadius: 16,
    transition: 'transform 0.3s, box-shadow 0.3s',
    '&:hover': {
      transform: 'translateY(-8px)',
      boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
    },
  },
  popularCard: {
    border: '2px solid #1976d2',
    position: 'relative',
  },
  featureList: {
    listStyle: 'none',
    padding: 0,
    margin: theme.spacing(2, 0),
    '& li': {
      padding: theme.spacing(0.5, 0),
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
  },
  price: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: theme.palette.primary.main,
  },
  perMonth: {
    fontSize: '1rem',
    color: theme.palette.text.secondary,
  },
}));

export const Pricing = (props) => {
  const classes = useStyles();
  const { username } = props.status;
  const [currentTier, setCurrentTier] = useState('free');
  const [planCredits, setPlanCredits] = useState(0);
  const [corpDialogOpen, setCorpDialogOpen] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');

  useEffect(() => {
    axios.get('/payment/status')
      .then((res) => {
        setCurrentTier(res.data.tier);
        setPlanCredits(res.data.planCredits);
      })
      .catch(() => {});
  }, []);

  const handleSubscribe = (plan) => {
    axios.post('/payment/subscribe', { plan })
      .then((res) => {
        // In production, redirect to Stripe checkout
        // window.location.href = res.data.url;
        alert(`Demo: Checkout session created for ${plan} plan. Session: ${res.data.sessionId}`);
        // Simulate upgrade
        axios.post('/payment/upgrade', { plan, paymentId: res.data.sessionId })
          .then(() => setCurrentTier('premium'));
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  const handleBuyPlan = () => {
    axios.post('/payment/purchase-plan')
      .then((res) => {
        alert(`Demo: Plan credit purchased! Payment: ${res.data.paymentId}`);
        setPlanCredits((prev) => prev + 1);
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  const handleCorporateRegister = () => {
    axios.post('/corporate/register', { orgName, employeeCount: parseInt(employeeCount) || 0 })
      .then((res) => {
        alert(`Organization "${orgName}" created! ID: ${res.data.orgId}`);
        setCorpDialogOpen(false);
      })
      .catch((err) => alert(err.response?.data?.message || 'Error'));
  };

  const plans = [
    {
      title: 'Free',
      price: '$0',
      period: '/forever',
      icon: faStar,
      color: '#757575',
      features: [
        '1 habit tracking',
        '1 AI plan generation',
        'Basic mood tracking',
        'Daily reflections',
        'Calendar view',
      ],
      buttonText: currentTier === 'free' ? 'Current Plan' : 'Downgrade',
      disabled: currentTier === 'free',
    },
    {
      title: 'Premium',
      price: '$9.99',
      period: '/month',
      icon: faCrown,
      color: '#1976d2',
      popular: true,
      features: [
        'Unlimited habits',
        'Unlimited AI plans',
        'AI coaching & weekly check-ins',
        'Accountability partners',
        'Group challenges',
        'Advanced mood analytics',
        'Adaptive plan adjustments',
        'Priority support',
      ],
      buttonText: currentTier === 'premium' ? 'Current Plan' : 'Upgrade Now',
      disabled: currentTier === 'premium',
      onClick: () => handleSubscribe('monthly'),
    },
    {
      title: 'Premium Yearly',
      price: '$79.99',
      period: '/year',
      icon: faCrown,
      color: '#9c27b0',
      features: [
        'Everything in Premium',
        'Save 33% vs monthly',
        'Annual progress reports',
        'Early access to features',
      ],
      buttonText: 'Save 33%',
      onClick: () => handleSubscribe('yearly'),
    },
  ];

  return (
    <div className={classes.root}>
      <NavBar status={props.status} />
      <Box className={classes.header} sx={{ pt: 4 }}>
        <Typography variant="h3" fontWeight="bold" gutterBottom>
          Choose Your Plan
        </Typography>
        <Typography variant="h6" color="textSecondary">
          Start free, upgrade when you're ready to get serious about breaking habits
        </Typography>
        {currentTier !== 'free' && (
          <Chip label={`Current: ${currentTier.toUpperCase()}`} color="primary" sx={{ mt: 1 }} />
        )}
        {planCredits > 0 && (
          <Chip label={`Plan Credits: ${planCredits}`} color="success" sx={{ mt: 1, ml: 1 }} />
        )}
      </Box>

      <Box className={classes.cardContainer}>
        {plans.map((plan) => (
          <Card
            key={plan.title}
            className={`${classes.card} ${plan.popular ? classes.popularCard : ''}`}
            elevation={plan.popular ? 8 : 3}
          >
            {plan.popular && (
              <Chip
                label="MOST POPULAR"
                color="primary"
                size="small"
                sx={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)' }}
              />
            )}
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <FontAwesomeIcon icon={plan.icon} style={{ fontSize: 40, color: plan.color, marginBottom: 16 }} />
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {plan.title}
              </Typography>
              <Typography className={classes.price}>
                {plan.price}
                <span className={classes.perMonth}>{plan.period}</span>
              </Typography>
              <ul className={classes.featureList}>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <FontAwesomeIcon icon={faCheck} style={{ color: '#4caf50' }} />
                    <Typography variant="body2">{feature}</Typography>
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.popular ? 'contained' : 'outlined'}
                color="primary"
                fullWidth
                size="large"
                disabled={plan.disabled}
                onClick={plan.onClick}
                sx={{ borderRadius: 3, py: 1.5 }}
              >
                {plan.buttonText}
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Pay-per-plan option */}
      <Box sx={{ textAlign: 'center', mt: 6, mb: 4 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Just need one plan?
        </Typography>
        <Typography variant="body1" color="textSecondary" gutterBottom>
          Buy a single AI-generated plan for $2.99 — no subscription needed
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          size="large"
          onClick={handleBuyPlan}
          sx={{ borderRadius: 3, mt: 2 }}
        >
          Buy 1 Plan Credit — $2.99
        </Button>
      </Box>

      {/* Corporate / B2B section */}
      <Box sx={{ textAlign: 'center', mt: 4, mb: 6, p: 4, backgroundColor: '#e8eaf6', borderRadius: 3, mx: 4 }}>
        <FontAwesomeIcon icon={faBuilding} style={{ fontSize: 40, color: '#3f51b5', marginBottom: 16 }} />
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Corporate Wellness
        </Typography>
        <Typography variant="body1" color="textSecondary" gutterBottom>
          Help your team build better habits. Get anonymized wellness dashboards,
          bulk premium accounts, and dedicated support.
        </Typography>
        <Typography variant="h6" color="primary" gutterBottom>
          Starting at $5/employee/month
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={() => setCorpDialogOpen(true)}
          sx={{ borderRadius: 3, mt: 1 }}
        >
          Register Organization
        </Button>
      </Box>

      {/* Corporate Registration Dialog */}
      <Dialog open={corpDialogOpen} onClose={() => setCorpDialogOpen(false)}>
        <DialogTitle>Register Your Organization</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Organization Name"
            fullWidth
            variant="outlined"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />
          <TextField
            margin="dense"
            label="Number of Employees"
            type="number"
            fullWidth
            variant="outlined"
            value={employeeCount}
            onChange={(e) => setEmployeeCount(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCorpDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCorporateRegister} variant="contained">Register</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
