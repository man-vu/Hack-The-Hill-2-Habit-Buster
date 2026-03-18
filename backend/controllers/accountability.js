const { dynamoDB } = require("../database/dynamodb");
const AWS = require("aws-sdk");
AWS.config.update({ region: "us-east-2" });

// Find and match accountability partners based on similar goals
const findPartners = async (req, res) => {
    const email = req.user.email;

    try {
        // Get user's goal
        const goalParams = {
            TableName: "hack_the_hill_goal",
            Key: { username: { S: email } },
        };

        dynamoDB.getItem(goalParams, (err, goalData) => {
            if (err || !goalData.Item) {
                return res.status(400).json({ message: "Set a goal first before finding partners" });
            }

            // Scan for other users with goals (in production, use a GSI)
            const scanParams = {
                TableName: "habit_buster_partners",
                FilterExpression: "isLookingForPartner = :yes AND username <> :email",
                ExpressionAttributeValues: {
                    ":yes": { BOOL: true },
                    ":email": { S: email },
                },
            };

            dynamoDB.scan(scanParams, (err2, data) => {
                if (err2) {
                    return res.status(500).json({ message: "Error finding partners" });
                }

                const partners = (data.Items || []).map((item) => ({
                    username: item.displayName ? item.displayName.S : "Anonymous",
                    goal: item.goal ? item.goal.S : "Breaking a bad habit",
                    joinedAt: item.joinedAt ? item.joinedAt.S : null,
                    streak: item.streak ? parseInt(item.streak.N) : 0,
                }));

                return res.status(200).json({ message: "success", partners });
            });
        });
    } catch (error) {
        return res.status(500).json({ message: "Error finding partners", error: error.message });
    }
};

// Register as looking for accountability partner
const registerForPartnership = async (req, res) => {
    const email = req.user.email;
    const { displayName } = req.body;

    // Get user's goal
    const goalParams = {
        TableName: "hack_the_hill_goal",
        Key: { username: { S: email } },
    };

    dynamoDB.getItem(goalParams, (err, goalData) => {
        if (err || !goalData.Item) {
            return res.status(400).json({ message: "Set a goal first" });
        }

        const params = {
            TableName: "habit_buster_partners",
            Item: {
                username: { S: email },
                displayName: { S: displayName || email.split("@")[0] },
                goal: { S: goalData.Item.goal.S },
                isLookingForPartner: { BOOL: true },
                joinedAt: { S: new Date().toISOString() },
                streak: { N: "0" },
            },
        };

        dynamoDB.putItem(params, (err2) => {
            if (err2) {
                return res.status(500).json({ message: "Error registering for partnership" });
            }
            return res.status(200).json({ message: "Registered for partnership matching" });
        });
    });
};

// Send encouragement to a partner
const sendEncouragement = async (req, res) => {
    const email = req.user.email;
    const { partnerEmail, message } = req.body;

    if (!partnerEmail || !message) {
        return res.status(400).json({ message: "Partner email and message are required" });
    }

    const params = {
        TableName: "habit_buster_messages",
        Item: {
            recipientEmail: { S: partnerEmail },
            senderEmail: { S: email },
            message: { S: message },
            timestamp: { S: new Date().toISOString() },
            read: { BOOL: false },
        },
    };

    dynamoDB.putItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error sending encouragement" });
        }
        return res.status(200).json({ message: "Encouragement sent!" });
    });
};

// Get messages/encouragements received
const getMessages = async (req, res) => {
    const email = req.user.email;

    const params = {
        TableName: "habit_buster_messages",
        KeyConditionExpression: "recipientEmail = :email",
        ExpressionAttributeValues: {
            ":email": { S: email },
        },
        ScanIndexForward: false,
    };

    dynamoDB.query(params, (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error fetching messages" });
        }

        const messages = (data.Items || []).map((item) => ({
            from: item.senderEmail.S,
            message: item.message.S,
            timestamp: item.timestamp.S,
            read: item.read.BOOL,
        }));

        return res.status(200).json({ message: "success", messages });
    });
};

// Create or join a group challenge
const createChallenge = async (req, res) => {
    const email = req.user.email;
    const { title, description, durationDays, startDate } = req.body;

    if (!title || !durationDays) {
        return res.status(400).json({ message: "Title and duration are required" });
    }

    const challengeId = `challenge_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const params = {
        TableName: "habit_buster_challenges",
        Item: {
            challengeId: { S: challengeId },
            createdBy: { S: email },
            title: { S: title },
            description: { S: description || "" },
            durationDays: { N: String(durationDays) },
            startDate: { S: startDate || new Date().toISOString().split("T")[0] },
            participants: { SS: [email] },
            createdAt: { S: new Date().toISOString() },
            isActive: { BOOL: true },
        },
    };

    dynamoDB.putItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error creating challenge" });
        }
        return res.status(200).json({ message: "Challenge created!", challengeId });
    });
};

// Join an existing challenge
const joinChallenge = async (req, res) => {
    const email = req.user.email;
    const { challengeId } = req.body;

    if (!challengeId) {
        return res.status(400).json({ message: "Challenge ID is required" });
    }

    const params = {
        TableName: "habit_buster_challenges",
        Key: { challengeId: { S: challengeId } },
        UpdateExpression: "ADD participants :email",
        ExpressionAttributeValues: {
            ":email": { SS: [email] },
        },
    };

    dynamoDB.updateItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error joining challenge" });
        }
        return res.status(200).json({ message: "Joined challenge successfully!" });
    });
};

// Get active challenges
const getChallenges = async (req, res) => {
    const params = {
        TableName: "habit_buster_challenges",
        FilterExpression: "isActive = :active",
        ExpressionAttributeValues: {
            ":active": { BOOL: true },
        },
    };

    dynamoDB.scan(params, (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error fetching challenges" });
        }

        const challenges = (data.Items || []).map((item) => ({
            challengeId: item.challengeId.S,
            title: item.title.S,
            description: item.description ? item.description.S : "",
            durationDays: parseInt(item.durationDays.N),
            startDate: item.startDate.S,
            participantCount: item.participants ? item.participants.SS.length : 0,
            createdBy: item.createdBy.S,
        }));

        return res.status(200).json({ message: "success", challenges });
    });
};

module.exports = {
    findPartners,
    registerForPartnership,
    sendEncouragement,
    getMessages,
    createChallenge,
    joinChallenge,
    getChallenges,
};
