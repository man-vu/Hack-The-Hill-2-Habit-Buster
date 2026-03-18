const { dynamoDB } = require("../database/dynamodb");
const { generateCoachingFeedback, generateWeeklyCheckIn } = require("../openai/openaiService");
const AWS = require("aws-sdk");
AWS.config.update({ region: "us-east-2" });

// Get AI coaching feedback based on recent reflections
const getCoachingFeedback = async (req, res) => {
    const email = req.user.email;

    try {
        // Get user's reflections
        const reflectionParams = {
            TableName: "habit_buster_reflections",
            KeyConditionExpression: "username = :email",
            ExpressionAttributeValues: { ":email": { S: email } },
        };

        dynamoDB.query(reflectionParams, async (err, reflectionData) => {
            if (err) {
                return res.status(500).json({ message: "Error fetching reflections" });
            }

            // Get user's plan
            const planParams = {
                TableName: "hack_the_hill_user_plan",
                Key: { username: { S: email } },
            };

            dynamoDB.getItem(planParams, async (err2, planData) => {
                if (err2) {
                    return res.status(500).json({ message: "Error fetching plan" });
                }

                const reflections = (reflectionData.Items || []).map((item) => ({
                    date: item.date.S,
                    reflection: item.reflection.S,
                    mood: item.mood ? item.mood.S : "neutral",
                }));

                const plan = planData.Item
                    ? {
                          title: planData.Item.title.S,
                          description: planData.Item.description.S,
                      }
                    : null;

                // Get tracking data for mood trends
                const trackingParams = {
                    TableName: "habit_buster_tracking",
                    KeyConditionExpression: "username = :email",
                    ExpressionAttributeValues: { ":email": { S: email } },
                };

                dynamoDB.query(trackingParams, async (err3, trackingData) => {
                    if (err3) {
                        return res.status(500).json({ message: "Error fetching tracking data" });
                    }

                    const moodEntries = (trackingData.Items || []).map((item) => ({
                        date: item.date.S,
                        mood: item.mood.S,
                        challengeCompleted: item.challengeCompleted ? item.challengeCompleted.BOOL : false,
                    }));

                    const feedback = await generateCoachingFeedback(reflections, plan, moodEntries);
                    return res.status(200).json({ message: "success", feedback });
                });
            });
        });
    } catch (error) {
        return res.status(500).json({ message: "Error generating coaching feedback", error: error.message });
    }
};

// Generate a weekly check-in with adaptive suggestions
const getWeeklyCheckIn = async (req, res) => {
    const email = req.user.email;

    try {
        // Get all user data
        const planParams = {
            TableName: "hack_the_hill_user_plan",
            Key: { username: { S: email } },
        };

        dynamoDB.getItem(planParams, async (err, planData) => {
            if (err || !planData.Item) {
                return res.status(400).json({ message: "No plan found. Please select a plan first." });
            }

            const trackingParams = {
                TableName: "habit_buster_tracking",
                KeyConditionExpression: "username = :email",
                ExpressionAttributeValues: { ":email": { S: email } },
            };

            dynamoDB.query(trackingParams, async (err2, trackingData) => {
                if (err2) {
                    return res.status(500).json({ message: "Error fetching tracking data" });
                }

                const entries = (trackingData.Items || []).map((item) => ({
                    date: item.date.S,
                    mood: item.mood.S,
                    challengeCompleted: item.challengeCompleted ? item.challengeCompleted.BOOL : false,
                }));

                const plan = {
                    title: planData.Item.title.S,
                    description: planData.Item.description.S,
                    planDetails: planData.Item.planDetails ? planData.Item.planDetails.S : "{}",
                };

                const checkIn = await generateWeeklyCheckIn(plan, entries);
                return res.status(200).json({ message: "success", checkIn });
            });
        });
    } catch (error) {
        return res.status(500).json({ message: "Error generating weekly check-in", error: error.message });
    }
};

// Save coaching session notes
const saveCoachingNote = async (req, res) => {
    const email = req.user.email;
    const { note, type } = req.body;

    const params = {
        TableName: "habit_buster_coaching",
        Item: {
            username: { S: email },
            timestamp: { S: new Date().toISOString() },
            note: { S: note },
            type: { S: type || "general" },
        },
    };

    dynamoDB.putItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error saving coaching note" });
        }
        return res.status(200).json({ message: "Coaching note saved" });
    });
};

module.exports = {
    getCoachingFeedback,
    getWeeklyCheckIn,
    saveCoachingNote,
};
