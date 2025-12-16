const app = require('./src/app');

exports.handler = async (event, context) => {
    try {
        const result = await app.main(event);
        
        return {
            statusCode: 200,
            body: JSON.stringify(result)
        };
    } catch (error) {
        console.error("Critical Failure:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};