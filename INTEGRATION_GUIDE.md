# ClassReschedule - Integration Guide

## 🔌 Overview

This guide provides detailed instructions for integrating the ClassReschedule MVP with production systems including Firebase, Google Calendar, Twilio, and existing CRM platforms.

## 📋 Table of Contents

1. [Database Migration (Firebase/PostgreSQL)](#database-migration)
2. [Google Calendar Integration](#google-calendar-integration)
3. [Notification Services (Twilio/SendGrid)](#notification-services)
4. [Authentication (OAuth/SSO)](#authentication)
5. [CRM Integration](#crm-integration)
6. [Deployment](#deployment)
7. [Monitoring & Analytics](#monitoring--analytics)

---

## 1. Database Migration

### Option A: Firebase Realtime Database

#### Setup

```bash
npm install firebase firebase-admin
```

#### Configuration

```javascript
// backend/config/firebase.js
const admin = require('firebase-admin');

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://your-project.firebaseio.com"
});

const db = admin.database();

module.exports = { admin, db };
```

#### Data Structure

```javascript
{
  "students": {
    "stud-1": {
      "name": "Alex Martinez",
      "email": "alex.m@student.com",
      "instructorId": "inst-1",
      "subject": "Coding",
      "phone": "555-1001"
    }
  },
  "instructors": {
    "inst-1": {
      "name": "Sarah Johnson",
      "email": "sarah.j@company.com",
      "subject": "Coding",
      "phone": "555-0101"
    }
  },
  "classes": {
    "class-1": {
      "studentId": "stud-1",
      "instructorId": "inst-1",
      "subject": "Coding",
      "dateTime": "2025-01-15T10:00:00Z",
      "duration": 60,
      "status": "scheduled",
      "cost": 95
    }
  },
  "slots": {
    "slot-1": {
      "instructorId": "inst-1",
      "dateTime": "2025-01-16T14:00:00Z",
      "duration": 60,
      "status": "available",
      "subject": "Coding"
    }
  },
  "claims": {
    "claim-1": {
      "studentId": "stud-1",
      "instructorId": "inst-1",
      "dateTime": "2025-01-17T15:00:00Z",
      "duration": 60,
      "status": "pending"
    }
  }
}
```

#### Migration Script

```javascript
// backend/scripts/migrateToFirebase.js
const { db } = require('../config/firebase');
const currentData = require('../data/mockData');

async function migrate() {
  try {
    // Migrate students
    await db.ref('students').set(
      currentData.students.reduce((acc, student) => {
        acc[student.id] = student;
        return acc;
      }, {})
    );

    // Migrate instructors
    await db.ref('instructors').set(
      currentData.instructors.reduce((acc, instructor) => {
        acc[instructor.id] = instructor;
        return acc;
      }, {})
    );

    // Migrate classes
    await db.ref('classes').set(
      currentData.classes.reduce((acc, classItem) => {
        acc[classItem.id] = classItem;
        return acc;
      }, {})
    );

    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

migrate();
```

### Option B: PostgreSQL

#### Setup

```bash
npm install pg sequelize
```

#### Schema

```sql
-- Students table
CREATE TABLE students (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  instructor_id VARCHAR(50) REFERENCES instructors(id),
  subject VARCHAR(100),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Instructors table
CREATE TABLE instructors (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  subject VARCHAR(100),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Classes table
CREATE TABLE classes (
  id VARCHAR(50) PRIMARY KEY,
  student_id VARCHAR(50) REFERENCES students(id),
  instructor_id VARCHAR(50) REFERENCES instructors(id),
  subject VARCHAR(100),
  date_time TIMESTAMP NOT NULL,
  duration INTEGER DEFAULT 60,
  status VARCHAR(50) DEFAULT 'scheduled',
  cost DECIMAL(10, 2),
  rescheduled_from VARCHAR(50),
  rescheduled_to VARCHAR(50),
  commitment BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Slots table
CREATE TABLE slots (
  id VARCHAR(50) PRIMARY KEY,
  instructor_id VARCHAR(50) REFERENCES instructors(id),
  date_time TIMESTAMP NOT NULL,
  duration INTEGER DEFAULT 60,
  status VARCHAR(50) DEFAULT 'available',
  subject VARCHAR(100),
  claimed_by VARCHAR(50) REFERENCES students(id),
  claimed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Claims table
CREATE TABLE claims (
  id VARCHAR(50) PRIMARY KEY,
  student_id VARCHAR(50) REFERENCES students(id),
  instructor_id VARCHAR(50) REFERENCES instructors(id),
  date_time TIMESTAMP NOT NULL,
  duration INTEGER DEFAULT 60,
  status VARCHAR(50) DEFAULT 'pending',
  original_class_id VARCHAR(50) REFERENCES classes(id),
  commitment BOOLEAN DEFAULT FALSE,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  user_type VARCHAR(20) NOT NULL,
  type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics table
CREATE TABLE analytics (
  id SERIAL PRIMARY KEY,
  metric_name VARCHAR(100) NOT NULL,
  metric_value DECIMAL(10, 2),
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_classes_student ON classes(student_id);
CREATE INDEX idx_classes_instructor ON classes(instructor_id);
CREATE INDEX idx_classes_datetime ON classes(date_time);
CREATE INDEX idx_slots_instructor ON slots(instructor_id);
CREATE INDEX idx_slots_datetime ON slots(date_time);
CREATE INDEX idx_claims_instructor ON claims(instructor_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
```

---

## 2. Google Calendar Integration

### Setup

```bash
npm install googleapis
```

### Configuration

```javascript
// backend/config/googleCalendar.js
const { google } = require('googleapis');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN
});

const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

module.exports = { calendar, oauth2Client };
```

### Sync Functions

```javascript
// backend/services/calendarService.js
const { calendar } = require('../config/googleCalendar');

// Create calendar event for scheduled class
async function createCalendarEvent(classData, instructor) {
  const event = {
    summary: `${classData.subject} - ${classData.studentName}`,
    description: `Class with ${classData.studentName}\nCost: $${classData.cost}`,
    start: {
      dateTime: classData.dateTime,
      timeZone: 'America/New_York',
    },
    end: {
      dateTime: new Date(new Date(classData.dateTime).getTime() + classData.duration * 60000).toISOString(),
      timeZone: 'America/New_York',
    },
    attendees: [
      { email: instructor.email },
    ],
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 60 },
      ],
    },
  };

  try {
    const response = await calendar.events.insert({
      calendarId: instructor.calendarId || 'primary',
      resource: event,
    });
    return response.data;
  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw error;
  }
}

// Get instructor's available slots from calendar
async function getInstructorAvailability(instructorEmail, startDate, endDate) {
  try {
    const response = await calendar.freebusy.query({
      resource: {
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        items: [{ id: instructorEmail }],
      },
    });

    const busySlots = response.data.calendars[instructorEmail].busy;
    return calculateAvailableSlots(busySlots, startDate, endDate);
  } catch (error) {
    console.error('Error fetching availability:', error);
    throw error;
  }
}

// Calculate available slots based on busy times
function calculateAvailableSlots(busySlots, startDate, endDate) {
  const availableSlots = [];
  const workingHours = { start: 9, end: 17 }; // 9 AM to 5 PM
  
  let currentDate = new Date(startDate);
  
  while (currentDate < endDate) {
    for (let hour = workingHours.start; hour < workingHours.end; hour++) {
      const slotStart = new Date(currentDate);
      slotStart.setHours(hour, 0, 0, 0);
      
      const slotEnd = new Date(slotStart);
      slotEnd.setHours(hour + 1, 0, 0, 0);
      
      const isAvailable = !busySlots.some(busy => {
        const busyStart = new Date(busy.start);
        const busyEnd = new Date(busy.end);
        return slotStart < busyEnd && slotEnd > busyStart;
      });
      
      if (isAvailable) {
        availableSlots.push({
          dateTime: slotStart.toISOString(),
          duration: 60
        });
      }
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return availableSlots;
}

// Update calendar event when class is rescheduled
async function updateCalendarEvent(eventId, newDateTime, instructor) {
  try {
    const event = await calendar.events.get({
      calendarId: instructor.calendarId || 'primary',
      eventId: eventId,
    });

    event.data.start.dateTime = newDateTime;
    event.data.end.dateTime = new Date(new Date(newDateTime).getTime() + 60 * 60000).toISOString();

    const response = await calendar.events.update({
      calendarId: instructor.calendarId || 'primary',
      eventId: eventId,
      resource: event.data,
    });

    return response.data;
  } catch (error) {
    console.error('Error updating calendar event:', error);
    throw error;
  }
}

// Delete calendar event when class is cancelled
async function deleteCalendarEvent(eventId, instructor) {
  try {
    await calendar.events.delete({
      calendarId: instructor.calendarId || 'primary',
      eventId: eventId,
    });
    return true;
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    throw error;
  }
}

module.exports = {
  createCalendarEvent,
  getInstructorAvailability,
  updateCalendarEvent,
  deleteCalendarEvent
};
```

---

## 3. Notification Services

### Twilio (SMS)

#### Setup

```bash
npm install twilio
```

#### Configuration

```javascript
// backend/config/twilio.js
const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

module.exports = client;
```

#### SMS Service

```javascript
// backend/services/smsService.js
const twilioClient = require('../config/twilio');

async function sendSMS(to, message) {
  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });
    return result;
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
}

// Notification templates
const templates = {
  classCancelled: (studentName, dateTime) => 
    `Hi ${studentName}, your class on ${dateTime} has been cancelled. Please reschedule immediately to avoid losing your lesson.`,
  
  classRescheduled: (studentName, newDateTime) =>
    `Great news! Your class has been rescheduled to ${newDateTime}. See you then!`,
  
  claimApproved: (studentName, dateTime) =>
    `Your availability has been approved! Class scheduled for ${dateTime}.`,
  
  reminder24h: (studentName, dateTime) =>
    `Reminder: You have a class tomorrow at ${dateTime}. See you there!`,
  
  reminder1h: (studentName, dateTime) =>
    `Your class starts in 1 hour at ${dateTime}. Get ready!`
};

module.exports = { sendSMS, templates };
```

### SendGrid (Email)

#### Setup

```bash
npm install @sendgrid/mail
```

#### Configuration

```javascript
// backend/config/sendgrid.js
const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

module.exports = sgMail;
```

#### Email Service

```javascript
// backend/services/emailService.js
const sgMail = require('../config/sendgrid');

async function sendEmail(to, subject, html) {
  const msg = {
    to: to,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: subject,
    html: html,
  };

  try {
    await sgMail.send(msg);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

// Email templates
const emailTemplates = {
  classCancelled: (studentName, classDetails) => `
    <h2>Class Cancellation</h2>
    <p>Hi ${studentName},</p>
    <p>Your class has been cancelled:</p>
    <ul>
      <li>Subject: ${classDetails.subject}</li>
      <li>Date/Time: ${classDetails.dateTime}</li>
      <li>Instructor: ${classDetails.instructorName}</li>
    </ul>
    <p><strong>Please reschedule immediately to avoid losing your lesson.</strong></p>
    <a href="${process.env.APP_URL}/student" style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; margin-top: 16px;">
      Reschedule Now
    </a>
  `,
  
  classRescheduled: (studentName, newClassDetails) => `
    <h2>Class Rescheduled Successfully</h2>
    <p>Hi ${studentName},</p>
    <p>Great news! Your class has been rescheduled:</p>
    <ul>
      <li>Subject: ${newClassDetails.subject}</li>
      <li>New Date/Time: ${newClassDetails.dateTime}</li>
      <li>Instructor: ${newClassDetails.instructorName}</li>
      <li>Duration: ${newClassDetails.duration} minutes</li>
    </ul>
    <p>We look forward to seeing you!</p>
  `,
  
  claimApproved: (studentName, claimDetails) => `
    <h2>Availability Approved</h2>
    <p>Hi ${studentName},</p>
    <p>Your instructor has approved your availability slot:</p>
    <ul>
      <li>Date/Time: ${claimDetails.dateTime}</li>
      <li>Subject: ${claimDetails.subject}</li>
      <li>Instructor: ${claimDetails.instructorName}</li>
    </ul>
    <p>Your class is now scheduled. See you then!</p>
  `
};

module.exports = { sendEmail, emailTemplates };
```

---

## 4. Authentication

### OAuth 2.0 with Company SSO

#### Setup

```bash
npm install passport passport-oauth2 express-session
```

#### Configuration

```javascript
// backend/config/auth.js
const passport = require('passport');
const OAuth2Strategy = require('passport-oauth2');

passport.use('company-sso', new OAuth2Strategy({
    authorizationURL: process.env.SSO_AUTHORIZATION_URL,
    tokenURL: process.env.SSO_TOKEN_URL,
    clientID: process.env.SSO_CLIENT_ID,
    clientSecret: process.env.SSO_CLIENT_SECRET,
    callbackURL: process.env.SSO_CALLBACK_URL
  },
  async function(accessToken, refreshToken, profile, cb) {
    // Verify user in database
    const user = await findOrCreateUser(profile);
    return cb(null, user);
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  const user = await findUserById(id);
  done(null, user);
});

module.exports = passport;
```

#### Protected Routes

```javascript
// backend/middleware/auth.js
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

function ensureRole(role) {
  return (req, res, next) => {
    if (req.user && req.user.role === role) {
      return next();
    }
    res.status(403).json({ error: 'Forbidden' });
  };
}

module.exports = { ensureAuthenticated, ensureRole };
```

---

## 5. CRM Integration

### API Integration Example

```javascript
// backend/services/crmService.js
const axios = require('axios');

const crmClient = axios.create({
  baseURL: process.env.CRM_API_URL,
  headers: {
    'Authorization': `Bearer ${process.env.CRM_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

// Sync student data
async function syncStudentToCRM(student) {
  try {
    const response = await crmClient.post('/students', {
      externalId: student.id,
      name: student.name,
      email: student.email,
      phone: student.phone,
      subject: student.subject,
      instructorId: student.instructorId
    });
    return response.data;
  } catch (error) {
    console.error('Error syncing student to CRM:', error);
    throw error;
  }
}

// Log class activity
async function logClassActivity(classData, activityType) {
  try {
    const response = await crmClient.post('/activities', {
      studentId: classData.studentId,
      instructorId: classData.instructorId,
      activityType: activityType, // 'scheduled', 'cancelled', 'rescheduled', 'completed'
      classId: classData.id,
      dateTime: classData.dateTime,
      cost: classData.cost,
      metadata: {
        subject: classData.subject,
        duration: classData.duration,
        status: classData.status
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error logging activity to CRM:', error);
    throw error;
  }
}

// Get student history from CRM
async function getStudentHistory(studentId) {
  try {
    const response = await crmClient.get(`/students/${studentId}/history`);
    return response.data;
  } catch (error) {
    console.error('Error fetching student history:', error);
    throw error;
  }
}

module.exports = {
  syncStudentToCRM,
  logClassActivity,
  getStudentHistory
};
```

---

## 6. Deployment

### Environment Variables

Create `.env` file:

```env
# Server
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-domain.com

# Database (Firebase)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com

# Database (PostgreSQL) - Alternative
DATABASE_URL=postgresql://user:password@host:5432/database

# Google Calendar
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=https://your-domain.com/auth/google/callback
GOOGLE_REFRESH_TOKEN=your-refresh-token

# Twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# SendGrid
SENDGRID_API_KEY=your-api-key
SENDGRID_FROM_EMAIL=noreply@your-domain.com

# OAuth/SSO
SSO_AUTHORIZATION_URL=https://sso.company.com/authorize
SSO_TOKEN_URL=https://sso.company.com/token
SSO_CLIENT_ID=your-client-id
SSO_CLIENT_SECRET=your-client-secret
SSO_CALLBACK_URL=https://your-domain.com/auth/callback

# CRM
CRM_API_URL=https://crm.company.com/api
CRM_API_KEY=your-api-key

# App
APP_URL=https://your-domain.com
SESSION_SECRET=your-session-secret
```

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Backend
COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

# Frontend
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install --production

COPY backend ./backend
COPY frontend ./frontend

# Build frontend
RUN cd frontend && npm run build

EXPOSE 3001

CMD ["node", "backend/server.js"]
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    depends_on:
      - postgres
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: classreschedule
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./frontend/dist:/usr/share/nginx/html
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
```

---

## 7. Monitoring & Analytics

### Application Monitoring

```javascript
// backend/middleware/monitoring.js
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

function logRequest(req, res, next) {
  logger.info({
    method: req.method,
    path: req.path,
    userId: req.user?.id,
    timestamp: new Date().toISOString()
  });
  next();
}

module.exports = { logger, logRequest };
```

### Performance Tracking

```javascript
// backend/middleware/performance.js
function trackPerformance(req, res, next) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    // Log slow requests
    if (duration > 1000) {
      console.warn(`Slow request: ${req.method} ${req.path} took ${duration}ms`);
    }
    
    // Send to analytics service
    sendToAnalytics({
      endpoint: req.path,
      method: req.method,
      duration: duration,
      statusCode: res.statusCode,
      timestamp: new Date().toISOString()
    });
  });
  
  next();
}

module.exports = { trackPerformance };
```

---

## 📝 Integration Checklist

- [ ] Choose database (Firebase or PostgreSQL)
- [ ] Set up database schema and migrate data
- [ ] Configure Google Calendar API credentials
- [ ] Test calendar sync functionality
- [ ] Set up Twilio account and phone number
- [ ] Configure SendGrid and verify sender email
- [ ] Implement OAuth with company SSO
- [ ] Test authentication flow
- [ ] Configure CRM API integration
- [ ] Test CRM data sync
- [ ] Set up production environment variables
- [ ] Deploy to production servers
- [ ] Configure SSL certificates
- [ ] Set up monitoring and logging
- [ ] Test all integrations end-to-end
- [ ] Create backup and recovery procedures
- [ ] Document integration points
- [ ] Train support team on troubleshooting

---

## 🆘 Troubleshooting

### Common Issues

1. **Calendar sync fails**: Verify OAuth tokens and refresh token validity
2. **SMS not sending**: Check Twilio account balance and phone number verification
3. **Database connection errors**: Verify credentials and network access
4. **Authentication issues**: Check SSO configuration and callback URLs
5. **Performance problems**: Review database indexes and query optimization

### Support Resources

- Firebase Documentation: https://firebase.google.com/docs
- Google Calendar API: https://developers.google.com/calendar
- Twilio Documentation: https://www.twilio.com/docs
- SendGrid Documentation: https://docs.sendgrid.com

---

**For technical support, contact the development team.**