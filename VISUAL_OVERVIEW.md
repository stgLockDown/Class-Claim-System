# ClassReschedule MVP - Visual Overview

## 🎨 Application Screenshots & Flow Diagrams

---

## 📱 User Interface Overview

### Login Page
```
┌─────────────────────────────────────────────────────────────┐
│                    🗓️  ClassReschedule                       │
│         Centralized Claimable Class Database                │
│                                                              │
│  Reduce no-shows by 90% • Recover lost revenue             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Login to Demo                            │  │
│  │                                                        │  │
│  │  I am a:  [Student] [Instructor]                      │  │
│  │                                                        │  │
│  │  Email: [________________________]                    │  │
│  │                                                        │  │
│  │         [Login]                                        │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Quick Login - Students        Quick Login - Instructors    │
│  • Alex Martinez - Coding      • Sarah Johnson - Coding    │
│  • Jordan Lee - Coding         • Michael Chen - Math       │
│  • Taylor Brown - Math         • Emily Rodriguez - Science │
└─────────────────────────────────────────────────────────────┘
```

---

## 👨‍🎓 Student Dashboard

### Main View
```
┌─────────────────────────────────────────────────────────────┐
│  🗓️ ClassReschedule          Alex Martinez | Student        │
│                               Instructor: Sarah Johnson      │
│                                                    [Logout]  │
├─────────────────────────────────────────────────────────────┤
│  🔔 You have 2 new notifications                            │
│     Class cancelled successfully. Please reschedule...      │
├─────────────────────────────────────────────────────────────┤
│  📅 Upcoming Classes                                        │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Coding                                    [Scheduled] │ │
│  │  🕐 Mon, Jan 15, 10:00 AM                             │ │
│  │  Instructor: Sarah Johnson                            │ │
│  │  $95                          [Cancel & Reschedule]   │ │
│  └───────────────────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Coding                                    [Scheduled] │ │
│  │  🕐 Thu, Jan 18, 2:00 PM                              │ │
│  │  Instructor: Sarah Johnson                            │ │
│  │  $95                          [Cancel & Reschedule]   │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Cancel & Reschedule Flow
```
Step 1: Cancel Confirmation
┌─────────────────────────────────────────┐
│  Cancel Class                      [×]  │
├─────────────────────────────────────────┤
│  ⚠️  Cancelling requires immediate      │
│     reschedule to avoid losing lesson   │
│                                          │
│  Reason (Optional):                     │
│  [_________________________________]    │
│                                          │
│  Class Details:                         │
│  • Coding                               │
│  • Mon, Jan 15, 10:00 AM                │
│  • Instructor: Sarah Johnson            │
│                                          │
│  [Keep Class] [Cancel & Reschedule]    │
└─────────────────────────────────────────┘

