const { handleSubscriptionUpdate } = require('./src/functions/subscription');
const { unmarshall } = require("@aws-sdk/util-dynamodb");

module.exports.handler = async (event) => {
  console.log('Processing User Stream Batch:', JSON.stringify(event, null, 2));

  await Promise.all(event.Records.map(async (record) => {
    try {
      if (record.eventName === 'REMOVE') return;

      const newImage = unmarshall(record.dynamodb.NewImage);
      const oldImage = record.dynamodb.OldImage ? unmarshall(record.dynamodb.OldImage) : {};

      if (!newImage.id || !newImage.fcmToken) {
        console.log(`Skipping record ${newImage.id}: Missing ID or FCM Token`);
        return;
      }

      const tokenChanged = newImage.fcmToken !== oldImage.fcmToken;
      
      const newPrefStr = JSON.stringify((newImage.preferences || []).sort());
      const oldPrefStr = JSON.stringify((oldImage.preferences || []).sort());
      const preferencesChanged = newPrefStr !== oldPrefStr;

      const shouldProcess = record.eventName === 'INSERT' || tokenChanged || preferencesChanged;

      if (!shouldProcess) {
        console.log(`Skipping record ${newImage.id}: No relevant changes detected (Loop prevention).`);
        return;
      }

      console.log(`Updating subscription for user ${newImage.id}. Changes detected.`);
      await handleSubscriptionUpdate(newImage);

    } catch (error) {
      console.error(`Error processing record ${record.eventID}:`, error);
    }
  }));
};