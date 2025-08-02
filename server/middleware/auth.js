const logger = require('../utils/logger');

const basicAuth = (req, res, next) => {
  if (req.path === '/health') {
    return next();
  }

  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    logger.warn('Unauthorized access attempt - missing or invalid auth header');
    res.setHeader('WWW-Authenticate', 'Basic realm="Admin Panel"');
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const credentials = Buffer.from(authHeader.split(' ')[1], 'base64').toString();
    const [username, password] = credentials.split(':');

    const expectedUsername = process.env.ADMIN_USERNAME;
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (username === expectedUsername && password === expectedPassword) {
      req.user = { username };
      logger.debug(`Successful authentication for user: ${username}`);
      next();
    } else {
      logger.warn(`Failed authentication attempt for user: ${username}`);
      res.setHeader('WWW-Authenticate', 'Basic realm="Admin Panel"');
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    logger.error('Authentication error:', error);
    res.setHeader('WWW-Authenticate', 'Basic realm="Admin Panel"');
    res.status(401).json({ error: 'Authentication failed' });
  }
};

module.exports = basicAuth; 