Step 2: Reschedule Options
┌─────────────────────────────────────────┐
│  Reschedule Your Class             [×]  │
├─────────────────────────────────────────┤
│  ℹ️  Choose how to reschedule           │
│                                          │
│  [Claim Available Slot]                 │
│  [Submit Availability]                  │
│                                          │
│  Available Slots from Sarah Johnson:    │
│  ┌─────────────────────────────────┐   │
│  │ 🕐 Tue, Jan 16, 2:00 PM         │   │
│  ├─────────────────────────────────┤   │
│  │ 🕐 Wed, Jan 17, 10:00 AM        │   │
│  ├─────────────────────────────────┤   │
│  │ 🕐 Thu, Jan 18, 3:00 PM         │   │
│  └─────────────────────────────────┘   │
│                                          │
│  ☑️ I commit to attend or forfeit       │
│                                          │
│  [Cancel] [Confirm Reschedule]         │
└─────────────────────────────────────────┘
```

---

## 👨‍🏫 Instructor Dashboard

### Main View with Analytics
```
┌─────────────────────────────────────────────────────────────┐
│  🗓️ ClassReschedule          Sarah Johnson | Instructor     │
│                               Subject: Coding      [Logout]  │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │    5     │ │    3     │ │  $285    │ │    8     │      │
│  │Scheduled │ │Rescheduled│ │ Revenue  │ │Available │      │
│  │          │ │ 100% rate │ │Recovered │ │  Slots   │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
├─────────────────────────────────────────────────────────────┤
│  [My Schedule] [Pending Claims (2)] [Available Slots] [Analytics]│
├─────────────────────────────────────────────────────────────┤
│  📅 My Schedule                                             │
│                                                              │
│  Monday, January 15                                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  [10:00 AM]  Alex Martinez                           │  │
│  │              Coding • 60 min                    $95  │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  [2:00 PM]   Jordan Lee                              │  │
│  │              Coding • 60 min                    $95  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Tuesday, January 16                                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  [11:00 AM]  Riley Thomas                            │  │
│  │              Coding • 60 min                    $95  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Pending Claims View
```
┌─────────────────────────────────────────────────────────────┐
│  👥 Pending Student Availability Claims                     │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Alex Martinez                          [Pending]     │ │
│  │  alex.m@student.com                                   │ │
│  │                                                        │ │
│  │  🕐 Proposed Time:                                    │ │
│  │     Wed, Jan 17, 3:00 PM                             │ │
│  │     Duration: 60 minutes                              │ │
│  │                                                        │ │
│  │  ✅ Student has committed to attend this class        │ │
│  │                                                        │ │
│  │  [Approve & Schedule Class]                           │ │
│  └───────────────────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Jordan Lee                             [Pending]     │ │
│  │  jordan.l@student.com                                 │ │
│  │                                                        │ │
│  │  🕐 Proposed Time:                                    │ │
│  │     Thu, Jan 18, 11:00 AM                            │ │
│  │     Duration: 60 minutes                              │ │
│  │                                                        │ │
│  │  ✅ Student has committed to attend this class        │ │
│  │                                                        │ │
│  │  [Approve & Schedule Class]                           │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 User Flow Diagrams

### Student Cancellation & Reschedule Flow
```
┌─────────────┐
│   Student   │
│   Logs In   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Views    │
│  Upcoming   │
│   Classes   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Clicks    │
│  "Cancel &  │
│ Reschedule" │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Confirms   │
│Cancellation │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────┐
│  Choose Reschedule Option:  │
│  ┌─────────┐  ┌───────────┐│
│  │  Claim  │  │  Submit   ││
│  │  Slot   │  │Availability││
│  └────┬────┘  └─────┬─────┘│
└───────┼─────────────┼──────┘
        │             │
        ▼             ▼
   ┌─────────┐   ┌─────────┐
   │ Browse  │   │ Provide │
   │Available│   │  3-5    │
   │  Slots  │   │  Times  │
   └────┬────┘   └────┬────┘
        │             │
        ▼             ▼
   ┌─────────┐   ┌─────────┐
   │  Select │   │ Submit  │
   │  Slot   │   │  Times  │
   └────┬────┘   └────┬────┘
        │             │
        ▼             ▼
   ┌──────────────────────┐
   │ Check Commitment Box │
   └──────────┬───────────┘
              │
              ▼
        ┌──────────┐
        │ Confirm  │
        │Reschedule│
        └─────┬────┘
              │
              ▼
        ┌──────────┐
        │  Class   │
        │Rescheduled│
        │ Success! │
        └──────────┘
