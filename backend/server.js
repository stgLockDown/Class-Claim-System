const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://5173-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works',
    'http://172.20.0.28:5173'
  ],
  credentials: true
}));
app.use(bodyParser.json());

// In-memory database (easily replaceable with Firebase/PostgreSQL)
let database = {
  students: [],
  instructors: [],
  classes: [],
  slots: [],
  claims: [],
  notifications: [],
  analytics: {
    totalCancellations: 0,
    totalReschedules: 0,
    successfulReschedules: 0,
    noShows: 0,
    commitmentsFulfilled: 0
  }
};

// Initialize mock data
function initializeMockData() {
  // Create instructors
  const instructors = [
    { id: 'inst-1', name: 'Sarah Johnson', email: 'sarah.j@company.com', subject: 'Coding', phone: '555-0101' },
    { id: 'inst-2', name: 'Michael Chen', email: 'michael.c@company.com', subject: 'Math', phone: '555-0102' },
    { id: 'inst-3', name: 'Emily Rodriguez', email: 'emily.r@company.com', subject: 'Science', phone: '555-0103' },
    { id: 'inst-4', name: 'David Kim', email: 'david.k@company.com', subject: 'English', phone: '555-0104' },
    { id: 'inst-5', name: 'Lisa Thompson', email: 'lisa.t@company.com', subject: 'All Abilities', phone: '555-0105' }
  ];

  // Create students
  const students = [
    { id: 'stud-1', name: 'Alex Martinez', email: 'alex.m@student.com', instructorId: 'inst-1', subject: 'Coding', phone: '555-1001' },
    { id: 'stud-2', name: 'Jordan Lee', email: 'jordan.l@student.com', instructorId: 'inst-1', subject: 'Coding', phone: '555-1002' },
    { id: 'stud-3', name: 'Taylor Brown', email: 'taylor.b@student.com', instructorId: 'inst-2', subject: 'Math', phone: '555-1003' },
    { id: 'stud-4', name: 'Morgan Davis', email: 'morgan.d@student.com', instructorId: 'inst-3', subject: 'Science', phone: '555-1004' },
    { id: 'stud-5', name: 'Casey Wilson', email: 'casey.w@student.com', instructorId: 'inst-4', subject: 'English', phone: '555-1005' },
    { id: 'stud-6', name: 'Jamie Anderson', email: 'jamie.a@student.com', instructorId: 'inst-5', subject: 'All Abilities', phone: '555-1006' },
    { id: 'stud-7', name: 'Riley Thomas', email: 'riley.t@student.com', instructorId: 'inst-1', subject: 'Coding', phone: '555-1007' },
    { id: 'stud-8', name: 'Avery Jackson', email: 'avery.j@student.com', instructorId: 'inst-2', subject: 'Math', phone: '555-1008' }
  ];

  // Create upcoming classes
  const now = new Date();
  const classes = [
    {
      id: 'class-1',
      studentId: 'stud-1',
      instructorId: 'inst-1',
      subject: 'Coding',
      dateTime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
      duration: 60,
      status: 'scheduled',
      cost: 95
    },
    {
      id: 'class-2',
      studentId: 'stud-1',
      instructorId: 'inst-1',
      subject: 'Coding',
      dateTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
      duration: 60,
      status: 'scheduled',
      cost: 95
    },
    {
      id: 'class-3',
      studentId: 'stud-2',
      instructorId: 'inst-1',
      subject: 'Coding',
      dateTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      duration: 60,
      status: 'scheduled',
      cost: 95
    },
    {
      id: 'class-4',
      studentId: 'stud-3',
      instructorId: 'inst-2',
      subject: 'Math',
      dateTime: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      duration: 60,
      status: 'scheduled',
      cost: 95
    },
    {
      id: 'class-5',
      studentId: 'stud-6',
      instructorId: 'inst-5',
      subject: 'All Abilities',
      dateTime: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      duration: 60,
      status: 'scheduled',
      cost: 95
    }
  ];

  // Create available slots for instructors
  const slots = [];
  instructors.forEach(instructor => {
    // Create 10 available slots for each instructor over the next 14 days
    for (let i = 1; i <= 10; i++) {
      const daysAhead = Math.floor(Math.random() * 14) + 1;
      const hour = 9 + Math.floor(Math.random() * 8); // 9 AM to 5 PM
      const slotDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
      slotDate.setHours(hour, 0, 0, 0);

      slots.push({
        id: `slot-${instructor.id}-${i}`,
        instructorId: instructor.id,
        dateTime: slotDate.toISOString(),
        duration: 60,
        status: 'available',
        subject: instructor.subject
      });
    }
  });

  database.students = students;
  database.instructors = instructors;
  database.classes = classes;
  database.slots = slots.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  database.claims = [];
  database.notifications = [];
}

