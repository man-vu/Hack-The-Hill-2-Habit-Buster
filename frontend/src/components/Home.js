import { Calendar, Text, HStack, VStack, Divider, Input, Button } from 'rsuite';
import { Radio, RadioGroup } from 'rsuite';
import { useState, useEffect } from 'react';
import 'rsuite/dist/rsuite.min.css';
import { Box, ButtonGroup, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, TextField, Typography, Chip, Alert } from '@mui/material';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import { Timeline } from 'rsuite';
import CheckIcon from '@rsuite/icons/legacy/Check';
import TabPanel from '@mui/lab/TabPanel';
import WarningRoundIcon from '@rsuite/icons/WarningRound';
import { NavBar } from './NavBar';
import axios from './axios';

function getBackgroundClass(roll) {
    switch (roll) {
        case 'great':
            return 'bg-great';
        case 'good':
            return 'bg-good';
        case 'soso':
            return 'bg-soso';
        case 'bad':
            return 'bg-bad';
        case 'verybad':
            return 'bg-verybad';
        default:
            return 'bg-default';
    }
}

export default function Home (props)  {

    const [date, setDate] = useState(new Date());
    const [trackingEntries, setTrackingEntries] = useState([]);
    const [reflections, setReflections] = useState([]);
    const [tier, setTier] = useState('free');

    // Load tracking data on mount
    useEffect(() => {
        axios.get('/tracking/entries')
            .then((res) => setTrackingEntries(res.data.entries || []))
            .catch(() => {});

        axios.get('/tracking/reflections')
            .then((res) => setReflections(res.data.reflections || []))
            .catch(() => {});

        axios.get('/payment/status')
            .then((res) => setTier(res.data.tier))
            .catch(() => {});
    }, []);

    // Calculate progress from tracking entries
    const completedDays = trackingEntries.filter(e => e.challengeCompleted).length;
    const totalDays = Math.max(trackingEntries.length, 1);
    const progressPercent = Math.round((completedDays / totalDays) * 100);

    // Get mood for a specific date for calendar coloring
    const getMoodForDate = (cellDate) => {
        const dateStr = cellDate.toISOString().split('T')[0];
        const entry = trackingEntries.find(e => e.date === dateStr);
        return entry ? entry.mood : null;
    };

    const renderCell = (cellDate) => {
        const dateStr = cellDate.toISOString().split('T')[0];
        const entry = trackingEntries.find(e => e.date === dateStr);
        if (entry && entry.challengeCompleted) {
            return (
                <div style={{ position: 'relative'}}>
                    <Text as="span" muted size="sm">+</Text>
                </div>
            );
        }
        return null;
    };

    const today = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dateString = `${dayNames[today.getDay()]}, ${monthNames[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;

    return (
        <>
        <NavBar status={props.status} />
        <HStack
            divider={<Divider vertical style={{ height: 500 }} />}
            spacing={20}
            wrap
            style={{
                width: '100%',
                height: '100vh',
                padding: 1,
                paddingTop: 40,
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <style>{`
                .bg-great {background-color: #32CD32;}
                .bg-good {background-color: #98FF98;}
                .bg-soso {background-color: #FDFD96;}
                .bg-bad {background-color: #FFC067;}
                .bg-verybad {background-color: #FF6961;}
                .bg-default {background-color: white;}`
            }</style>

            <VStack>
                <Typography variant="h3" gutterBottom>Hey there!</Typography>
                <Typography variant='h6'>{dateString}</Typography>
                {tier === 'premium' && (
                    <Chip label="PREMIUM" color="primary" size="small" sx={{ mb: 1 }} />
                )}
                <Box
                    sx={{ width: '100%' }}>
                    <LinearProgress
                        variant="determinate"
                        value={progressPercent}
                        color='success'
                        sx={{ height: 10, borderRadius: 5, bgcolor: 'green.300' }}
                    />
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            mt: 1
                        }}
                    >
                        <Typography variant='body1'>{progressPercent}% achieved</Typography>
                    </Box>
                </Box>
                <Calendar
                    bordered
                    renderCell={renderCell}
                    cellClassName={(cellDate) => getBackgroundClass(getMoodForDate(cellDate))}
                    style={{ width: 600 }}
                />
            </VStack>
            <VStack
                style={{
                    width: 600,
                    height: 700,
                    padding: 10,
                }}
            >
                <Reflexion
                    date={date}
                    reflections={reflections}
                    setReflections={setReflections}
                    trackingEntries={trackingEntries}
                    setTrackingEntries={setTrackingEntries}
                    tier={tier}
                />
            </VStack>
        </HStack>
        </>
    );

};

function Reflexion({ date, reflections, setReflections, trackingEntries, setTrackingEntries, tier }) {

    const [completed, setCompleted] = useState(false);
    const [value, setValue] = useState('1');
    const [open, setOpen] = useState(false);
    const [reflectionText, setReflectionText] = useState('');
    const [selectedMood, setSelectedMood] = useState('');
    const [emotionMood, setEmotionMood] = useState('');
    const [emotionJournal, setEmotionJournal] = useState('');

    const handleClickOpen = () => {
      setOpen(true);
    };

    const handleClose = () => {
      setOpen(false);
    };

    const submitReflection = () => {
      const today = new Date().toISOString().split('T')[0];

      // Save reflection
      axios.post('/tracking/reflection', {
          date: today,
          reflection: reflectionText,
          mood: selectedMood || 'neutral'
      }).then(() => {
          setReflections(prev => [...prev, {
              date: today,
              reflection: reflectionText,
              mood: selectedMood || 'neutral'
          }]);
      }).catch(() => {});

      // Save daily tracking entry
      axios.post('/tracking/daily', {
          date: today,
          mood: selectedMood || 'neutral',
          journal: reflectionText,
          challengeCompleted: true
      }).then(() => {
          setTrackingEntries(prev => [...prev, {
              date: today,
              mood: selectedMood || 'neutral',
              journal: reflectionText,
              challengeCompleted: true
          }]);
      }).catch(() => {});

      handleClose();
    };

    const saveEmotion = () => {
        const today = new Date().toISOString().split('T')[0];

        axios.post('/tracking/daily', {
            date: today,
            mood: emotionMood || 'neutral',
            journal: emotionJournal,
            challengeCompleted: completed
        }).then(() => {
            setTrackingEntries(prev => {
                const existing = prev.findIndex(e => e.date === today);
                if (existing >= 0) {
                    const updated = [...prev];
                    updated[existing] = { date: today, mood: emotionMood, journal: emotionJournal, challengeCompleted: completed };
                    return updated;
                }
                return [...prev, { date: today, mood: emotionMood, journal: emotionJournal, challengeCompleted: completed }];
            });
            alert('Mood saved!');
        }).catch(() => {});
    };

    const handleChange = (event, newValue) => {
      setValue(newValue);
    };

  return (
    <VStack
        spacing={10}
        style={{
            padding: 10,
            borderRadius: 10,
            border: '1px solid #e0e0e0',
        }}
    >

    <Box sx={{ width: '100%', typography: 'body1' }}>
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList onChange={handleChange}>
            <Tab label="Mission" value="1" />
            <Tab label="Journal" value="2" />
            <Tab label="Emotions" value="3" />
          </TabList>
        </Box>
        <TabPanel value="1">
            {!completed ?
                <VStack
                    spacing={10}
                    style={{ width: 400 }}
                >
                    <Text size="xxl">For Today...</Text>
                    <Text size="xl">Run 10K at a 6:00 min/km pace</Text>
                    <Text wrap>To run a 10K at a 6:00 min/km pace, start with a proper warm-up, including light jogging and dynamic
                         stretches. During the run, keep a steady pace, using a running app or watch to monitor your splits. Focus
                          on consistent breathing and form, avoiding early fatigue by not starting too fast. </Text>

                    <Text size="xxl">Things to keep in mind...</Text>
                    <Text wrap>Hydrate before the run, and use mental cues to stay focused, especially in the last kilometers. Finish
                        with a cool-down and some light stretching.</Text>
                    <Button
                        style={{
                            color: "white",
                            backgroundColor: "green",
                            width: '100%',
                            size: 'xxl'
                        }}
                        onClick={() => {
                            setCompleted(true)
                            handleClickOpen()
                        }}
                    >
                        Mark as Completed
                    </Button>
                </VStack>
                :
            <>
                <Button
                    style={{color: "white", backgroundColor: "green"}}
                    onClick={() => setCompleted(false)}
                >
                    You have completed today's challenge!
                </Button>
                {tier === 'premium' && (
                    <Box sx={{ mt: 2 }}>
                        <Alert severity="info">
                            Get AI coaching feedback on your progress — <a href="/coaching">Go to Coaching</a>
                        </Alert>
                    </Box>
                )}
            </>
            }
        </TabPanel>
        <TabPanel value="2">
            <VStack
                spacing={10}
                style={{ width: 400 }}
            >
            <Timeline className="custom-timeline">
                {reflections.length > 0 ? (
                    reflections.map((r, i) => (
                        <Timeline.Item
                            key={i}
                            dot={<CheckIcon style={{ background: '#15b215', color: '#fff' }} />}
                        >
                            <p>{new Date(r.date).toLocaleDateString()}</p>
                            <p>{r.mood === 'great' ? 'Great!' : r.mood === 'good' ? 'Good' : r.mood === 'bad' ? 'Tough day' : r.mood}</p>
                            <p>{r.reflection}</p>
                        </Timeline.Item>
                    ))
                ) : (
                    <>
                        <Timeline.Item dot={<CheckIcon style={{ background: '#15b215', color: '#fff' }} />}>
                            <p>Today</p>
                            <p>Start of the Challenge</p>
                            <p>Great job on starting! It is never easy to start something new</p>
                        </Timeline.Item>
                    </>
                )}
            </Timeline>
            </VStack>
        </TabPanel>

        <TabPanel value="3">
            <VStack
                spacing={10}
                style={{ width: 400 }}
            >
                <Text size="xxl">How are you feeling today?</Text>
                <RadioGroup
                    name="radioList"
                    inline
                    value={emotionMood}
                    onChange={(val) => setEmotionMood(val)}
                >
                    <Radio value="great">Great</Radio>
                    <Radio value="good">Good</Radio>
                    <Radio value="soso">So-so</Radio>
                    <Radio value="bad">Bad</Radio>
                    <Radio value="verybad">Very Bad</Radio>
                </RadioGroup>
                <Input
                    as="textarea"
                    rows={5}
                    placeholder="Why do you feel this way?"
                    style={{ width: 400, height: 300 }}
                    value={emotionJournal}
                    onChange={(val) => setEmotionJournal(val)}
                />
                <Button
                    style={{ color: 'white', backgroundColor: '#1976d2', width: '100%' }}
                    onClick={saveEmotion}
                >
                    Save Mood
                </Button>
            </VStack>
        </TabPanel>

      </TabContext>
    </Box>

    <Dialog
        open={open}
        onClose={handleClose}
    >
        <DialogTitle>How did you feel about the challenge today? Take a moment to reflect...</DialogTitle>

        <DialogContent>
            <TextField
                autoFocus
                margin="dense"
                multiline
                rows={4}
                name="reflection"
                placeholder="Type something here"
                fullWidth
                variant="outlined"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
            />
            <DialogTitle style={{ width: '100%', padding: 0 }}>
                How would you describe your mood?
            </DialogTitle>

            <ButtonGroup
                size="large"
                variant="outlined"
                aria-label="emoji button group"
                style={{ width: '100%', justifyContent: 'space-between' }}
            >
            <Button
                value="great"
                style={{ flexGrow: 1, flexDirection: 'column', fontSize: '2rem', marginLeft: 5, marginRight: 5, paddingTop: 20, paddingBottom: 20, border: selectedMood === 'great' ? '2px solid #1976d2' : undefined }}
                onClick={() => setSelectedMood('great')}
            >
                Happy
            </Button>
            <Button
                value="good"
                style={{ flexGrow: 1, flexDirection: 'column', fontSize: '2rem', marginLeft: 5, marginRight: 5, paddingTop: 20, paddingBottom: 20, border: selectedMood === 'good' ? '2px solid #1976d2' : undefined }}
                onClick={() => setSelectedMood('good')}
            >
                Content
            </Button>
            <Button
                value="soso"
                style={{ flexGrow: 1, flexDirection: 'column', fontSize: '2rem', marginLeft: 5, marginRight: 5, paddingTop: 20, paddingBottom: 20, border: selectedMood === 'soso' ? '2px solid #1976d2' : undefined }}
                onClick={() => setSelectedMood('soso')}
            >
                Neutral
            </Button>
            <Button
                value="bad"
                style={{ flexGrow: 1, flexDirection: 'column', fontSize: '2rem', marginLeft: 5, marginRight: 5, paddingTop: 20, paddingBottom: 20, border: selectedMood === 'bad' ? '2px solid #1976d2' : undefined }}
                onClick={() => setSelectedMood('bad')}
            >
                Sad
            </Button>
            </ButtonGroup>

        </DialogContent>

        <DialogActions>
          <Button onClick={submitReflection} color="primary" variant="contained">
            Save my reflection
          </Button>
        </DialogActions>

    </Dialog>

    </VStack>
  );
}
