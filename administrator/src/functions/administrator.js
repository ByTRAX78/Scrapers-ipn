const { dynamoDb, s3 } = require('../utils/aws_clients');
const { TABLE_NAME, S3_BUCKET } = require('../utils/constants');

const getPost = async (postId) => {
    if (!postId) throw new Error('Missing postId');
    
    const params = {
        TableName: TABLE_NAME,
        Key: { id: postId }
    };

    const result = await dynamoDb.get(params).promise();
    if (!result.Item) throw new Error('Post not found');
    
    return result.Item;
};

const updatePost = async (postId, updates) => {
    if (!postId) throw new Error('Missing postId');
    if (!updates || Object.keys(updates).length === 0) throw new Error('No updates provided');

    delete updates.id;
    delete updates.createdAt;

    updates.updatedAt = new Date().toISOString();

    let updateExpression = 'set';
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    Object.keys(updates).forEach((key, index) => {
        const attrKey = `#attr${index}`;
        const valKey = `:val${index}`;
        
        updateExpression += ` ${attrKey} = ${valKey},`;
        expressionAttributeNames[attrKey] = key;
        expressionAttributeValues[valKey] = updates[key];
    });

    updateExpression = updateExpression.slice(0, -1);

    const params = {
        TableName: TABLE_NAME,
        Key: { id: postId },
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW'
    };

    const result = await dynamoDb.update(params).promise();
    return result.Attributes;
};

const deletePost = async (postId) => {
    if (!postId) throw new Error('Missing postId');

    const post = await getPost(postId).catch(() => null);
    
    const dbParams = {
        TableName: TABLE_NAME,
        Key: { id: postId }
    };
    await dynamoDb.delete(dbParams).promise();

    if (post && post.images && post.images.length > 0) {
        try {
            const objects = post.images.map(imgName => {
                const key = imgName.split('/').pop(); 
                return { Key: `public/${key}` };
            });

            if (objects.length > 0) {
                 await s3.deleteObjects({
                    Bucket: S3_BUCKET,
                    Delete: { Objects: objects }
                }).promise();
            }
        } catch (e) {
            console.error("Error cleaning S3 images:", e);
        }
    }

    return { message: "Post deleted successfully", deletedId: postId };
};

module.exports = { getPost, updatePost, deletePost };