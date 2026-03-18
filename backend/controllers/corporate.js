const { dynamoDB } = require("../database/dynamodb");
const AWS = require("aws-sdk");
AWS.config.update({ region: "us-east-2" });

// Register a corporate account / organization
const registerOrganization = async (req, res) => {
    const email = req.user.email;
    const { orgName, employeeCount } = req.body;

    if (!orgName) {
        return res.status(400).json({ message: "Organization name is required" });
    }

    const orgId = `org_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const params = {
        TableName: "habit_buster_organizations",
        Item: {
            orgId: { S: orgId },
            orgName: { S: orgName },
            adminEmail: { S: email },
            employeeCount: { N: String(employeeCount || 0) },
            members: { SS: [email] },
            createdAt: { S: new Date().toISOString() },
            plan: { S: "corporate_trial" },
            isActive: { BOOL: true },
        },
    };

    dynamoDB.putItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error creating organization" });
        }

        // Update user account with org info
        const updateParams = {
            TableName: "hack_the_hill_accounts",
            Key: { name: { S: email } },
            UpdateExpression: "SET orgId = :orgId, orgRole = :role",
            ExpressionAttributeValues: {
                ":orgId": { S: orgId },
                ":role": { S: "admin" },
            },
        };

        dynamoDB.updateItem(updateParams, (err2) => {
            if (err2) {
                return res.status(500).json({ message: "Error linking organization" });
            }
            return res.status(200).json({ message: "Organization created", orgId });
        });
    });
};

// Add employee to organization
const addEmployee = async (req, res) => {
    const email = req.user.email;
    const { orgId, employeeEmail } = req.body;

    if (!orgId || !employeeEmail) {
        return res.status(400).json({ message: "Organization ID and employee email are required" });
    }

    // Verify requester is admin
    const orgParams = {
        TableName: "habit_buster_organizations",
        Key: { orgId: { S: orgId } },
    };

    dynamoDB.getItem(orgParams, (err, orgData) => {
        if (err || !orgData.Item) {
            return res.status(404).json({ message: "Organization not found" });
        }

        if (orgData.Item.adminEmail.S !== email) {
            return res.status(403).json({ message: "Only admins can add employees" });
        }

        const updateParams = {
            TableName: "habit_buster_organizations",
            Key: { orgId: { S: orgId } },
            UpdateExpression: "ADD members :emp",
            ExpressionAttributeValues: {
                ":emp": { SS: [employeeEmail] },
            },
        };

        dynamoDB.updateItem(updateParams, (err2) => {
            if (err2) {
                return res.status(500).json({ message: "Error adding employee" });
            }

            // Update employee account
            const empParams = {
                TableName: "hack_the_hill_accounts",
                Key: { name: { S: employeeEmail } },
                UpdateExpression: "SET orgId = :orgId, orgRole = :role, tier = :tier",
                ExpressionAttributeValues: {
                    ":orgId": { S: orgId },
                    ":role": { S: "employee" },
                    ":tier": { S: "premium" },
                },
            };

            dynamoDB.updateItem(empParams, (err3) => {
                if (err3) {
                    return res.status(500).json({ message: "Error updating employee account" });
                }
                return res.status(200).json({ message: "Employee added and upgraded to premium" });
            });
        });
    });
};

// Get organization wellness dashboard (anonymized aggregate data)
const getWellnessDashboard = async (req, res) => {
    const email = req.user.email;
    const { orgId } = req.query;

    if (!orgId) {
        return res.status(400).json({ message: "Organization ID is required" });
    }

    // Verify admin access
    const orgParams = {
        TableName: "habit_buster_organizations",
        Key: { orgId: { S: orgId } },
    };

    dynamoDB.getItem(orgParams, (err, orgData) => {
        if (err || !orgData.Item) {
            return res.status(404).json({ message: "Organization not found" });
        }

        if (orgData.Item.adminEmail.S !== email) {
            return res.status(403).json({ message: "Admin access required" });
        }

        const members = orgData.Item.members ? orgData.Item.members.SS : [];

        // Aggregate anonymized tracking data for all members
        // In production, this would query tracking data for all members
        // and compute aggregates. For now, return structure with sample data.
        const dashboard = {
            orgName: orgData.Item.orgName.S,
            totalMembers: members.length,
            activeMembers: Math.ceil(members.length * 0.7), // Would be computed
            aggregateStats: {
                averageCompletionRate: 72, // percentage
                mostCommonMood: "good",
                moodDistribution: {
                    great: 15,
                    good: 40,
                    soso: 25,
                    bad: 15,
                    verybad: 5,
                },
                weeklyActiveUsers: Math.ceil(members.length * 0.6),
                averageStreak: 5.2,
                topChallenges: ["Reduce Screen Time", "Exercise More", "Quit Smoking"],
            },
            weeklyTrend: [
                { week: "Week 1", completionRate: 65, avgMoodScore: 3.2 },
                { week: "Week 2", completionRate: 70, avgMoodScore: 3.5 },
                { week: "Week 3", completionRate: 72, avgMoodScore: 3.4 },
                { week: "Week 4", completionRate: 78, avgMoodScore: 3.8 },
            ],
        };

        return res.status(200).json({ message: "success", dashboard });
    });
};

// Get organization info
const getOrganization = async (req, res) => {
    const email = req.user.email;

    const params = {
        TableName: "hack_the_hill_accounts",
        Key: { name: { S: email } },
        ProjectionExpression: "orgId, orgRole",
    };

    dynamoDB.getItem(params, (err, data) => {
        if (err || !data.Item || !data.Item.orgId) {
            return res.status(200).json({ message: "success", organization: null });
        }

        const orgId = data.Item.orgId.S;
        const orgParams = {
            TableName: "habit_buster_organizations",
            Key: { orgId: { S: orgId } },
        };

        dynamoDB.getItem(orgParams, (err2, orgData) => {
            if (err2 || !orgData.Item) {
                return res.status(200).json({ message: "success", organization: null });
            }

            return res.status(200).json({
                message: "success",
                organization: {
                    orgId: orgData.Item.orgId.S,
                    orgName: orgData.Item.orgName.S,
                    role: data.Item.orgRole.S,
                    memberCount: orgData.Item.members ? orgData.Item.members.SS.length : 0,
                    plan: orgData.Item.plan.S,
                },
            });
        });
    });
};

module.exports = {
    registerOrganization,
    addEmployee,
    getWellnessDashboard,
    getOrganization,
};
