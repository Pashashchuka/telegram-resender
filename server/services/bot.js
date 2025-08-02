const { getMapping, addLog } = require('./dataManager');
const logger = require('../utils/logger');
const fs = require('fs-extra');
const path = require('path');

const PROCESSED_MESSAGES_FILE = path.join(__dirname, '../data/processed_messages.json');

let processedMessages = new Set();
const loadProcessedMessages = () => {
  try {
    if (fs.existsSync(PROCESSED_MESSAGES_FILE)) {
      const data = fs.readJsonSync(PROCESSED_MESSAGES_FILE);
      processedMessages = new Set(data.messages || []);
      logger.info(`Loaded ${processedMessages.size} processed messages from file`);
    }
  } catch (error) {
    logger.error('Error loading processed messages:', error);
    processedMessages = new Set();
  }
};

const saveProcessedMessages = () => {
  try {
    const data = {
      messages: Array.from(processedMessages),
      lastUpdated: new Date().toISOString()
    };
    fs.writeJsonSync(PROCESSED_MESSAGES_FILE, data, { spaces: 2 });
  } catch (error) {
    logger.error('Error saving processed messages:', error);
  }
};

loadProcessedMessages();

const setupBot = (bot) => {
  logger.info('Setting up Telegram bot...');

  bot.on('message', async (msg) => {
    try {
      const userId = msg.from.id;
      const chatId = msg.chat.id;
      const messageId = msg.message_id;
      const date = msg.date;
      const text = msg.text || '';
      
      const updateId = msg.update_id || 0;
      
      const messageKey = `${userId}_${chatId}_${messageId}_${date}_${updateId}_${text.substring(0, 50)}`;
      
      if (processedMessages.has(messageKey)) {
        logger.info(`Skipping duplicate message: ${messageKey}`);
        return;
      }
      
      processedMessages.add(messageKey);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (processedMessages.size > 500) {
        const messagesArray = Array.from(processedMessages);
        processedMessages = new Set(messagesArray.slice(-500));
      }
      
      saveProcessedMessages();
      
      const messageType = getMessageType(msg);
      
      logger.info(`Processing ${messageType} from user ${userId} in chat ${chatId} (update_id: ${updateId}): "${text.substring(0, 30)}..."`);

      const targetChatId = getMapping(userId);
      
      if (!targetChatId) {
        logger.warn(`No mapping found for user ${userId}`);
        return;
      }

      const forwardedMessage = await forwardMessage(bot, msg, targetChatId, messageType);
      
      if (forwardedMessage) {
        addLog({
          type: 'message_forwarded',
          userId,
          userChatId: chatId,
          targetChatId,
          messageType,
          messageId: msg.message_id,
          updateId: updateId,
          forwardedMessageId: forwardedMessage.message_id,
          userInfo: {
            username: msg.from.username,
            firstName: msg.from.first_name,
            lastName: msg.from.last_name
          }
        });
        
        logger.info(`Successfully forwarded ${messageType} from user ${userId} to chat ${targetChatId}`);
      }
    } catch (error) {
      logger.error('Error handling message:', error);
    }
  });

  bot.on('edited_message', async (msg) => {
    try {
      const userId = msg.from.id;
      const messageId = msg.message_id;
      const date = msg.edit_date || msg.date;
      
      const messageKey = `edited_${userId}_${messageId}_${date}`;
      
      if (processedMessages.has(messageKey)) {
        logger.debug(`Skipping duplicate edited message: ${messageKey}`);
        return;
      }
      
      processedMessages.add(messageKey);
      
      const targetChatId = getMapping(userId);
      
      if (!targetChatId) {
        return;
      }

      const messageType = getMessageType(msg);
      const editedMessage = await forwardMessage(bot, msg, targetChatId, messageType);
      
      if (editedMessage) {
        addLog({
          type: 'message_edited',
          userId,
          targetChatId,
          messageType,
          originalMessageId: msg.message_id,
          newMessageId: editedMessage.message_id,
          userInfo: {
            username: msg.from.username,
            firstName: msg.from.first_name,
            lastName: msg.from.last_name
          }
        });
        
        logger.info(`Handled edited ${messageType} from user ${userId}`);
      }
    } catch (error) {
      logger.error('Error handling edited message:', error);
    }
  });

  bot.on('callback_query', async (callbackQuery) => {
    try {
      const userId = callbackQuery.from.id;
      const callbackId = callbackQuery.id;
      
      const callbackKey = `callback_${userId}_${callbackId}`;
      
      if (processedMessages.has(callbackKey)) {
        logger.debug(`Skipping duplicate callback: ${callbackKey}`);
        return;
      }
      
      processedMessages.add(callbackKey);
      
      const targetChatId = getMapping(userId);
      
      if (!targetChatId) {
        return;
      }

      await bot.sendMessage(targetChatId, `Callback: ${callbackQuery.data}`);
      
      addLog({
        type: 'callback_query',
        userId,
        targetChatId,
        callbackData: callbackQuery.data,
        userInfo: {
          username: callbackQuery.from.username,
          firstName: callbackQuery.from.first_name,
          lastName: callbackQuery.from.last_name
        }
      });
      
      logger.info(`Handled callback query from user ${userId}`);
    } catch (error) {
      logger.error('Error handling callback query:', error);
    }
  });

  bot.on('error', (error) => {
    logger.error('Bot error:', error);
  });

  bot.on('polling_error', (error) => {
    logger.error('Polling error:', error);
  });

  process.on('SIGINT', () => {
    saveProcessedMessages();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    saveProcessedMessages();
    process.exit(0);
  });

  logger.info('Telegram bot setup complete');
};

