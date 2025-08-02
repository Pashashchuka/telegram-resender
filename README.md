# Telegram Resender Bot

Автоматический Telegram-бот для пересылки сообщений от пользователей в назначенные чаты с админ-панелью для управления.

## 🚀 Возможности

- **Автоматическая пересылка**: Любые сообщения от пользователей автоматически пересылаются в назначенные чаты
- **Поддержка всех типов сообщений**: Текст, фото, видео, аудио, документы, стикеры и многое другое
- **Админ-панель**: Веб-интерфейс для управления маппингами пользователей
- **Логирование**: Подробные логи всех пересланных сообщений
- **Безопасность**: Basic Authentication для админ-панели
- **Прозрачная пересылка**: Сообщения отображаются как обычные, а не пересланные

## 📋 Требования

- Node.js 16+ 
- npm или yarn
- Telegram Bot Token

## 🛠 Установка

1. **Клонируйте репозиторий:**
```bash
git clone <repository-url>
cd telegram-resender
```

2. **Установите зависимости:**
```bash
npm run install:all
```

3. **Настройте переменные окружения:**
```bash
cp env.example .env
```

Отредактируйте `.env` файл:
```env
# Telegram Bot Token
TELEGRAM_BOT_TOKEN=your-telegram-bot-token

# Server Configuration
PORT=3001
NODE_ENV=development

# Admin Panel Authentication
ADMIN_USERNAME=your-login
ADMIN_PASSWORD=your-password

# Webhook URL (если используете webhooks)
WEBHOOK_URL=https://your-domain.com/webhook

# Database/Storage
DATA_DIR=./data
```

## 🚀 Запуск

### Разработка
```bash
# Запуск сервера и клиента одновременно
npm run dev

# Или по отдельности:
npm run server:dev  # Сервер на порту 3001
npm run client:dev  # Клиент на порту 3000
```

### Продакшн
```bash
# Сборка клиента
npm run build

# Запуск сервера
npm start
```

## 📱 Использование

### 1. Настройка бота

1. Откройте админ-панель: `http://localhost:3000`
2. Войдите используя логин/пароль из `.env` файла
3. Перейдите в раздел "Mappings"
4. Добавьте маппинги: `user_id` → `chat_id`

### 2. Получение Chat ID

Для получения Chat ID целевого чата:

1. Добавьте бота в нужный чат
2. Отправьте любое сообщение в чат
3. Проверьте логи бота или используйте Bot API:
```bash
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates"
```

### 3. Тестирование

1. Отправьте сообщение боту от пользователя с настроенным маппингом
2. Проверьте, что сообщение появилось в целевом чате
3. Просмотрите логи в админ-панели

## 🏗 Архитектура

```
telegram-resender/
├── server/                # Backend (Node.js + Express)
│   ├── index.js           # Основной сервер
│   ├── services/          # Бизнес-логика
│   │   ├── bot.js         # Telegram бот
│   │   └── dataManager.js # Управление данными
│   ├── routes/            # API маршруты
│   ├── middleware/        # Middleware
│   └── utils/             # Утилиты
├── client/                # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── components/    # React компоненты
│   │   ├── pages/         # Страницы
│   │   ├── contexts/      # React контексты
│   │   └── lib/           # Утилиты
│   └── public/            # Статические файлы
└── data/                  # Данные (создается автоматически)
    ├── mapping.json       # Маппинги пользователей
    └── logs.json          # Логи сообщений
```

## 🔧 API Endpoints

### Аутентификация
Все endpoints требуют Basic Authentication (кроме `/health`)

### Mappings
- `GET /api/mappings` - Получить все маппинги
- `GET /api/mappings/:userId` - Получить маппинг пользователя
- `POST /api/mappings` - Создать маппинг
- `PUT /api/mappings/:userId` - Обновить маппинг
- `DELETE /api/mappings/:userId` - Удалить маппинг

### Logs
- `GET /api/logs?page=1&limit=50` - Получить логи с пагинацией
- `DELETE /api/logs` - Очистить все логи

### Bot Info
- `GET /api/bot/info` - Информация о боте
- `GET /api/health` - Проверка здоровья сервиса

## 🔒 Безопасность

- **Basic Authentication** для админ-панели
- **Rate Limiting** для API endpoints
- **Helmet** для защиты HTTP заголовков
- **CORS** настройки для безопасности
- **Валидация** входных данных

## 📊 Логирование

Логи сохраняются в:
- `data/logs/combined.log` - Все логи
- `data/logs/error.log` - Только ошибки
- Консоль (в режиме разработки)

## 🚀 Развертывание

### Docker (опционально)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

### PM2
```bash
npm install -g pm2
pm2 start server/index.js --name "telegram-resender"
pm2 startup
pm2 save
```

## 🔧 Конфигурация

### Переменные окружения

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `TELEGRAM_BOT_TOKEN` | Токен Telegram бота |
| `PORT` | Порт сервера | 3001 |
| `NODE_ENV` | Окружение | development |
| `ADMIN_USERNAME` | Логин админа |
| `ADMIN_PASSWORD` | Пароль админа |
| `WEBHOOK_URL` | URL для webhook | - |
| `DATA_DIR` | Директория данных | ./data |

## 🐛 Устранение неполадок

### Бот не отвечает
1. Проверьте токен в `.env`
2. Убедитесь, что бот запущен
3. Проверьте логи сервера

### Сообщения не пересылаются
1. Проверьте маппинги в админ-панели
2. Убедитесь, что бот добавлен в целевой чат
3. Проверьте права бота в чате

### Админ-панель недоступна
1. Проверьте логин/пароль в `.env`
2. Убедитесь, что сервер запущен
3. Проверьте CORS настройки

## 📝 Лицензия

MIT License

## 🤝 Поддержка

Для получения поддержки:
1. Проверьте логи в админ-панели
2. Ознакомьтесь с документацией Telegram Bot API
3. Создайте issue в репозитории

## 🔄 Обновления

Для обновления:
```bash
git pull origin main
npm run install:all
npm run build
npm start
```
