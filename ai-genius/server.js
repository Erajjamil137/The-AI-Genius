'use strict';

const app = require('./src/app');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀  AI-Genius server running on port ${PORT} [${process.env.NODE_ENV}]`);
});
