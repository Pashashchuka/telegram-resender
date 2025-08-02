const express = require('express');
const { 
  getMappings, 
  getMapping, 
  setMapping, 
  removeMapping, 
  getLogs, 
  clearLogs 
} = require('../services/dataManager');
const logger = require('../utils/logger');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'telegram-resender-api'
  });
});

router.get('/mappings', (req, res) => {
  try {
    const mappings = getMappings();
    res.json({ 
      success: true, 
      data: mappings,
      count: Object.keys(mappings).length
    });
  } catch (error) {
    logger.error('Error getting mappings:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get mappings' 
    });
  }
});

router.get('/mappings/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const mapping = getMapping(userId);
    
    if (mapping) {
      res.json({ 
        success: true, 
        data: { userId, chatId: mapping }
      });
    } else {
      res.status(404).json({ 
        success: false, 
        error: 'Mapping not found' 
      });
    }
  } catch (error) {
    logger.error(`Error getting mapping for user ${req.params.userId}:`, error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get mapping' 
    });
  }
});

router.post('/mappings', (req, res) => {
  try {
    const { userId, chatId } = req.body;
    
    if (!userId || !chatId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId and chatId are required' 
      });
    }

    const success = setMapping(userId, chatId);
    
    if (success) {
      logger.info(`Mapping created/updated: ${userId} -> ${chatId}`);
      res.json({ 
        success: true, 
        message: 'Mapping created/updated successfully',
        data: { userId, chatId }
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: 'Failed to create/update mapping' 
      });
    }
  } catch (error) {
    logger.error('Error creating/updating mapping:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create/update mapping' 
    });
  }
});

router.put('/mappings/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { chatId } = req.body;
    
    if (!chatId) {
      return res.status(400).json({ 
        success: false, 
        error: 'chatId is required' 
      });
    }

    const success = setMapping(userId, chatId);
    
    if (success) {
      logger.info(`Mapping updated: ${userId} -> ${chatId}`);
      res.json({ 
        success: true, 
        message: 'Mapping updated successfully',
        data: { userId, chatId }
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: 'Failed to update mapping' 
      });
    }
  } catch (error) {
    logger.error(`Error updating mapping for user ${req.params.userId}:`, error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update mapping' 
    });
  }
});

router.delete('/mappings/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const success = removeMapping(userId);
    
    if (success) {
      logger.info(`Mapping deleted: ${userId}`);
      res.json({ 
        success: true, 
        message: 'Mapping deleted successfully' 
      });
    } else {
      res.status(404).json({ 
        success: false, 
        error: 'Mapping not found' 
      });
    }
  } catch (error) {
    logger.error(`Error deleting mapping for user ${req.params.userId}:`, error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete mapping' 
    });
  }
});

router.get('/logs', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    
    const logsData = getLogs(page, limit);
    res.json({ 
      success: true, 
      data: logsData
    });
  } catch (error) {
    logger.error('Error getting logs:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get logs' 
    });
  }
});

router.delete('/logs', (req, res) => {
  try {
    const success = clearLogs();
    
    if (success) {
      logger.info(`Logs cleared`);
      res.json({ 
        success: true, 
        message: 'Logs cleared successfully' 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: 'Failed to clear logs' 
      });
    }
  } catch (error) {
    logger.error('Error clearing logs:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to clear logs' 
    });
  }
});

router.get('/bot/info', (req, res) => {
  try {
    res.json({ 
      success: true, 
      data: {
        name: '@MikoResenderBot',
        status: 'active',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error getting bot info:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get bot info' 
    });
  }
});

module.exports = router; 