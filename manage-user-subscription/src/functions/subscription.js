const { SNSClient, CreatePlatformEndpointCommand, SubscribeCommand, SetSubscriptionAttributesCommand } = require("@aws-sdk/client-sns");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { PLATFORM_APP_ARN, TOPIC_ARN, USER_TABLE_NAME } = require("../utils/constants");

const snsClient = new SNSClient({});
const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);

const handleSubscriptionUpdate = async (user) => {
  const userId = user.id;
  const fcmToken = user.fcmToken;
  const preferences = user.preferences || [];
  
  let endpointArn = user.snsEndpointsArn;
  let subscriptionArn = user.subscriptionArn;

  try {
    const createEndpointCmd = new CreatePlatformEndpointCommand({
      PlatformApplicationArn: PLATFORM_APP_ARN,
      Token: fcmToken,
      CustomUserData: userId,
      Attributes: {
        Enabled: 'true',
        Token: fcmToken 
      }
    });
    
    const endpointResponse = await snsClient.send(createEndpointCmd);
    endpointArn = endpointResponse.EndpointArn;


    const subscribeCmd = new SubscribeCommand({
      TopicArn: TOPIC_ARN,
      Protocol: 'application',
      Endpoint: endpointArn,
      ReturnSubscriptionArn: true
    });
    
    const subscribeResponse = await snsClient.send(subscribeCmd);
    subscriptionArn = subscribeResponse.SubscriptionArn;

    let filterPolicy;
    if (preferences && preferences.length > 0) {
      filterPolicy = { category: preferences };
    } else {
      filterPolicy = { category: ['__NO_MATCH__'] };
    }

    await snsClient.send(new SetSubscriptionAttributesCommand({
      SubscriptionArn: subscriptionArn,
      AttributeName: "FilterPolicy",
      AttributeValue: JSON.stringify(filterPolicy)
    }));

    if (user.snsEndpointsArn !== endpointArn || user.subscriptionArn !== subscriptionArn) {
        await docClient.send(new UpdateCommand({
        TableName: USER_TABLE_NAME,
        Key: { id: userId },
        UpdateExpression: "set snsEndpointsArn = :e, subscriptionArn = :s",
        ExpressionAttributeValues: {
            ":e": endpointArn,
            ":s": subscriptionArn
        }
        }));
        console.log(`Updated User ${userId} with new SNS ARNs`);
    }

    return { status: "success", endpointArn, subscriptionArn };

  } catch (error) {
    console.error(`Failed to manage subscription for user ${userId}:`, error);
    throw error;
  }
};

module.exports = { handleSubscriptionUpdate };