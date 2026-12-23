
const bookBtn = document.getElementById("bookBtn");

const subscribeBtn = document.getElementById("subscribeBtn");

const statusText = document.getElementById("status");

const details = document.getElementById("details");


// ===================================
// CREATE CHECKOUT
// ===================================

async function createCheckout(type, button) {

    try {

        button.disabled = true;

        statusText.textContent = "Creating checkout session...";

        details.innerHTML = "";


        const response = await fetch("/api/checkout", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                type: type
            })

        });


        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Checkout failed");
        }

        window.location.href = data.url;

    } catch (error) {

        statusText.textContent = "Error: " + error.message;

        button.disabled = false;

    }

}


// ===================================
// BUTTON EVENTS
// ===================================

bookBtn.addEventListener("click", () => {

    createCheckout("session", bookBtn);

});


subscribeBtn.addEventListener("click", () => {

    createCheckout("subscription", subscribeBtn);

});


// ===================================
// VERIFY PAYMENT STATUS
// ===================================

async function verifyPayment(sessionId) {

    try {

        statusText.textContent = "Verifying payment...";


        const response = await fetch(
            `/api/session/${encodeURIComponent(sessionId)}`
        );


        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Verification failed");
        }


        if (data.paymentStatus === "paid") {

            statusText.textContent = "Payment Successful!";

        } else {

            statusText.textContent =
                "Checkout completed. Payment status: " +
                data.paymentStatus;

        }


        details.innerHTML = `

            <p><strong>Session ID:</strong> ${data.sessionId}</p>

            <p><strong>Session Status:</strong> ${data.sessionStatus}</p>

            <p><strong>Payment Status:</strong> ${data.paymentStatus}</p>

            <p><strong>Amount:</strong>
                ${(data.amount / 100).toFixed(2)}
                ${data.currency.toUpperCase()}
            </p>

            <p><strong>Payment Intent ID:</strong>
                ${data.paymentIntentId || "Not available"}
            </p>

            <p><strong>Subscription ID:</strong>
                ${data.subscriptionId || "Not applicable"}
            </p>

            <p><strong>Subscription Status:</strong>
                ${data.subscriptionStatus || "Not applicable"}
            </p>

        `;

    } catch (error) {

        statusText.textContent = "Verification error: " + error.message;

    }

}


// ===================================
// CHECK REDIRECT STATUS
// ===================================

const params = new URLSearchParams(window.location.search);

const sessionId = params.get("session_id");

const canceled = params.get("canceled");


if (sessionId) {

    verifyPayment(sessionId);

} else if (canceled === "true") {

    statusText.textContent = "Payment was cancelled.";

    details.textContent =
        "No completed transaction was recorded.";

}
