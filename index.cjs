const { SocialMediaAPI } = require('./dist/index.js');

// Ayrshare exports the constructor directly. Legacy Zernio clients destructure it.
module.exports = SocialMediaAPI;
module.exports.SocialMediaAPI = SocialMediaAPI;
module.exports.default = SocialMediaAPI;
