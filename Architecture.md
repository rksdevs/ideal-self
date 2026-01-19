# IdealSelf - Technical Architecture

**Target Platform:** Android (MVP)  
**Deployment:** Hetzner bare-metal server (Docker)  
**Timeline:** 4-6 weeks to MVP

---

## Tech Stack

### Mobile: React Native + Expo (Android)

**Core Dependencies:**
```json
{
  "expo": "~52.0.0",
  "react-native": "0.76.x",
  "expo-notifications": "latest",
  "react-navigation": "^6.x",
  "expo-secure-store": "latest",
  "axios": "^1.x",
  "recharts-native": "latest"
}
```

**Build Configuration:**
```json
// app.json
{
  "expo": {
    "name": "IdealSelf",
    "slug": "idealself",
    "platforms": ["android"],
    "notification": {
      "icon": "./assets/notification-icon.png",
      "color": "#6366F1"
    },
    "android": {
      "package": "com.idealself.app",
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#1F2937"
      }
    }
  }
}
```

---

### Backend: Node.js + Express

**API Endpoints:**
```
POST   /api/auth/signup
POST   /api/auth/login
GET    /api/auth/me

GET    /api/paths
POST   /api/paths
GET    /api/paths/:id
PUT    /api/paths/:id
DELETE /api/paths/:id
POST   /api/paths/:id/pause
POST   /api/paths/:id/resume

POST   /api/checkins
GET    /api/checkins/:pathId

GET    /api/shadow/:pathId/current
GET    /api/shadow/:pathId/stats

POST   /api/premium/subscribe
POST   /api/premium/purchase-slot
POST   /api/webhooks/stripe

GET    /api/notifications/test
```

**Dependencies:**
```json
{
  "express": "^4.19.0",
  "pg": "^8.11.0",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3",
  "node-cron": "^3.0.0",
  "expo-server-sdk": "^3.7.0",
  "stripe": "^14.0.0",
  "dotenv": "^16.4.0",
  "cors": "^2.8.5"
}
```

---

### Database: PostgreSQL 16 - We will use Prisma as the ORM

**Schema:**
```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_premium BOOLEAN DEFAULT false,
  preferred_mode VARCHAR(10) DEFAULT 'positive',
  notification_time TIME DEFAULT '20:00:00',
  ghost_runner_name VARCHAR(50) DEFAULT 'Ghost Runner',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- Paths
CREATE TABLE paths (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  template_id VARCHAR(50) NOT NULL,
  custom_name VARCHAR(100),
  start_date TIMESTAMP NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  paused_until TIMESTAMP NULL,
  paused_at_day INTEGER NULL,
  current_day INTEGER DEFAULT 0,
  total_days INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_paths_user ON paths(user_id);
CREATE INDEX idx_paths_status ON paths(status);

-- Check-ins
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path_id UUID REFERENCES paths(id) ON DELETE CASCADE,
  problem_id VARCHAR(100) NOT NULL,
  day_number INTEGER NOT NULL,
  completed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_checkins_path ON checkins(path_id);
CREATE INDEX idx_checkins_day ON checkins(path_id, day_number);

-- Path Statistics
CREATE TABLE path_stats (
  path_id UUID PRIMARY KEY REFERENCES paths(id) ON DELETE CASCADE,
  largest_gap INTEGER DEFAULT 0,
  largest_comeback INTEGER DEFAULT 0,
  days_closing_gap INTEGER DEFAULT 0,
  days_falling_behind INTEGER DEFAULT 0,
  comeback_count INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Push Tokens
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL UNIQUE,
  platform VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_push_tokens_user ON push_tokens(user_id);

-- Path Templates (seed data)
CREATE TABLE path_templates (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  total_days INTEGER NOT NULL,
  daily_hours DECIMAL(3,1) NOT NULL,
  problems JSONB NOT NULL,
  schedule JSONB NOT NULL
);

-- Comeback Stories (Premium feature)
CREATE TABLE comeback_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_number INTEGER UNIQUE NOT NULL,
  path_template VARCHAR(50) NOT NULL,
  largest_gap INTEGER NOT NULL,
  days_to_close INTEGER NOT NULL,
  total_days INTEGER NOT NULL,
  quote TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_stories_gap ON comeback_stories(largest_gap DESC);
```

---

### Notifications: Expo Push + Persistent Notifications

