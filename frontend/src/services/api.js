import axios from 'axios';

const API_BASE_URL = 'https://3001-4eebd498-dc6c-482a-b4c7-dc344c9e7813.proxy.daytona.works/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
  withCredentials: false
});

// Authentication
export const login = async (email, userType) => {
  try {
    const response = await api.post('/auth/login', { email, userType });
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

// Student APIs
export const getStudentClasses = async (studentId) => {
  const response = await api.get(`/student/${studentId}/classes`);
  return response.data;
};

export const cancelClass = async (classId, studentId, reason) => {
  const response = await api.post('/student/cancel-class', { classId, studentId, reason });
  return response.data;
};

export const getAvailableSlots = async (studentId) => {
  const response = await api.get(`/student/${studentId}/available-slots`);
  return response.data;
};

export const claimSlot = async (slotId, studentId, classId, commitment) => {
  const response = await api.post('/student/claim-slot', { slotId, studentId, classId, commitment });
  return response.data;
};

export const submitAvailability = async (studentId, classId, availabilitySlots, commitment) => {
  const response = await api.post('/student/submit-availability', { 
    studentId, 
    classId, 
    availabilitySlots, 
    commitment 
  });
  return response.data;
};

// Instructor APIs
export const getInstructorSchedule = async (instructorId) => {
  const response = await api.get(`/instructor/${instructorId}/schedule`);
  return response.data;
};

export const getInstructorAvailableSlots = async (instructorId) => {
  const response = await api.get(`/instructor/${instructorId}/available-slots`);
  return response.data;
};

export const getPendingClaims = async (instructorId) => {
  const response = await api.get(`/instructor/${instructorId}/pending-claims`);
  return response.data;
};

export const approveClaimSlot = async (claimId, instructorId) => {
  const response = await api.post('/instructor/claim-slot', { claimId, instructorId });
  return response.data;
};

export const addInstructorSlot = async (instructorId, dateTime, duration) => {
  const response = await api.post('/instructor/add-slot', { instructorId, dateTime, duration });
  return response.data;
};

export const getInstructorAnalytics = async (instructorId) => {
  const response = await api.get(`/instructor/${instructorId}/analytics`);
  return response.data;
};

// Notifications
export const getNotifications = async (userId) => {
  const response = await api.get(`/notifications/${userId}`);
  return response.data;
};

export const markNotificationRead = async (notificationId) => {
  const response = await api.post(`/notifications/${notificationId}/read`);
  return response.data;
};

// Analytics
export const getGlobalAnalytics = async () => {
  const response = await api.get('/analytics/global');
  return response.data;
};

// Utility
export const getStudents = async () => {
  const response = await api.get('/students');
  return response.data;
};

export const getInstructors = async () => {
  const response = await api.get('/instructors');
  return response.data;
};

export const resetData = async () => {
  const response = await api.post('/reset-data');
  return response.data;
};

export default api;