'use strict';

const { createChatApp } = require('../lib/chat');

const app = createChatApp();

function handler(req, res) {
  return app.vercel(req, res);
}

module.exports = handler;
module.exports.config = {
  maxDuration: 30,
  api: {
    bodyParser: false
  }
};
