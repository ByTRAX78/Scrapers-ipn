const app = require('./src/app');
exports.handler = async (event) => {
    try {
        const records = event.Records || [];
        await app.processRecords(records);
        return { statusCode: 200, body: 'Batch processed' };
    } catch (error) {
        console.error("Handler error:", error);
        return { statusCode: 500, body: error.message };
    }
};