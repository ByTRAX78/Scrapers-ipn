const crypto = require('crypto');
const { dynamoDb } = require('./utils/aws_clients');
const { TABLE_NAME, TABLE_NAME_POSTTAG } = require('./utils/constants');
const { getImageBuffer, agentValidation, agentDescription, agentTitle, agentTagsAndDates, agentRelevance } = require('./functions/gemini_agents');

const checkPostExists = async (externalPostId) => {
    if (!externalPostId) return false;

    const params = {
        TableName: TABLE_NAME,
        FilterExpression: "post_id = :pid",
        ExpressionAttributeValues: {
            ":pid": externalPostId
        },
        ProjectionExpression: "id"
    };

    const result = await dynamoDb.scan(params).promise();
    return result.Count > 0;
};

const processRecords = async (records) => {
    for (const record of records) {
        try {
            const post = typeof record.body === 'string' ? JSON.parse(record.body) : record.body;
            
            if (post.post_id) {
                const exists = await checkPostExists(post.post_id);
                if (exists) {
                    console.log(`⚠️ SKIP: El post ${post.post_id} ya existe en la BD.`);
                    continue;
                }
            }

            let imageBuffer = null;
            if (post.images && post.images.length > 0) {
                imageBuffer = await getImageBuffer(post.images[0]);
            }

            const isSafe = await agentValidation(post.description || post.title, imageBuffer);
            if (!isSafe) {
                console.log(`⛔ UNSAFE content blocked: ${post.id}`);
                continue; 
            }

            const contextText = (post.title || "") + " " + (post.description || "");
            const isRelevant = await agentRelevance(contextText, imageBuffer);
            
            if (!isRelevant) {
                console.log(`📉 IRRELEVANT content skipped: ${post.id}`);
                continue;
            }

            const finalDesc = await agentDescription(post.description, imageBuffer, post.title);
            const fullContext = (post.title || "") + " " + (finalDesc || "") + " " + (post.description || "");
            const uniqueTitle = await agentTitle(fullContext, imageBuffer);

            let rawDate = null;
            if (post.dates && post.dates.length > 0) {
                rawDate = post.dates[0];
            }
            
            const metadata = await agentTagsAndDates(
                uniqueTitle + " " + finalDesc, 
                imageBuffer, 
                rawDate 
            );

            const finalDates = [metadata.date];
            
            const finalPost = {
                ...post,
                title: uniqueTitle,
                description: finalDesc,
                tags: [metadata.tag],
                dates: finalDates,
                updatedAt: new Date().toISOString()
            };

            await dynamoDb.put({
                TableName: TABLE_NAME,
                Item: finalPost
            }).promise();
            
            
            const postTagItem = {
                id: crypto.randomUUID(),
                tagName: metadata.tag,
                postId: finalPost.id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                __typename: "PostTag"
            };

            await dynamoDb.put({
                TableName: TABLE_NAME_POSTTAG,
                Item: postTagItem
            }).promise();

            console.log(`✅ Processed & Saved (Dual Write): ${post.id} | Title: ${uniqueTitle} | Tag: ${metadata.tag}`);

        } catch (error) {
            console.error("Error processing record", error);
        }
    }
};

module.exports = { processRecords };