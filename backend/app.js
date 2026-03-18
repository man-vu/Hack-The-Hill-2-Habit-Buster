var express = require("express");
const cors  = require("cors")

const app = express();

const port = 9897;

// Route imports
const account_routes = require("./routes/account_route");
const survey_routes = require("./routes/survey_route")
const plan_routes = require("./routes/plan_route")
const goal_routes = require("./routes/goal_route")
const tracking_routes = require("./routes/tracking_route")
const payment_routes = require("./routes/payment_route")
const coaching_routes = require("./routes/coaching_route")
const accountability_routes = require("./routes/accountability_route")
const corporate_routes = require("./routes/corporate_route")

var corsOptions = {
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credential: true,
  optionsSuccessStatus: 204
}

app.use(express.json());
app.use(cors(corsOptions))

// Auth routes (no middleware needed - these handle login/signup)
app.use(account_routes)

// Protected routes
app.use(goal_routes)
app.use(survey_routes)
app.use(plan_routes)

// New monetization & feature routes
app.use(tracking_routes)
app.use(payment_routes)
app.use(coaching_routes)
app.use(accountability_routes)
app.use(corporate_routes)

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});


module.exports = app;