const getMessageType = (msg) => {
  const messageKeys = Object.keys(msg).filter(key => 
    ['text', 'photo', 'video', 'audio', 'voice', 'document', 'sticker', 'animation', 'contact', 'location', 'venue', 'poll', 'dice'].includes(key)
  );
  
  logger.debug(`Message keys: ${messageKeys.join(', ')}`);
  
  if (msg.text) return 'text';
  if (msg.photo && Array.isArray(msg.photo) && msg.photo.length > 0) return 'photo';
  if (msg.video) return 'video';
  if (msg.audio) return 'audio';
  if (msg.voice) return 'voice';
  if (msg.document) return 'document';
  if (msg.sticker) return 'sticker';
  if (msg.animation) return 'animation';
  if (msg.contact) return 'contact';
  if (msg.location) return 'location';
  if (msg.venue) return 'venue';
  if (msg.poll) return 'poll';
  if (msg.dice) return 'dice';
  
  logger.warn(`Unknown message type. Message structure:`, JSON.stringify(msg, null, 2));
  return 'unknown';
};

const forwardMessage = async (bot, msg, targetChatId, messageType) => {
  try {
    switch (messageType) {
      case 'text':
        return await bot.sendMessage(targetChatId, msg.text, {
          parse_mode: 'HTML',
          disable_web_page_preview: false
        });
        
      case 'photo':
        const photo = msg.photo[msg.photo.length - 1];
        return await bot.sendPhoto(targetChatId, photo.file_id, {
          caption: msg.caption,
          parse_mode: 'HTML'
        });
        
      case 'video':
        return await bot.sendVideo(targetChatId, msg.video.file_id, {
          caption: msg.caption,
          parse_mode: 'HTML'
        });
        
      case 'audio':
        return await bot.sendAudio(targetChatId, msg.audio.file_id, {
          caption: msg.caption,
          parse_mode: 'HTML'
        });
        
      case 'voice':
        return await bot.sendVoice(targetChatId, msg.voice.file_id, {
          caption: msg.caption
        });
        
      case 'document':
        return await bot.sendDocument(targetChatId, msg.document.file_id, {
          caption: msg.caption,
          parse_mode: 'HTML'
        });
        
      case 'sticker':
        return await bot.sendSticker(targetChatId, msg.sticker.file_id);
        
      case 'animation':
        return await bot.sendAnimation(targetChatId, msg.animation.file_id, {
          caption: msg.caption,
          parse_mode: 'HTML'
        });
        
      case 'contact':
        return await bot.sendContact(targetChatId, msg.contact.phone_number, msg.contact.first_name, {
          last_name: msg.contact.last_name,
          vcard: msg.contact.vcard
        });
        
      case 'location':
        return await bot.sendLocation(targetChatId, msg.location.latitude, msg.location.longitude, {
          live_period: msg.location.live_period,
          heading: msg.location.heading,
          proximity_alert_radius: msg.location.proximity_alert_radius
        });
        
      case 'venue':
        return await bot.sendVenue(targetChatId, msg.venue.location.latitude, msg.venue.location.longitude, 
          msg.venue.title, msg.venue.address, {
            foursquare_id: msg.venue.foursquare_id,
            foursquare_type: msg.venue.foursquare_type,
            google_place_id: msg.venue.google_place_id,
            google_place_type: msg.venue.google_place_type
          });
        
      case 'poll':
        return await bot.sendPoll(targetChatId, msg.poll.question, msg.poll.options.map(opt => opt.text), {
          is_anonymous: msg.poll.is_anonymous,
          type: msg.poll.type,
          allows_multiple_answers: msg.poll.allows_multiple_answers,
          correct_option_id: msg.poll.correct_option_id,
          explanation: msg.poll.explanation,
          explanation_entities: msg.poll.explanation_entities,
          open_period: msg.poll.open_period,
          close_date: msg.poll.close_date,
          is_closed: msg.poll.is_closed
        });
        
      case 'dice':
        return await bot.sendDice(targetChatId, {
          emoji: msg.dice.emoji
        });
        
      default:
        if (msg.text) {
          return await bot.sendMessage(targetChatId, msg.text, {
            parse_mode: 'HTML',
            disable_web_page_preview: false
          });
        } else {
          const description = `Received message with type: ${messageType}`;
          return await bot.sendMessage(targetChatId, description);
        }
    }
  } catch (error) {
    logger.error(`Error forwarding ${messageType} message:`, error);
    return null;
  }
};

module.exports = {
  setupBot
}; 