module.exports = {
    ENV: process.env.ENV || 'local',
    AWS_REGION: process.env.AWS_REGION || 'us-east-2',
    TABLE_NAME: process.env.DYNAMODB_TABLE_NAME,
    TABLE_NAME_POSTTAG: process.env.DYNAMODB_TABLE_NAME_POSTTAG,
    S3_BUCKET: process.env.S3_BUCKET_NAME,
    GEMINI_KEY: process.env.GEMINI_API_KEY 
};