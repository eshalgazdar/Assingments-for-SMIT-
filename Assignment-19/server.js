
require("dotenv").config();

const express = require("express");
const Stripe = require("stripe");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger");

const app = express();

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is missing in .env");
}

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;


// ===================================
// WEBHOOK ROUTE
// Must come BEFORE express.json()
// ===================================

app.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    async (req, res) => {

        const signature = req.headers["stripe-signature"];

        let event;

        try {
            event = stripe.webhooks.constructEvent(
                req.body,
                signature,
                process.env.STRIPE_WEBHOOK_SECRET
            );

        } catch (error) {
            console.error("Webhook signature error:", error.message);

            return res.status(400).send(
                `Webhook Error: ${error.message}`
            );
        }

        console.log("\nWebhook received:", event.type);

        switch (event.type) {

            case "checkout.session.completed": {
                const session = event.data.object;

                console.log("Checkout completed:", session.id);
                console.log("Customer:", session.customer);
                break;
            }

            case "payment_intent.payment_failed": {
                const payment = event.data.object;

                console.log("Payment failed:", payment.id);
                break;
            }

            case "invoice.paid": {
                const invoice = event.data.object;

                console.log("Invoice paid:", invoice.id);
                break;
            }

            case "invoice.payment_failed": {
                const invoice = event.data.object;

                console.log("Invoice payment failed:", invoice.id);
                break;
            }

            case "customer.subscription.created": {
                const subscription = event.data.object;

                console.log("Subscription created:", subscription.id);
                console.log("Status:", subscription.status);
                break;
            }

            case "customer.subscription.deleted": {
                const subscription = event.data.object;

                console.log("Subscription deleted:", subscription.id);
                break;
            }

            default:
                console.log("Unhandled event:", event.type);
        }

        res.json({ received: true });
    }
);


// ===================================
// MIDDLEWARE
// ===================================

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));


// ===================================
// SWAGGER DOCUMENTATION
// ===================================

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);


// ===================================
// CREATE CHECKOUT SESSION
// ===================================

app.post("/api/checkout", async (req, res) => {

    try {

        const { type } = req.body;

        let mode;
        let productName;
        let amount;
        let priceData;

        if (type === "session") {

            mode = "payment";
            productName = "Personal Training Session";
            amount = 1500;

            priceData = {
                currency: "usd",
                product_data: {
                    name: productName,
                    description: "One-time personal training session"
                },
                unit_amount: amount
            };

        } else if (type === "subscription") {

            mode = "subscription";
            productName = "Premium Monthly Membership";
            amount = 2500;

            priceData = {
                currency: "usd",
                product_data: {
                    name: productName,
                    description: "Monthly fitness membership"
                },
                unit_amount: amount,
                recurring: {
                    interval: "month"
                }
            };

        } else {

            return res.status(400).json({
                error: "Invalid payment type"
            });
        }


        const checkoutSession = await stripe.checkout.sessions.create({

           

            mode: mode,

            line_items: [
                {
                    price_data: priceData,
                    quantity: 1
                }
            ],

            metadata: {
                product: productName,
                type: type
            },

            success_url:
                `${BASE_URL}/?session_id={CHECKOUT_SESSION_ID}`,

            cancel_url:
                `${BASE_URL}/?canceled=true`
        });


        res.status(200).json({
            message: "Checkout session created successfully",
            sessionId: checkoutSession.id,
            url: checkoutSession.url
        });

    } catch (error) {

        console.error("Checkout error:", error.message);

        res.status(500).json({
            error: error.message
        });
    }
});


// ===================================
// VERIFY PAYMENT / SUBSCRIPTION
// ===================================

app.get("/api/session/:id", async (req, res) => {

    try {

        const session = await stripe.checkout.sessions.retrieve(
            req.params.id,
            { expand: ["subscription"] }
        );

        let subscription = session.subscription;

        if (subscription && typeof subscription === "string") {
            subscription = await stripe.subscriptions.retrieve(
                subscription
            );
        }

        res.json({

            sessionId: session.id,

            sessionStatus: session.status,

            paymentStatus: session.payment_status,

            amount: session.amount_total,

            currency: session.currency,

            paymentIntentId:
                typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : session.payment_intent?.id || null,

            subscriptionId:
                subscription?.id || null,

            subscriptionStatus:
                subscription?.status || null
        });

    } catch (error) {

        console.error("Verification error:", error.message);

        res.status(500).json({
            error: error.message
        });
    }
});


// ===================================
// HOME ROUTE
// ===================================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );

});


// ===================================
// START SERVER
// ===================================

app.listen(PORT, () => {

    console.log(`Server running at ${BASE_URL}`);

    console.log(
        `Swagger documentation: ${BASE_URL}/api-docs`
    );

});
