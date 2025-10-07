# ClassReschedule MVP - Centralized Claimable Class Database

## 🎯 Overview

ClassReschedule is a streamlined application designed to reduce no-call, no-show absences by enabling students to cancel and reschedule classes instantly. The system allows students to either claim open slots from their instructor's schedule or submit availability for instructors to claim, recovering ~90% of lost revenue ($95/hour per class) and minimizing instructor downtime ($35/hour).

## 🚀 Live Demo

**Access the application here:** https://5173-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works

## ✨ Key Features

### For Students
- **One-Tap Cancellation**: Cancel classes instantly with a single click
- **Immediate Reschedule Prompt**: Automatically prompted to reschedule after cancellation
- **Two Reschedule Options**:
  1. **Claim Available Slot**: Browse and claim open slots from instructor's calendar
  2. **Submit Availability**: Provide 3-5 time slots for instructor to claim
- **Commitment Tracking**: Checkbox to commit to attendance or forfeit the lesson
- **Real-time Notifications**: Instant alerts for cancellations, reschedules, and confirmations
- **Class History**: View upcoming and past classes with status tracking

### For Instructors
- **Schedule Overview**: Complete view of all scheduled classes organized by date
- **Pending Claims Dashboard**: Review and approve student availability submissions with one click
- **Available Slots Management**: Add and manage open time slots for students to claim
- **Performance Analytics**: Track cancellations, reschedules, revenue recovery, and success rates
- **Real-time Notifications**: Alerts for student cancellations and reschedule requests
- **Revenue Tracking**: Monitor recovered revenue and reschedule success rates

### System Features
- **Real-time Database**: In-memory database (easily replaceable with Firebase/PostgreSQL)
- **Automated Notifications**: Email/SMS simulation for all key events
- **Analytics Dashboard**: Track key metrics including:
  - Reschedule success rate (target: >90%)
  - No-show reduction (target: <5%)
  - Revenue recovery tracking
  - Commitment fulfillment rates
- **Mobile Responsive**: Works seamlessly on all devices
- **Integration Ready**: API designed for easy integration with existing CRM and calendar systems

## 🏗️ Architecture

### Backend (Node.js/Express)
- **Port**: 3001
- **Database**: In-memory (migration-ready for Firebase/PostgreSQL)
- **API Endpoints**: RESTful API with comprehensive endpoints for all operations
- **Mock Data**: Pre-populated with 8 students, 5 instructors, 5 classes, and 50 available slots

### Frontend (React/Vite)
- **Port**: 5173
- **Framework**: React 18 with React Router
- **Styling**: Custom CSS with responsive design
- **Icons**: Lucide React
- **State Management**: React Hooks

## 📋 Quick Start Guide

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd class-reschedule-mvp
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

### Running the Application

1. **Start Backend Server**
```bash
cd backend
npm start
```
Backend will run on http://localhost:3001

2. **Start Frontend Development Server**
```bash
cd frontend
npm run dev
```
Frontend will run on http://localhost:5173

3. **Access the Application**
Open your browser and navigate to http://localhost:5173

## 👥 Demo Users

### Students
- **Alex Martinez** - alex.m@student.com (Coding)
- **Jordan Lee** - jordan.l@student.com (Coding)
- **Taylor Brown** - taylor.b@student.com (Math)
- **Morgan Davis** - morgan.d@student.com (Science)
- **Casey Wilson** - casey.w@student.com (English)
- **Jamie Anderson** - jamie.a@student.com (All Abilities)
- **Riley Thomas** - riley.t@student.com (Coding)
- **Avery Jackson** - avery.j@student.com (Math)

### Instructors
- **Sarah Johnson** - sarah.j@company.com (Coding)
- **Michael Chen** - michael.c@company.com (Math)
- **Emily Rodriguez** - emily.r@company.com (Science)
- **David Kim** - david.k@company.com (English)
- **Lisa Thompson** - lisa.t@company.com (All Abilities)

## 🎬 Demo Walkthrough

### Student Flow
1. **Login**: Select "Student" and choose a student email from the quick login options
2. **View Classes**: See your upcoming scheduled classes
3. **Cancel Class**: Click "Cancel & Reschedule" on any class
4. **Choose Reschedule Option**:
   - **Option A**: Browse available slots from your instructor and claim one
   - **Option B**: Submit 3-5 availability slots for instructor review
5. **Commit**: Check the commitment box to confirm attendance
6. **Confirm**: Complete the reschedule process
7. **View Status**: See your rescheduled class in the dashboard

### Instructor Flow
1. **Login**: Select "Instructor" and choose an instructor email
2. **View Dashboard**: See analytics including scheduled classes, reschedules, and revenue recovered
3. **Review Schedule**: Check your organized class schedule by date
4. **Manage Pending Claims**: Review student availability submissions
5. **Approve Claims**: One-click approval to schedule classes
6. **Add Slots**: Create new available time slots for students
7. **View Analytics**: Monitor performance metrics and revenue impact

