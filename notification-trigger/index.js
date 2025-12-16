const { processStreamRecord } = require('./src/functions/notify');

module.exports.handler = async (event) => {
  console.log('Processing DynamoDB Stream Batch:', JSON.stringify(event, null, 2));

  await Promise.all(event.Records.map(async (record) => {
    try {
      await processStreamRecord(record);
    } catch (error) {
      console.error(`Error processing record ${record.eventID}:`, error);
    }
  }));
};