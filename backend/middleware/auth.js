const jwt = require("jsonwebtoken");
const { jwtSecretkey } = require("../secret-data");
const { dynamoDB } = require("../database/dynamodb");

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, jwtSecretkey, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        // Verify token exists in DynamoDB (not logged out)
        const params = {
            TableName: "hack_the_hill_tokens",
            Key: {
                token: { S: token },
            },
        };

        dynamoDB.getItem(params, (dbErr, data) => {
            if (dbErr || Object.keys(data).length === 0) {
                return res.status(401).json({ message: "Token revoked" });
            }

            req.user = { email: decoded.email, token };
            next();
        });
    });
};

module.exports = { authMiddleware };