**Backend Service:**
```javascript
// services/notificationService.js
const { Expo } = require('expo-server-sdk');
const expo = new Expo();

class NotificationService {
  async sendShadowUpdate(userId, pathId) {
    const tokens = await this.getTokens(userId);
    const shadowState = await this.getShadowState(pathId);
    const user = await this.getUser(userId);
    
    const message = this.buildMessage(shadowState, user.preferred_mode);
    
    await this.send(tokens, message, { pathId });
  }
  
  buildMessage(state, mode) {
    const { shadowDay, userDay, gap, currentTask } = state;
    
    if (mode === 'regret') {
      return `Your ${state.ghostName} is on Day ${shadowDay}. You're on Day ${userDay}. Gap: ${gap} days.`;
    } else {
      return `${state.ghostName} is ready for "${currentTask}". Join them?`;
    }
  }
  
  async send(tokens, body, data) {
    const messages = tokens.map(token => ({
      to: token,
      sound: 'default',
      title: 'IdealSelf',
      body,
      data,
      priority: 'high',
      channelId: 'shadow-updates'
    }));
    
    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      await expo.sendPushNotificationsAsync(chunk);
    }
  }
}
```

**Android Persistent Notification:**
```javascript
// mobile/services/persistentNotification.js
import * as Notifications from 'expo-notifications';

