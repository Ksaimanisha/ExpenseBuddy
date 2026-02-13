const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Send user feedback (corrected category) to the ML service
 */
async function sendMLFeedback(merchant, description, category, amount) {
    try {
        console.log(`📡 Sending ML feedback: ${merchant} -> ${category}`);
        const response = await fetch(`${ML_SERVICE_URL}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ merchant, description, category, amount }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.warn(`⚠️ ML feedback failed (${response.status}): ${errorText}`);
        }
    } catch (error) {
        console.warn(`⚠️ ML feedback service unreachable: ${error.message}`);
    }
}

/**
 * Trigger model retraining
 */
async function triggerMLRetrain() {
    try {
        console.log('🔄 Triggering ML model retraining...');
        const response = await fetch(`${ML_SERVICE_URL}/retrain`, {
            method: 'POST'
        });

        if (!response.ok) {
            console.warn(`⚠️ ML retrain trigger failed (${response.status})`);
        }
    } catch (error) {
        console.warn(`⚠️ ML retrain service unreachable: ${error.message}`);
    }
}

module.exports = {
    sendMLFeedback,
    triggerMLRetrain
};
