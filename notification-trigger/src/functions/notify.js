const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand, BatchWriteCommand } = require("@aws-sdk/lib-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");
const { TOPIC_ARN, USER_TABLE_NAME, NOTIFICATIONS_TABLE_NAME } = require("../utils/constants");
const crypto = require("crypto");

const snsClient = new SNSClient({});
const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);

const processStreamRecord = async (record) => {
  if (record.eventName !== 'INSERT') return;

  const newPost = unmarshall(record.dynamodb.NewImage);
  
  let category = 'General';
  
  if (newPost.category) {
    category = newPost.category;
  } else if (newPost.tags && Array.isArray(newPost.tags) && newPost.tags.length > 0) {
    category = newPost.tags[0]; 
  }

  const title = newPost.title || 'Nuevo Aviso';
  const postId = newPost.id;
  
  const contentText = newPost.description || newPost.content || "Revisa la app para más detalles";
  const bodyPreview = contentText.length > 100 ? contentText.substring(0, 100) + "..." : contentText;

  console.log(`Processing Post: ${postId} [${category}]`);

  const fcmPayload = {
    notification: {
      title: title, 
      body: bodyPreview 
    },
    data: {
      postId: postId,
      click_action: "FLUTTER_NOTIFICATION_CLICK",
      category: category
    }
  };

  const snsParams = {
    TopicArn: TOPIC_ARN,
    Message: JSON.stringify({ 
      default: `${title} - ${category}`, 
      GCM: JSON.stringify(fcmPayload) 
    }), 
    MessageStructure: 'json',
    MessageAttributes: {
      category: { DataType: 'String', StringValue: category }
    }
  };

  try {
    await snsClient.send(new PublishCommand(snsParams));
    console.log(`✅ SNS Push sent successfully for category: ${category}`);
  } catch (err) {
    console.error("❌ Error sending SNS:", err);
  }

  try {
    await distributeNotificationsToUsers(category, title, bodyPreview, postId);
  } catch (err) {
    console.error("❌ Error distributing notifications to DB:", err);
  }
};

async function distributeNotificationsToUsers(category, title, body, relatedPostId) {
  const scanParams = {
    TableName: USER_TABLE_NAME,
    FilterExpression: "contains(preferences, :cat)",
    ExpressionAttributeValues: {
      ":cat": category
    },
    ProjectionExpression: "id"
  };

  let users = [];
  let items;
  
  try {
    do {
      items = await docClient.send(new ScanCommand(scanParams));
      if (items.Items) {
        users = users.concat(items.Items);
      }
      scanParams.ExclusiveStartKey = items.LastEvaluatedKey;
    } while (items.LastEvaluatedKey);
  } catch (err) {
    console.error("Error scanning users:", err);
    return; 
  }

  console.log(`Found ${users.length} users interested in '${category}'`);

  if (users.length === 0) return;

  const now = new Date().toISOString();
  const allPutRequests = users.map(user => ({
    PutRequest: {
      Item: {
        id: crypto.randomUUID(),
        userId: user.id,
        title: title,
        body: body,
        relatedPostId: relatedPostId,
        isRead: false,
        type: "POST_ALERT",
        createdAt: now,
        updatedAt: now,
        __typename: "Notifications"
      }
    }
  }));

  const chunkSize = 25;
  for (let i = 0; i < allPutRequests.length; i += chunkSize) {
    const chunk = allPutRequests.slice(i, i + chunkSize);
    
    try {
      await docClient.send(new BatchWriteCommand({
        RequestItems: {
          [NOTIFICATIONS_TABLE_NAME]: chunk
        }
      }));
      console.log(`Saved batch of ${chunk.length} notifications`);
    } catch (err) {
      console.error(`Error saving batch ${i}:`, err);
    }
  }
}

module.exports = { processStreamRecord };