export async function startPersistentNotification(shadowState) {
  await Notifications.setNotificationChannelAsync('shadow-persistent', {
    name: 'Shadow Updates',
    importance: Notifications.AndroidImportance.LOW,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
  
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${shadowState.ghostName}: Day ${shadowState.shadowDay}`,
      body: `You: Day ${shadowState.userDay} • ${shadowState.gap} days behind`,
      data: { persistent: true },
      sticky: true,
    },
    trigger: null, // Show immediately
  });
}

export async function updatePersistentNotification(shadowState) {
  // Update every 15 minutes via background task
  await startPersistentNotification(shadowState);
}
```

---

### Payments: Stripe

**Configuration:**
```javascript
// backend/services/stripe.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const PRICES = {
  subscription: 'price_monthly_199', // $1.99/month
  pathSlot: 'price_onetime_399'      // $3.99 one-time
};

async function createSubscription(userId, email) {
  const customer = await stripe.customers.create({
    email,
    metadata: { userId }
  });
  
  const session = await stripe.checkout.sessions.create({
    customer: customer.id,
    payment_method_types: ['card'],
    line_items: [{ price: PRICES.subscription, quantity: 1 }],
    mode: 'subscription',
    success_url: 'idealself://premium/success',
    cancel_url: 'idealself://premium/cancel'
  });
  
  return session.url;
}

async function purchasePathSlot(userId, email) {
  const session = await stripe.checkout.sessions.create({
    customer_email: email,
    payment_method_types: ['card'],
    line_items: [{ price: PRICES.pathSlot, quantity: 1 }],
    mode: 'payment',
    success_url: 'idealself://premium/success',
    cancel_url: 'idealself://premium/cancel',
    metadata: { userId, type: 'path_slot' }
  });
  
  return session.url;
}
```

**Webhook Handler:**
```javascript
// backend/routes/webhooks.js
app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      if (session.mode === 'subscription') {
        await db.query('UPDATE users SET is_premium = true WHERE id = $1', [session.metadata.userId]);
      }
      break;
      
    case 'customer.subscription.deleted':
      await db.query('UPDATE users SET is_premium = false WHERE customer_id = $1', [event.data.object.customer]);
      break;
  }
  
  res.json({ received: true });
});
```

---

### Cron Jobs: node-cron

```javascript
// cron/jobs.js
const cron = require('node-cron');

// Shadow state updates - every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  const activePaths = await db.query(
    "SELECT * FROM paths WHERE status = 'active'"
  );
  
  for (const path of activePaths.rows) {
    const shadowDay = calculateShadowDay(path.start_date);
    const gap = shadowDay - path.current_day;
    
    // Update persistent notification
    await updatePersistentNotification(path.user_id, {
      shadowDay,
      userDay: path.current_day,
      gap,
      currentTask: getCurrentTask(path.template_id, shadowDay)
    });
  }
});

// Daily notifications - at user's preferred time
cron.schedule('0 * * * *', async () => {
  const currentHour = new Date().getHours();
  const users = await db.query(
    'SELECT * FROM users WHERE EXTRACT(HOUR FROM notification_time) = $1',
    [currentHour]
  );
  
  for (const user of users.rows) {
    await sendDailyReminder(user.id);
  }
});

// Gap threshold alerts
cron.schedule('0 9 * * *', async () => {
  const paths = await getPathsAtThreshold(); // Gap = 3, 5, 7, 10, 14
  
  for (const path of paths) {
    await sendGapAlert(path);
  }
});

function calculateShadowDay(startDate) {
  const now = new Date();
  const start = new Date(startDate);
  const diffTime = Math.abs(now - start);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}
```

---

## Deployment

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: idealself_db
    environment:
      POSTGRES_DB: idealself
      POSTGRES_USER: idealself_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    networks:
      - idealself_network
    restart: unless-stopped

  backend:
    build: ./backend
    container_name: idealself_api
    ports:
      - "3001:3001"
    environment:
      NODE_ENV: production
      PORT: 3001
      DATABASE_URL: postgresql://idealself_user:${DB_PASSWORD}@postgres:5432/idealself
      JWT_SECRET: ${JWT_SECRET}
      STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
      STRIPE_WEBHOOK_SECRET: ${STRIPE_WEBHOOK_SECRET}
      EXPO_ACCESS_TOKEN: ${EXPO_ACCESS_TOKEN}
    depends_on:
      - postgres
    networks:
      - idealself_network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    container_name: idealself_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - backend
    networks:
      - idealself_network
    restart: unless-stopped

volumes:
  postgres_data:

networks:
  idealself_network:
    driver: bridge
```

### Nginx Configuration

```nginx
# nginx/nginx.conf
upstream backend {
    server backend:3001;
}

server {
    listen 80;
    server_name api.idealself.app;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.idealself.app;

    ssl_certificate /etc/letsencrypt/live/api.idealself.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.idealself.app/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /webhooks/stripe {
        proxy_pass http://backend;
        proxy_set_header Content-Type application/json;
        client_max_body_size 1m;
    }
}
```

### Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]
```

---

## Project Structure

```
idealself/
├── mobile/                     # React Native (Expo)
│   ├── src/
│   │   ├── screens/
│   │   │   ├── OnboardingScreen.tsx
│   │   │   ├── DashboardScreen.tsx
│   │   │   ├── PathSelectionScreen.tsx
│   │   │   ├── CheckInScreen.tsx
│   │   │   └── SettingsScreen.tsx
│   │   ├── components/
│   │   │   ├── ShadowComparison.tsx
│   │   │   ├── GapGraph.tsx
│   │   │   ├── CheckInButton.tsx
│   │   │   ├── GhostRunnerAvatar.tsx
│   │   │   └── ComebackProgress.tsx
│   │   ├── navigation/
│   │   │   └── AppNavigator.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   └── notifications.ts
│   │   ├── utils/
│   │   │   ├── shadowCalculator.ts
│   │   │   └── dateHelpers.ts
│   │   └── App.tsx
│   ├── app.json
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── paths.js
│   │   │   ├── checkins.js
│   │   │   ├── shadow.js
│   │   │   ├── premium.js
│   │   │   └── webhooks.js
│   │   ├── services/
│   │   │   ├── notificationService.js
│   │   │   ├── shadowCalculator.js
│   │   │   ├── statsCalculator.js
│   │   │   └── stripeService.js
│   │   ├── cron/
│   │   │   └── jobs.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── premium.js
│   │   ├── db/
│   │   │   ├── index.js
│   │   │   └── queries.js
│   │   └── utils/
│   │       └── helpers.js
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── docker-compose.yml
├── nginx/
│   └── nginx.conf
├── init.sql
└── .env.example
```

---

## Environment Variables

```bash
# .env
# Database
DB_PASSWORD=your_secure_password

# Backend
NODE_ENV=production
PORT=3001
JWT_SECRET=your_jwt_secret_min_32_chars

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Expo
EXPO_ACCESS_TOKEN=your_expo_token

# Domain
API_DOMAIN=api.idealself.app
```

---

## Development Timeline

### Week 1: Backend Foundation
- Docker setup on Hetzner
- PostgreSQL schema
- Auth system (JWT)
- Path CRUD endpoints
- Shadow calculation logic

### Week 2: Mobile Foundation
- Expo setup (Android only)
- Navigation structure
- Onboarding flow
- Dashboard UI
- API integration

### Week 3: Core Features
- Check-in system
- Gap calculation
- Notification setup
- Cron jobs
- Mode toggle

### Week 4: Notifications & Stats
- Persistent notifications
- Gap graph
- Comeback tracking
- Path completion

### Week 5: Monetization
- Stripe integration
- Paywall screens
- Premium features
- Webhook handling

### Week 6: Testing & Polish
- Self-testing
- Bug fixes
- Performance optimization
- Play Store submission

---

## Deployment Commands

```bash
# Initial setup on Hetzner
ssh root@your-server
mkdir -p /opt/idealself
cd /opt/idealself

# Upload files
scp -r . root@your-server:/opt/idealself/

# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Database migrations
docker-compose exec postgres psql -U idealself_user -d idealself -f /path/to/migration.sql

# Restart services
docker-compose restart backend

# Backup database
docker-compose exec postgres pg_dump -U idealself_user idealself > backup_$(date +%Y%m%d).sql
```

---

## Monitoring

```bash
# Check service health
curl https://api.idealself.app/health

# Database connection pool
docker-compose exec postgres psql -U idealself_user -d idealself -c "SELECT * FROM pg_stat_activity;"

# Container stats
docker stats

# Logs
docker-compose logs -f --tail=100 backend
```

---

## Backup Strategy

```bash
# Daily automated backup (cron on host)
0 2 * * * docker-compose exec postgres pg_dump -U idealself_user idealself | gzip > /backups/idealself_$(date +\%Y\%m\%d).sql.gz

# Keep last 30 days
find /backups -name "idealself_*.sql.gz" -mtime +30 -delete
```