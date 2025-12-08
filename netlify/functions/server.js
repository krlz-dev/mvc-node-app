const serverless = require('serverless-http');
const app = require('../../app');

const handler = serverless(app);

module.exports.handler = async (event, context) => {
  // Ensure the app doesn't try to listen on a port
  return await handler(event, context);
};
