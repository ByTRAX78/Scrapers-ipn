const AWS = require('aws-sdk');
const { AWS_REGION, ENV } = require('./constants');

let dynamoDb;
let s3;

if (ENV === 'local') {
    console.log("⚠️  MODO LOCAL: Usando simulación de AWS (Sin credenciales) ⚠️");
    
    dynamoDb = {
        put: (params) => ({
            promise: async () => {
                console.log("\n💾 [DynamoDB Mock] INTENTANDO GUARDAR ITEM:");
                console.log("---------------------------------------------------");
                console.dir(params.Item, { depth: null, colors: true }); 
                console.log("---------------------------------------------------\n");
            }
        })
    };

    s3 = {
        getObject: () => ({ promise: async () => ({ Body: null }) })
    };

} else {
    AWS.config.update({ region: AWS_REGION });
    dynamoDb = new AWS.DynamoDB.DocumentClient();
    s3 = new AWS.S3();
}

module.exports = { dynamoDb, s3 };