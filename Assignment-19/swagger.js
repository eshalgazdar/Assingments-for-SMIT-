
const swaggerDocument = {

    openapi: "3.0.0",

    info: {
        title: "Online Fitness Membership API",
        version: "1.0.0",
        description: "API documentation for Stripe Payment Gateway Integration"
    },

    servers: [
        {
            url: "http://localhost:3000"
        }
    ],

    paths: {

        "/api/checkout": {

            post: {

                summary: "Create Stripe Checkout Session",

                requestBody: {
                    required: true,

                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    type: {
                                        type: "string",
                                        enum: ["session", "subscription"],
                                        example: "session"
                                    }
                                },
                                required: ["type"]
                            }
                        }
                    }
                },

                responses: {
                    200: {
                        description: "Checkout session created"
                    },
                    400: {
                        description: "Invalid payment type"
                    },
                    500: {
                        description: "Server error"
                    }
                }
            }
        },

        "/api/session/{id}": {

            get: {

                summary: "Retrieve payment and subscription status",

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: {
                            type: "string"
                        }
                    }
                ],

                responses: {
                    200: {
                        description: "Payment details retrieved"
                    },
                    500: {
                        description: "Server error"
                    }
                }
            }
        },

        "/webhook": {

            post: {

                summary: "Receive Stripe webhook events",

                description:
                    "Receives Stripe events and verifies the Stripe-Signature header.",

                parameters: [
                    {
                        name: "Stripe-Signature",
                        in: "header",
                        required: true,
                        schema: {
                            type: "string"
                        }
                    }
                ],

                responses: {
                    200: {
                        description: "Webhook received"
                    },
                    400: {
                        description: "Invalid webhook signature"
                    }
                }
            }
        }
    }
};

module.exports = swaggerDocument;
