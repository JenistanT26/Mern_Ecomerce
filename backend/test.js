import crypto from 'crypto';

const bytes = crypto.randomBytes(20)
console.log(bytes.toString('hex'));
const token = bytes.toString('hex');
console.log("Original Token:",token);
const resetToken = crypto.createHash('sha256').update(token).digest('hex');
console.log("Token:",resetToken);
