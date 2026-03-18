const { dynamoDB } = require("../database/dynamodb");
const AWS = require("aws-sdk");
AWS.config.update({ region: "us-east-2" });

// Save daily mood + journal entry
const saveDailyEntry = async (req, res) => {
    const email = req.user.email;
    const { date, mood, journal, challengeCompleted } = req.body;

    if (!date || !mood) {
        return res.status(400).json({ message: "Date and mood are required" });
    }

    const params = {
        TableName: "habit_buster_tracking",
        Item: {
            username: { S: email },
            date: { S: date },
            mood: { S: mood },
            journal: { S: journal || "" },
            challengeCompleted: { BOOL: challengeCompleted || false },
            createdAt: { S: new Date().toISOString() },
        },
    };

    dynamoDB.putItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error saving daily entry", error: err.message });
        }
        return res.status(200).json({ message: "Daily entry saved successfully" });
    });
};

// Get tracking entries for a user (for calendar view)
const getTrackingEntries = async (req, res) => {
    const email = req.user.email;

    const params = {
        TableName: "habit_buster_tracking",
        KeyConditionExpression: "username = :email",
        ExpressionAttributeValues: {
            ":email": { S: email },
        },
    };

    dynamoDB.query(params, (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error fetching tracking data", error: err.message });
        }

        const entries = (data.Items || []).map((item) => ({
            date: item.date.S,
            mood: item.mood.S,
            journal: item.journal ? item.journal.S : "",
            challengeCompleted: item.challengeCompleted ? item.challengeCompleted.BOOL : false,
        }));

        return res.status(200).json({ message: "success", entries });
    });
};

// Save reflection after completing a challenge
const saveReflection = async (req, res) => {
    const email = req.user.email;
    const { date, reflection, mood } = req.body;

    if (!date || !reflection) {
        return res.status(400).json({ message: "Date and reflection are required" });
    }

    const params = {
        TableName: "habit_buster_reflections",
        Item: {
            username: { S: email },
            date: { S: date },
            reflection: { S: reflection },
            mood: { S: mood || "neutral" },
            createdAt: { S: new Date().toISOString() },
        },
    };

    dynamoDB.putItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error saving reflection", error: err.message });
        }
        return res.status(200).json({ message: "Reflection saved successfully" });
    });
};

// Get all reflections for journal timeline
const getReflections = async (req, res) => {
    const email = req.user.email;

    const params = {
        TableName: "habit_buster_reflections",
        KeyConditionExpression: "username = :email",
        ExpressionAttributeValues: {
            ":email": { S: email },
        },
    };

    dynamoDB.query(params, (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error fetching reflections", error: err.message });
        }

        const reflections = (data.Items || []).map((item) => ({
            date: item.date.S,
            reflection: item.reflection.S,
            mood: item.mood ? item.mood.S : "neutral",
        }));

        return res.status(200).json({ message: "success", reflections });
    });
};

module.exports = {
    saveDailyEntry,
    getTrackingEntries,
    saveReflection,
    getReflections,
};
