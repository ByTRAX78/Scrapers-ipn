const fs = require('fs');
const path = require('path');
const AWS = require('aws-sdk');
const { ENV, S3_BUCKET_NAME, SQS_QUEUE_URL, AWS_REGION, FINAL_JSON_FILE } = require('./constants');

AWS.config.update({ region: AWS_REGION });
const s3 = new AWS.S3();
const sqs = new AWS.SQS();

const saveMedia = async (stream, folder, filename, contentType) => {
    if (ENV === 'local') {
        if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
        const fullPath = path.join(folder, filename);
        const writer = fs.createWriteStream(fullPath);
        stream.pipe(writer);
        return new Promise((resolve, reject) => {
            writer.on('finish', () => resolve(fullPath));
            writer.on('error', reject);
        });
    } else {
        const params = {
            Bucket: S3_BUCKET_NAME,
            Key: `public/${filename}`,
            Body: stream,
            ContentType: contentType || 'image/jpeg'
        };
        await s3.upload(params).promise();
        return filename; 
    }
};

const sendData = async (data) => {
    if (ENV === 'local') {
        fs.writeFileSync(FINAL_JSON_FILE, JSON.stringify(data, null, 2));
        return `Datos guardados localmente en ${FINAL_JSON_FILE}`;
    } else {
        const entries = data.map(item => ({
            Id: item.id,
            MessageBody: JSON.stringify(item)
        }));

        const batchSize = 10;
        for (let i = 0; i < entries.length; i += batchSize) {
            const batch = entries.slice(i, i + batchSize);
            await sqs.sendMessageBatch({
                QueueUrl: SQS_QUEUE_URL,
                Entries: batch
            }).promise();
        }
        return `Enviados ${data.length} mensajes a SQS`;
    }
};

module.exports = { saveMedia, sendData };