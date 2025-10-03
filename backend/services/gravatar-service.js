const crypto = require('crypto');

const getGravatarUrl = (email) => {
    const trimmedEmail = email.trim().toLowerCase();
    const hash = crypto.createHash('sha256').update(trimmedEmail).digest('hex');
    return `https://www.gravatar.com/avatar/${hash}?s=32&d=identicon`;
}

module.exports = getGravatarUrl;