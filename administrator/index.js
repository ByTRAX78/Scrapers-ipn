const { processEvent } = require('./src/app');

exports.handler = async (event) => {
    try {
        let body = event;
        if (event.body) {
            body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
        }

        const result = await processEvent(body);

        return {
            statusCode: 200,
            headers: { 
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            body: JSON.stringify(result)
        };

    } catch (error) {
        return {
            statusCode: error.message === 'Post not found' ? 404 : 500,
            headers: { 
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            body: JSON.stringify({ 
                error: error.message || "Internal Server Error" 
            })
        };
    }
};