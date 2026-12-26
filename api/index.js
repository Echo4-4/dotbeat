// Vercel runs this file for every /api request (see vercel.json). It hands over to the Express app in server/.
// Vercel sits in front as one proxy, so rate limits need this to see each visitor's own address.
process.env.TRUST_PROXY ||= '1';
module.exports = require('../server/dist/app').app;
