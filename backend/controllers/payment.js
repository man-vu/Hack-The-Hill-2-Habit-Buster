const { dynamoDB } = require("../database/dynamodb");
const AWS = require("aws-sdk");
AWS.config.update({ region: "us-east-2" });

// Stripe would be initialized here in production:
// const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create a checkout session for premium subscription
const createSubscription = async (req, res) => {
    const email = req.user.email;
    const { plan } = req.body; // 'monthly' or 'yearly'

    const prices = {
        monthly: { amount: 999, label: "HabitBuster Premium Monthly", interval: "month" },
        yearly: { amount: 7999, label: "HabitBuster Premium Yearly", interval: "year" },
    };

    if (!prices[plan]) {
        return res.status(400).json({ message: "Invalid plan. Choose 'monthly' or 'yearly'" });
    }

    try {
        // In production, create a real Stripe checkout session:
        // const session = await stripe.checkout.sessions.create({
        //     payment_method_types: ['card'],
        //     line_items: [{
        //         price_data: {
        //             currency: 'usd',
        //             product_data: { name: prices[plan].label },
        //             unit_amount: prices[plan].amount,
        //             recurring: { interval: prices[plan].interval },
        //         },
        //         quantity: 1,
        //     }],
        //     mode: 'subscription',
        //     success_url: `${process.env.FRONTEND_URL}/home?payment=success`,
        //     cancel_url: `${process.env.FRONTEND_URL}/pricing?payment=cancelled`,
        //     customer_email: email,
        //     metadata: { email, plan },
        // });

        // For now, simulate a checkout session
        const sessionId = `cs_demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        return res.status(200).json({
            message: "Checkout session created",
            sessionId,
            url: `/pricing?session=${sessionId}`,
            plan: prices[plan],
        });
    } catch (error) {
        return res.status(500).json({ message: "Error creating checkout session", error: error.message });
    }
};

// Purchase a single AI plan generation
const purchasePlan = async (req, res) => {
    const email = req.user.email;

    try {
        // In production, create a Stripe payment intent:
        // const paymentIntent = await stripe.paymentIntents.create({
        //     amount: 299, // $2.99
        //     currency: 'usd',
        //     metadata: { email, type: 'plan_generation' },
        // });

        const paymentId = `pi_demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Credit the user with one plan generation
        const params = {
            TableName: "hack_the_hill_accounts",
            Key: { name: { S: email } },
            UpdateExpression: "SET planCredits = if_not_exists(planCredits, :zero) + :one",
            ExpressionAttributeValues: {
                ":zero": { N: "0" },
                ":one": { N: "1" },
            },
        };

        dynamoDB.updateItem(params, (err) => {
            if (err) {
                return res.status(500).json({ message: "Error crediting plan", error: err.message });
            }
            return res.status(200).json({
                message: "Plan credit purchased",
                paymentId,
                amount: 299,
                currency: "usd",
            });
        });
    } catch (error) {
        return res.status(500).json({ message: "Error processing payment", error: error.message });
    }
};

// Upgrade user to premium tier
const upgradeToPremium = async (req, res) => {
    const email = req.user.email;
    const { plan, paymentId } = req.body;

    const now = new Date();
    const expiresAt = new Date(now);
    if (plan === "yearly") {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    } else {
        expiresAt.setMonth(expiresAt.getMonth() + 1);
    }

    const params = {
        TableName: "hack_the_hill_accounts",
        Key: { name: { S: email } },
        UpdateExpression: "SET tier = :tier, subscriptionPlan = :plan, subscriptionExpires = :expires, paymentId = :pid",
        ExpressionAttributeValues: {
            ":tier": { S: "premium" },
            ":plan": { S: plan || "monthly" },
            ":expires": { S: expiresAt.toISOString() },
            ":pid": { S: paymentId || "demo" },
        },
    };

    dynamoDB.updateItem(params, (err) => {
        if (err) {
            return res.status(500).json({ message: "Error upgrading account", error: err.message });
        }
        return res.status(200).json({
            message: "Account upgraded to premium",
            tier: "premium",
            expiresAt: expiresAt.toISOString(),
        });
    });
};

// Get user's subscription status
const getSubscriptionStatus = async (req, res) => {
    const email = req.user.email;

    const params = {
        TableName: "hack_the_hill_accounts",
        Key: { name: { S: email } },
        ProjectionExpression: "tier, subscriptionPlan, subscriptionExpires, planCredits",
    };

    dynamoDB.getItem(params, (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error fetching subscription", error: err.message });
        }

        const item = data.Item || {};
        return res.status(200).json({
            message: "success",
            tier: item.tier ? item.tier.S : "free",
            subscriptionPlan: item.subscriptionPlan ? item.subscriptionPlan.S : null,
            subscriptionExpires: item.subscriptionExpires ? item.subscriptionExpires.S : null,
            planCredits: item.planCredits ? parseInt(item.planCredits.N) : 0,
        });
    });
};

// Stripe webhook handler (for production)
const handleWebhook = async (req, res) => {
    // In production:
    // const sig = req.headers['stripe-signature'];
    // const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    //
    // switch (event.type) {
    //     case 'checkout.session.completed':
    //         // Upgrade user
    //         break;
    //     case 'customer.subscription.deleted':
    //         // Downgrade user
    //         break;
    // }

    return res.status(200).json({ received: true });
};

module.exports = {
    createSubscription,
    purchasePlan,
    upgradeToPremium,
    getSubscriptionStatus,
    handleWebhook,
};
