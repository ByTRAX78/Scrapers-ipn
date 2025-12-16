module.exports = {
    ENV: process.env.ENV || 'local',
    AWS_REGION: process.env.AWS_REGION || 'us-east-2',
    TABLE_NAME: process.env.DYNAMODB_TABLE_NAME,
    S3_BUCKET: process.env.S3_BUCKET_NAME,
};