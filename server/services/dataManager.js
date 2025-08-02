const fs = require('fs-extra');
const path = require('path');
const logger = require('../utils/logger');

const DATA_DIR = process.env.DATA_DIR || './data';
const MAPPING_FILE = path.join(DATA_DIR, 'mapping.json');
const LOGS_FILE = path.join(DATA_DIR, 'logs.json');

const initializeDataFiles = () => {
  try {
    if (!fs.existsSync(MAPPING_FILE)) {
      fs.writeJsonSync(MAPPING_FILE, {
        mappings: {},
        lastUpdated: new Date().toISOString()
      });
      logger.info('Created new mapping file');
    }

    if (!fs.existsSync(LOGS_FILE)) {
      fs.writeJsonSync(LOGS_FILE, {
        logs: [],
        lastUpdated: new Date().toISOString()
      });
      logger.info('Created new logs file');
    }
  } catch (error) {
    logger.error('Error initializing data files:', error);
    throw error;
  }
};

const setupDataDirectory = () => {
  try {
    fs.ensureDirSync(DATA_DIR);
    initializeDataFiles();
    
    if (!fs.existsSync(MAPPING_FILE)) {
      fs.writeJsonSync(MAPPING_FILE, {
        mappings: {},
        lastUpdated: new Date().toISOString()
      });
      logger.info('Force created mapping file');
    }
    
    if (!fs.existsSync(LOGS_FILE)) {
      fs.writeJsonSync(LOGS_FILE, {
        logs: [],
        lastUpdated: new Date().toISOString()
      });
      logger.info('Force created logs file');
    }
    
    logger.info(`Data directory setup complete: ${DATA_DIR}`);
  } catch (error) {
    logger.error('Error setting up data directory:', error);
    throw error;
  }
};

const getMappings = () => {
  try {
    const data = fs.readJsonSync(MAPPING_FILE);
    return data.mappings || {};
  } catch (error) {
    logger.error('Error reading mappings:', error);
    return {};
  }
};

const getMapping = (userId) => {
  try {
    const mappings = getMappings();
    return mappings[userId.toString()] || null;
  } catch (error) {
    logger.error(`Error getting mapping for user ${userId}:`, error);
    return null;
  }
};

const setMapping = (userId, chatId) => {
  try {
    const data = fs.readJsonSync(MAPPING_FILE);
    data.mappings[userId.toString()] = chatId.toString();
    data.lastUpdated = new Date().toISOString();
    fs.writeJsonSync(MAPPING_FILE, data, { spaces: 2 });
    logger.info(`Updated mapping: ${userId} -> ${chatId}`);
    return true;
  } catch (error) {
    logger.error(`Error setting mapping for user ${userId}:`, error);
    return false;
  }
};

const removeMapping = (userId) => {
  try {
    const data = fs.readJsonSync(MAPPING_FILE);
    if (data.mappings[userId.toString()]) {
      delete data.mappings[userId.toString()];
      data.lastUpdated = new Date().toISOString();
      fs.writeJsonSync(MAPPING_FILE, data, { spaces: 2 });
      logger.info(`Removed mapping for user ${userId}`);
      return true;
    }
    return false;
  } catch (error) {
    logger.error(`Error removing mapping for user ${userId}:`, error);
    return false;
  }
};

const addLog = (logEntry) => {
  try {
    const data = fs.readJsonSync(LOGS_FILE);
    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...logEntry
    };
    
    data.logs.unshift(newLog);
    
    if (data.logs.length > 1000) {
      data.logs = data.logs.slice(0, 1000);
    }
    
    data.lastUpdated = new Date().toISOString();
    fs.writeJsonSync(LOGS_FILE, data, { spaces: 2 });
    
    return newLog;
  } catch (error) {
    logger.error('Error adding log entry:', error);
    return null;
  }
};

const getLogs = (page = 1, limit = 50) => {
  try {
    const data = fs.readJsonSync(LOGS_FILE);
    const logs = data.logs || [];
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return {
      logs: logs.slice(startIndex, endIndex),
      total: logs.length,
      page,
      limit,
      totalPages: Math.ceil(logs.length / limit)
    };
  } catch (error) {
    logger.error('Error reading logs:', error);
    return { logs: [], total: 0, page, limit, totalPages: 0 };
  }
};

const clearLogs = () => {
  try {
    const data = fs.readJsonSync(LOGS_FILE);
    data.logs = [];
    data.lastUpdated = new Date().toISOString();
    fs.writeJsonSync(LOGS_FILE, data, { spaces: 2 });
    logger.info('Cleared all logs');
    return true;
  } catch (error) {
    logger.error('Error clearing logs:', error);
    return false;
  }
};

module.exports = {
  setupDataDirectory,
  removeMapping,
  getMappings,
  getMapping,
  setMapping,
  clearLogs,
  getLogs,
  addLog,
}; 