// Initialize data on server start
initializeMockData();

// ============= AUTHENTICATION ENDPOINTS =============

app.post('/api/auth/login', (req, res) => {
  const { email, userType } = req.body;
  
  if (userType === 'student') {
    const student = database.students.find(s => s.email === email);
    if (student) {
      const instructor = database.instructors.find(i => i.id === student.instructorId);
      return res.json({ 
        success: true, 
        user: { ...student, userType: 'student', instructorName: instructor.name }
      });
    }
  } else if (userType === 'instructor') {
    const instructor = database.instructors.find(i => i.email === email);
    if (instructor) {
      return res.json({ 
        success: true, 
        user: { ...instructor, userType: 'instructor' }
      });
    }
  }
  
  res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// ============= STUDENT ENDPOINTS =============

app.get('/api/student/:studentId/classes', (req, res) => {
  const { studentId } = req.params;
  const studentClasses = database.classes
    .filter(c => c.studentId === studentId)
    .map(c => {
      const instructor = database.instructors.find(i => i.id === c.instructorId);
      return { ...c, instructorName: instructor.name };
    })
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  
  res.json(studentClasses);
});

app.post('/api/student/cancel-class', (req, res) => {
  const { classId, studentId, reason } = req.body;
  
  const classIndex = database.classes.findIndex(c => c.id === classId);
  if (classIndex === -1) {
    return res.status(404).json({ success: false, message: 'Class not found' });
  }
  
  database.classes[classIndex].status = 'cancelled';
  database.classes[classIndex].cancellationReason = reason;
  database.classes[classIndex].cancelledAt = new Date().toISOString();
  
  // Update analytics
  database.analytics.totalCancellations++;
  
  // Create notification
  const notification = {
    id: uuidv4(),
    type: 'cancellation',
    userId: studentId,
    userType: 'student',
    message: `Class cancelled successfully. Please reschedule to avoid losing your lesson.`,
    timestamp: new Date().toISOString(),
    read: false
  };
  database.notifications.push(notification);
  
  // Notify instructor
  const instructorNotification = {
    id: uuidv4(),
    type: 'cancellation',
    userId: database.classes[classIndex].instructorId,
    userType: 'instructor',
    message: `Student cancelled class on ${new Date(database.classes[classIndex].dateTime).toLocaleString()}`,
    timestamp: new Date().toISOString(),
    read: false
  };
  database.notifications.push(instructorNotification);
  
  res.json({ success: true, class: database.classes[classIndex] });
});

app.get('/api/student/:studentId/available-slots', (req, res) => {
  const { studentId } = req.params;
  const student = database.students.find(s => s.id === studentId);
  
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }
  
  // Get available slots for the student's instructor
  const availableSlots = database.slots
    .filter(s => s.instructorId === student.instructorId && s.status === 'available')
    .filter(s => new Date(s.dateTime) > new Date()) // Only future slots
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  
  res.json(availableSlots);
});

app.post('/api/student/claim-slot', (req, res) => {
  const { slotId, studentId, classId, commitment } = req.body;
  
  const slotIndex = database.slots.findIndex(s => s.id === slotId);
  if (slotIndex === -1 || database.slots[slotIndex].status !== 'available') {
    return res.status(400).json({ success: false, message: 'Slot not available' });
  }
  
  // Update slot status
  database.slots[slotIndex].status = 'claimed';
  database.slots[slotIndex].claimedBy = studentId;
  database.slots[slotIndex].claimedAt = new Date().toISOString();
  
  // Create new class from slot
  const newClass = {
    id: uuidv4(),
    studentId: studentId,
    instructorId: database.slots[slotIndex].instructorId,
    subject: database.slots[slotIndex].subject,
    dateTime: database.slots[slotIndex].dateTime,
    duration: database.slots[slotIndex].duration,
    status: 'scheduled',
    cost: 95,
    rescheduledFrom: classId,
    commitment: commitment
  };
  database.classes.push(newClass);
  
  // Update old class if provided
  if (classId) {
    const oldClassIndex = database.classes.findIndex(c => c.id === classId);
    if (oldClassIndex !== -1) {
      database.classes[oldClassIndex].status = 'rescheduled';
      database.classes[oldClassIndex].rescheduledTo = newClass.id;
    }
  }
  
  // Update analytics
  database.analytics.totalReschedules++;
  database.analytics.successfulReschedules++;
  
  // Create notifications
  const notification = {
    id: uuidv4(),
    type: 'reschedule',
    userId: studentId,
    userType: 'student',
    message: `Class successfully rescheduled to ${new Date(newClass.dateTime).toLocaleString()}`,
    timestamp: new Date().toISOString(),
    read: false
  };
  database.notifications.push(notification);
  
  const instructorNotification = {
    id: uuidv4(),
    type: 'reschedule',
    userId: database.slots[slotIndex].instructorId,
    userType: 'instructor',
    message: `Student claimed slot on ${new Date(newClass.dateTime).toLocaleString()}`,
    timestamp: new Date().toISOString(),
    read: false
  };
  database.notifications.push(instructorNotification);
  
  res.json({ success: true, class: newClass });
});

app.post('/api/student/submit-availability', (req, res) => {
  const { studentId, classId, availabilitySlots, commitment } = req.body;
  
  // Create claims for instructor to review
  const claims = availabilitySlots.map(slot => ({
    id: uuidv4(),
    studentId: studentId,
    instructorId: database.students.find(s => s.id === studentId).instructorId,
    dateTime: slot.dateTime,
    duration: 60,
    status: 'pending',
    submittedAt: new Date().toISOString(),
    originalClassId: classId,
    commitment: commitment
  }));
  
  database.claims.push(...claims);
  
  // Update old class status
  if (classId) {
    const classIndex = database.classes.findIndex(c => c.id === classId);
    if (classIndex !== -1) {
      database.classes[classIndex].status = 'pending-reschedule';
    }
  }
  
  // Create notification
  const student = database.students.find(s => s.id === studentId);
  const instructorNotification = {
    id: uuidv4(),
    type: 'availability-submitted',
    userId: student.instructorId,
    userType: 'instructor',
    message: `${student.name} submitted ${claims.length} availability slots for review`,
    timestamp: new Date().toISOString(),
    read: false
  };
  database.notifications.push(instructorNotification);
  
  res.json({ success: true, claims: claims });
});

// ============= INSTRUCTOR ENDPOINTS =============

app.get('/api/instructor/:instructorId/schedule', (req, res) => {
  const { instructorId } = req.params;
  
  const instructorClasses = database.classes
    .filter(c => c.instructorId === instructorId && c.status === 'scheduled')
    .map(c => {
      const student = database.students.find(s => s.id === c.studentId);
      return { ...c, studentName: student.name };
    })
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  
  res.json(instructorClasses);
});

app.get('/api/instructor/:instructorId/available-slots', (req, res) => {
  const { instructorId } = req.params;
  
  const availableSlots = database.slots
    .filter(s => s.instructorId === instructorId && s.status === 'available')
    .filter(s => new Date(s.dateTime) > new Date())
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  
  res.json(availableSlots);
});

app.get('/api/instructor/:instructorId/pending-claims', (req, res) => {
  const { instructorId } = req.params;
  
  const pendingClaims = database.claims
    .filter(c => c.instructorId === instructorId && c.status === 'pending')
    .map(c => {
      const student = database.students.find(s => s.id === c.studentId);
      return { ...c, studentName: student.name, studentEmail: student.email };
    })
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  
  res.json(pendingClaims);
});

app.post('/api/instructor/claim-slot', (req, res) => {
  const { claimId, instructorId } = req.body;
  
  const claimIndex = database.claims.findIndex(c => c.id === claimId);
  if (claimIndex === -1) {
    return res.status(404).json({ success: false, message: 'Claim not found' });
  }
  
  const claim = database.claims[claimIndex];
  
  // Update claim status
  database.claims[claimIndex].status = 'approved';
  database.claims[claimIndex].approvedAt = new Date().toISOString();
  
  // Create new class
  const newClass = {
    id: uuidv4(),
    studentId: claim.studentId,
    instructorId: instructorId,
    subject: database.students.find(s => s.id === claim.studentId).subject,
    dateTime: claim.dateTime,
    duration: claim.duration,
    status: 'scheduled',
    cost: 95,
    rescheduledFrom: claim.originalClassId,
    commitment: claim.commitment
  };
  database.classes.push(newClass);
  
  // Update old class
  if (claim.originalClassId) {
    const oldClassIndex = database.classes.findIndex(c => c.id === claim.originalClassId);
    if (oldClassIndex !== -1) {
      database.classes[oldClassIndex].status = 'rescheduled';
      database.classes[oldClassIndex].rescheduledTo = newClass.id;
    }
  }
  
  // Update analytics
  database.analytics.totalReschedules++;
  database.analytics.successfulReschedules++;
  
  // Create notification
  const notification = {
    id: uuidv4(),
    type: 'claim-approved',
    userId: claim.studentId,
    userType: 'student',
    message: `Your instructor approved your availability slot for ${new Date(claim.dateTime).toLocaleString()}`,
    timestamp: new Date().toISOString(),
    read: false
  };
  database.notifications.push(notification);
  
  res.json({ success: true, class: newClass });
});

app.post('/api/instructor/add-slot', (req, res) => {
  const { instructorId, dateTime, duration } = req.body;
  
  const instructor = database.instructors.find(i => i.id === instructorId);
  if (!instructor) {
    return res.status(404).json({ success: false, message: 'Instructor not found' });
  }
  
  const newSlot = {
    id: uuidv4(),
    instructorId: instructorId,
    dateTime: dateTime,
    duration: duration || 60,
    status: 'available',
    subject: instructor.subject,
    createdAt: new Date().toISOString()
  };
  
  database.slots.push(newSlot);
  
  res.json({ success: true, slot: newSlot });
});

app.get('/api/instructor/:instructorId/analytics', (req, res) => {
  const { instructorId } = req.params;
  
  const instructorClasses = database.classes.filter(c => c.instructorId === instructorId);
  const cancelled = instructorClasses.filter(c => c.status === 'cancelled').length;
  const rescheduled = instructorClasses.filter(c => c.status === 'rescheduled').length;
  const scheduled = instructorClasses.filter(c => c.status === 'scheduled').length;
  
  const revenueRecovered = rescheduled * 95;
  const potentialLoss = cancelled * 95;
  
  res.json({
    totalClasses: instructorClasses.length,
    scheduled: scheduled,
    cancelled: cancelled,
    rescheduled: rescheduled,
    rescheduleRate: instructorClasses.length > 0 ? ((rescheduled / (cancelled + rescheduled)) * 100).toFixed(1) : 0,
    revenueRecovered: revenueRecovered,
    potentialLoss: potentialLoss
  });
});

// ============= NOTIFICATION ENDPOINTS =============

app.get('/api/notifications/:userId', (req, res) => {
  const { userId } = req.params;
  
  const userNotifications = database.notifications
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  res.json(userNotifications);
});

app.post('/api/notifications/:notificationId/read', (req, res) => {
  const { notificationId } = req.params;
  
  const notificationIndex = database.notifications.findIndex(n => n.id === notificationId);
  if (notificationIndex !== -1) {
    database.notifications[notificationIndex].read = true;
  }
  
  res.json({ success: true });
});

// ============= ANALYTICS ENDPOINTS =============

app.get('/api/analytics/global', (req, res) => {
  const totalClasses = database.classes.length;
  const cancelled = database.classes.filter(c => c.status === 'cancelled').length;
  const rescheduled = database.classes.filter(c => c.status === 'rescheduled').length;
  const noShows = database.classes.filter(c => c.status === 'no-show').length;
  
  const rescheduleRate = (cancelled + rescheduled) > 0 ? ((rescheduled / (cancelled + rescheduled)) * 100).toFixed(1) : 0;
  const noShowRate = totalClasses > 0 ? ((noShows / totalClasses) * 100).toFixed(1) : 0;
  
  const revenueRecovered = rescheduled * 95;
  const revenueLost = (cancelled - rescheduled + noShows) * 95;
  
  res.json({
    totalClasses,
    cancelled,
    rescheduled,
    noShows,
    rescheduleRate,
    noShowRate,
    revenueRecovered,
    revenueLost,
    targetRescheduleRate: 90,
    targetNoShowRate: 5
  });
});

// ============= UTILITY ENDPOINTS =============

app.get('/api/students', (req, res) => {
  res.json(database.students);
});

app.get('/api/instructors', (req, res) => {
  res.json(database.instructors);
});

app.post('/api/reset-data', (req, res) => {
  initializeMockData();
  res.json({ success: true, message: 'Data reset successfully' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Mock data initialized with:');
  console.log(`- ${database.students.length} students`);
  console.log(`- ${database.instructors.length} instructors`);
  console.log(`- ${database.classes.length} classes`);
  console.log(`- ${database.slots.length} available slots`);
});