## 📊 Expected Impact

### Revenue Recovery
- **Target**: Reschedule 90% of no-shows
- **Recovery Rate**: $171/hour/instructor/week ($95 × 1.8 hours for 2 no-show hours)
- **Annual Impact**: $4.6M/year for 200 instructors

### No-Show Reduction
- **Current Rate**: 10%
- **Target Rate**: 4.2%
- **Savings**: $46.2/week/instructor in downtime costs

### Cost Efficiency
- **Development Cost**: ~$1,000 for tools
- **Supports**: 49.85% cost structure with 10% margin

## 🔌 Integration Readiness

### API Configuration
The application is designed for easy integration with:

1. **Firebase/PostgreSQL**: Replace in-memory database with persistent storage
2. **Google Calendar API**: Sync instructor availability and class schedules
3. **Twilio/SendGrid**: Enable real SMS/email notifications
4. **OAuth**: Implement company SSO for secure authentication
5. **CRM Integration**: Connect with existing student management systems

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User authentication

#### Student Operations
- `GET /api/student/:studentId/classes` - Get student's classes
- `POST /api/student/cancel-class` - Cancel a class
- `GET /api/student/:studentId/available-slots` - Get instructor's available slots
- `POST /api/student/claim-slot` - Claim an available slot
- `POST /api/student/submit-availability` - Submit availability slots

#### Instructor Operations
- `GET /api/instructor/:instructorId/schedule` - Get instructor's schedule
- `GET /api/instructor/:instructorId/available-slots` - Get available slots
- `GET /api/instructor/:instructorId/pending-claims` - Get pending student claims
- `POST /api/instructor/claim-slot` - Approve a student's availability
- `POST /api/instructor/add-slot` - Add new available slot
- `GET /api/instructor/:instructorId/analytics` - Get performance analytics

#### Notifications
- `GET /api/notifications/:userId` - Get user notifications
- `POST /api/notifications/:notificationId/read` - Mark notification as read

#### Analytics
- `GET /api/analytics/global` - Get system-wide analytics

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **CORS**: Enabled for cross-origin requests
- **UUID**: For unique ID generation
- **Body Parser**: JSON request handling

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Styling**: Custom CSS with responsive design

## 📱 Mobile Responsiveness

The application is fully responsive and optimized for:
- Desktop browsers (Chrome, Firefox, Safari, Edge)
- Tablets (iPad, Android tablets)
- Mobile devices (iOS, Android)

## 🔒 Security Considerations

### Current Implementation (Demo)
- Simple email-based authentication
- No password required (for demo purposes)
- In-memory data storage

### Production Recommendations
- Implement OAuth 2.0 with company SSO
- Add JWT token-based authentication
- Enable HTTPS/TLS encryption
- Implement FERPA-compliant data handling
- Add rate limiting and request validation
- Secure database with proper access controls

## 📈 Analytics & Metrics

### Key Performance Indicators
- **Reschedule Success Rate**: Percentage of cancelled classes successfully rescheduled
- **No-Show Rate**: Percentage of scheduled classes with no-shows
- **Revenue Recovery**: Dollar amount recovered through successful reschedules
- **Commitment Fulfillment**: Percentage of committed classes attended
- **Average Response Time**: Time from cancellation to reschedule

### Dashboard Metrics
- Total scheduled classes
- Cancelled classes
- Rescheduled classes
- Available slots
- Pending claims
- Revenue recovered
- Potential revenue loss

## 🚀 Deployment Options

### Development
- Local development with npm/yarn
- Hot reload enabled for rapid iteration

### Production
- **Frontend**: Deploy to Vercel, Netlify, or AWS S3 + CloudFront
- **Backend**: Deploy to AWS EC2, Heroku, or DigitalOcean
- **Database**: Migrate to Firebase Realtime Database or PostgreSQL on AWS RDS
- **CDN**: Use CloudFront or Cloudflare for global distribution

## 📝 Future Enhancements

### Phase 2 Features
- Predictive slot recommendations using ML
- Automated reminder system (48h, 24h, 1h before class)
- Multi-language support
- Calendar export (iCal, Google Calendar)
- Bulk operations for instructors
- Advanced filtering and search
- Student preference learning
- Instructor availability patterns

### Phase 3 Features
- Video conferencing integration
- Payment processing integration
- Advanced analytics and reporting
- Mobile native apps (iOS/Android)
- Parent/guardian portal
- Group class management
- Waitlist functionality

## 🤝 Support & Maintenance

### Data Reset
To reset the demo data to initial state:
```bash
curl -X POST http://localhost:3001/api/reset-data
```

### Health Check
To verify backend is running:
```bash
curl http://localhost:3001/api/health
```

## 📄 License

This is a proprietary MVP developed for demonstration purposes.

## 👨‍💻 Development Team

Developed by NinjaTech AI for COO demonstration and stakeholder review.

---

**For questions or support, please contact the development team.**