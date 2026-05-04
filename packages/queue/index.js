const amqp = require('amqplib');

let connection;
let channel;

const connectQueue = async () => {
  try {
    const rabbitmqURL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
    connection = await amqp.connect(rabbitmqURL);
    channel = await connection.createChannel();

    console.log('✅ RabbitMQ connected successfully');
    return channel;
  } catch (error) {
    console.error('❌ RabbitMQ connection failed:', error.message);
    setTimeout(connectQueue, 5000); // Retry after 5 seconds
  }
};

const getChannel = () => {
  if (!channel) {
    throw new Error('Channel not initialized. Call connectQueue first.');
  }
  return channel;
};

const publishEvent = async (eventName, data) => {
  try {
    const ch = getChannel();
    const exchange = 'jnanagni-events';
    
    await ch.assertExchange(exchange, 'topic', { durable: true });
    await ch.publish(
      exchange,
      eventName,
      Buffer.from(JSON.stringify(data)),
      { persistent: true }
    );

    console.log(`📤 Event published: ${eventName}`);
  } catch (error) {
    console.error('❌ Failed to publish event:', error);
  }
};

const subscribeEvent = async (eventName, handler) => {
  try {
    const ch = getChannel();
    const exchange = 'jnanagni-events';
    const queueName = `${eventName}-queue`;

    await ch.assertExchange(exchange, 'topic', { durable: true });
    const q = await ch.assertQueue(queueName, { durable: true });
    await ch.bindQueue(q.queue, exchange, eventName);

    ch.consume(q.queue, (msg) => {
      if (msg) {
        try {
          const data = JSON.parse(msg.content.toString());
          handler(data).then(() => {
            ch.ack(msg);
          }).catch((err) => {
            console.error('Handler error:', err);
            ch.nack(msg, false, true); // Requeue
          });
        } catch (error) {
          console.error('Message parsing error:', error);
          ch.ack(msg); // Discard malformed message
        }
      }
    });

    console.log(`📥 Subscribed to: ${eventName}`);
  } catch (error) {
    console.error('❌ Failed to subscribe:', error);
  }
};

const closeConnection = async () => {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
    console.log('✅ RabbitMQ connection closed');
  } catch (error) {
    console.error('Error closing connection:', error);
  }
};

module.exports = {
  connectQueue,
  getChannel,
  publishEvent,
  subscribeEvent,
  closeConnection,
};