```

### Instructor Claim Approval Flow
```
┌─────────────┐
│ Instructor  │
│   Logs In   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Views    │
│  Dashboard  │
│  Analytics  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Clicks    │
│  "Pending   │
│   Claims"   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Reviews   │
│   Student   │
│Availability │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Clicks    │
│  "Approve & │
│  Schedule"  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Class     │
│ Scheduled   │
│  Success!   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Student    │
│  Notified   │
│  Calendar   │
│   Updated   │
└─────────────┘
```

---

## 📊 Data Flow Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Frontend (React)                         │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │  Student   │  │ Instructor │  │   Admin    │            │
│  │ Dashboard  │  │ Dashboard  │  │ Analytics  │            │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘            │
└────────┼───────────────┼───────────────┼────────────────────┘
         │               │               │
         └───────────────┴───────────────┘
                         │
                    [API Calls]
                         │
┌────────────────────────┼────────────────────────────────────┐
│                        ▼                                     │
│              Backend API (Express)                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Authentication  │  Classes  │  Slots  │  Claims     │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Notifications  │  Analytics  │  Calendar Sync       │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                    [Data Access]
                         │
┌────────────────────────┼────────────────────────────────────┐
│                        ▼                                     │
│              Database (In-Memory)                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Students │  │Instructors│  │  Classes │  │   Slots  │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                 │
│  │  Claims  │  │Notifications│ │Analytics │                 │
│  └──────────┘  └──────────┘  └──────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔌 Integration Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  ClassReschedule MVP                         │
└────────────┬────────────────────────────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
    ▼                 ▼
┌─────────┐      ┌─────────┐
│Firebase/│      │ Google  │
│PostgreSQL│     │Calendar │
│         │      │   API   │
└────┬────┘      └────┬────┘
     │                │
     │    ┌───────────┴───────────┐
     │    │                       │
     ▼    ▼                       ▼
┌─────────────┐            ┌─────────────┐
│   Twilio    │            │  SendGrid   │
│    (SMS)    │            │   (Email)   │
└──────┬──────┘            └──────┬──────┘
       │                          │
       └──────────┬───────────────┘
                  │
                  ▼
         ┌────────────────┐
         │  Notification  │
         │     System     │
         └────────┬───────┘
                  │
                  ▼
         ┌────────────────┐
         │   CRM System   │
         │  Integration   │
         └────────────────┘
```

---

## 📈 Analytics Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Performance Analytics                                       │
├─────────────────────────────────────────────────────────────┤
│  Class Statistics              Revenue Impact               │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │ Total: 15        │         │   $285 Recovered │         │
│  │ Scheduled: 5     │         │   From 3 Classes │         │
│  │ Rescheduled: 3   │         │                  │         │
│  │ Cancelled: 7     │         │  100% Success    │         │
│  └──────────────────┘         │     Rate         │         │
│                                └──────────────────┘         │
│                                                              │
│  💡 Impact Summary                                          │
│  By successfully rescheduling 3 classes, you've recovered  │
│  $285 in revenue that would have been lost to no-shows.    │
│  Your 100% reschedule rate exceeds the 90% target!         │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Color Scheme

```
Primary Colors:
• Purple: #667eea (Primary actions, branding)
• Dark Purple: #5568d3 (Hover states)

Status Colors:
• Success: #10b981 (Scheduled, approved)
• Warning: #fbbf24 (Pending, needs attention)
• Danger: #ef4444 (Cancelled, errors)
• Info: #3b82f6 (Rescheduled, information)

Neutral Colors:
• Dark: #333333 (Text)
• Medium: #666666 (Secondary text)
• Light: #e5e7eb (Borders)
• Background: #f9fafb (Cards, sections)
```

---

## 📱 Responsive Design

```
Desktop (>1024px)
┌────────────────────────────────────────┐
│  [Navigation Bar - Full Width]         │
├────────────────────────────────────────┤
│  [Content - 3 Column Grid]             │
│  ┌──────┐  ┌──────┐  ┌──────┐        │
│  │Card 1│  │Card 2│  │Card 3│        │
│  └──────┘  └──────┘  └──────┘        │
└────────────────────────────────────────┘

Tablet (768px - 1024px)
┌──────────────────────────┐
│  [Navigation - Stacked]  │
├──────────────────────────┤
│  [Content - 2 Column]    │
│  ┌──────┐  ┌──────┐     │
│  │Card 1│  │Card 2│     │
│  └──────┘  └──────┘     │
│  ┌──────┐               │
│  │Card 3│               │
│  └──────┘               │
└──────────────────────────┘

Mobile (<768px)
┌──────────────┐
│[Nav Compact] │
├──────────────┤
│[1 Column]    │
│┌────────────┐│
││  Card 1    ││
│└────────────┘│
│┌────────────┐│
││  Card 2    ││
│└────────────┘│
│┌────────────┐│
││  Card 3    ││
│└────────────┘│
└──────────────┘
```

---

**This visual overview provides a comprehensive view of the application's UI/UX design and architecture.**