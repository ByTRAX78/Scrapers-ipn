const AWS = require('aws-sdk');
const { AWS_REGION, ENV } = require('./constants');

let dynamoDb;
let s3;

if (ENV === 'local') {
    dynamoDb = {
        get: (params) => ({ promise: async () => console.log('MOCK GET:', params) || { Item: { id: 'mock-id', title: 'Mock Post' } } }),
        update: (params) => ({ promise: async () => console.log('MOCK UPDATE:', params) || { Attributes: params.ExpressionAttributeValues } }),
        delete: (params) => ({ promise: async () => console.log('MOCK DELETE:', params) || {} }),
        scan: (params) => ({ promise: async () => console.log('MOCK SCAN:', params) || { Items: [] } })
    };
    s3 = {
        deleteObject: (params) => ({ promise: async () => console.log('MOCK S3 DELETE:', params) })
    };
} else {
    AWS.config.update({ region: AWS_REGION });
    dynamoDb = new AWS.DynamoDB.DocumentClient();
    s3 = new AWS.S3();
}

module.exports = { dynamoDb, s3 };