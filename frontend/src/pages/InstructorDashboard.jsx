import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, TrendingUp, CheckCircle, X, Bell, LogOut, Plus } from 'lucide-react';
import { 
  getInstructorSchedule,
  getInstructorAvailableSlots,
  getPendingClaims,
  approveClaimSlot,
  addInstructorSlot,
  getInstructorAnalytics,
  getNotifications
} from '../services/api';

function InstructorDashboard({ user, onLogout }) {
  const [schedule, setSchedule] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [pendingClaims, setPendingClaims] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [newSlotDateTime, setNewSlotDateTime] = useState('');
  const [activeTab, setActiveTab] = useState('schedule');

  useEffect(() => {
    loadData();
  }, [user.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [scheduleData, slotsData, claimsData, analyticsData, notificationsData] = await Promise.all([
        getInstructorSchedule(user.id),
        getInstructorAvailableSlots(user.id),
        getPendingClaims(user.id),
        getInstructorAnalytics(user.id),
        getNotifications(user.id)
      ]);
      setSchedule(scheduleData);
      setAvailableSlots(slotsData);
      setPendingClaims(claimsData);
      setAnalytics(analyticsData);
      setNotifications(notificationsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveClaim = async (claim) => {
    if (!window.confirm(`Approve ${claim.studentName}'s availability slot for ${formatDateTime(claim.dateTime)}?`)) {
      return;
    }

    try {
      await approveClaimSlot(claim.id, user.id);
      await loadData();
      alert('Claim approved successfully!');
    } catch (error) {
      console.error('Error approving claim:', error);
      alert('Failed to approve claim. Please try again.');
    }
  };

  const handleAddSlot = async () => {
    if (!newSlotDateTime) {
      alert('Please select a date and time for the new slot.');
      return;
    }

    try {
      await addInstructorSlot(user.id, newSlotDateTime, 60);
      setShowAddSlotModal(false);
      setNewSlotDateTime('');
      await loadData();
      alert('Slot added successfully!');
    } catch (error) {
      console.error('Error adding slot:', error);
      alert('Failed to add slot. Please try again.');
    }
  };

  const formatDateTime = (dateTime) => {
    const date = new Date(dateTime);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateTime) => {
    const date = new Date(dateTime);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateTime) => {
    const date = new Date(dateTime);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Group schedule by date
  const groupedSchedule = schedule.reduce((acc, classItem) => {
    const date = formatDate(classItem.dateTime);
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(classItem);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Navigation */}
        <nav className="navbar">
          <div className="navbar-brand">
            <Calendar size={32} />
            ClassReschedule
          </div>
          <div className="navbar-user">
            <div className="user-info">
              <div className="user-name">{user.name}</div>
              <div className="user-role">Instructor • {user.subject}</div>
            </div>
            <button className="btn-logout" onClick={onLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </nav>

        {/* Notifications */}
        {notifications.filter(n => !n.read).length > 0 && (
          <div className="alert alert-info">
            <Bell size={20} />
            <div>
              <strong>You have {notifications.filter(n => !n.read).length} new notification(s)</strong>
              <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {notifications.filter(n => !n.read)[0]?.message}
              </div>
            </div>
          </div>
        )}

        {/* Analytics Cards */}
        {analytics && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{analytics.scheduled}</div>
              <div className="stat-label">Scheduled Classes</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{analytics.rescheduled}</div>
              <div className="stat-label">Rescheduled</div>
              <div className="stat-change positive">
                {analytics.rescheduleRate}% success rate
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-value">${analytics.revenueRecovered}</div>
              <div className="stat-label">Revenue Recovered</div>
              <div className="stat-change positive">
                From {analytics.rescheduled} reschedules
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{availableSlots.length}</div>
              <div className="stat-label">Available Slots</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{pendingClaims.length}</div>
              <div className="stat-label">Pending Claims</div>
              {pendingClaims.length > 0 && (
                <div className="stat-change negative">
                  Needs review
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          marginBottom: '1.5rem',
          borderBottom: '2px solid #e5e7eb'
        }}>
          <button
            className={activeTab === 'schedule' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
            onClick={() => setActiveTab('schedule')}
            style={{ borderRadius: '8px 8px 0 0' }}
          >
            <Calendar size={16} />
            My Schedule
          </button>
          <button
            className={activeTab === 'claims' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
            onClick={() => setActiveTab('claims')}
            style={{ borderRadius: '8px 8px 0 0' }}
          >
            <Users size={16} />
            Pending Claims ({pendingClaims.length})
          </button>
          <button
            className={activeTab === 'slots' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
            onClick={() => setActiveTab('slots')}
            style={{ borderRadius: '8px 8px 0 0' }}
          >
            <Clock size={16} />
            Available Slots ({availableSlots.length})
          </button>
          <button
            className={activeTab === 'analytics' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
            onClick={() => setActiveTab('analytics')}
            style={{ borderRadius: '8px 8px 0 0' }}
          >
            <TrendingUp size={16} />
            Analytics
          </button>
        </div>

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Calendar size={24} />
                My Schedule
              </h2>
            </div>
            <div className="card-body">
              {schedule.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📅</div>
                  <div className="empty-state-title">No Scheduled Classes</div>
                  <div className="empty-state-text">
                    You don't have any scheduled classes at the moment.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {Object.entries(groupedSchedule).map(([date, classes]) => (
                    <div key={date}>
                      <h3 style={{ 
                        fontSize: '1.125rem', 
                        fontWeight: '600', 
                        color: '#667eea',
                        marginBottom: '0.75rem',
                        paddingBottom: '0.5rem',
                        borderBottom: '2px solid #e5e7eb'
                      }}>
                        {date}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {classes.map(classItem => (
                          <div 
                            key={classItem.id}
                            style={{
                              border: '2px solid #e5e7eb',
                              borderRadius: '8px',
                              padding: '1rem',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              background: 'white'
                            }}
                          >
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ 
                                  background: '#667eea', 
                                  color: 'white',
                                  padding: '0.5rem',
                                  borderRadius: '8px',
                                  fontWeight: '600',
                                  minWidth: '80px',
                                  textAlign: 'center'
                                }}>
                                  {formatTime(classItem.dateTime)}
                                </div>
                                <div>
                                  <div style={{ fontWeight: '600', color: '#333' }}>
                                    {classItem.studentName}
                                  </div>
                                  <div style={{ fontSize: '0.875rem', color: '#666' }}>
                                    {classItem.subject} • {classItem.duration} min
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div style={{ 
                              color: '#667eea', 
                              fontWeight: '600',
                              fontSize: '1.125rem'
                            }}>
                              ${classItem.cost}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pending Claims Tab */}
        {activeTab === 'claims' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Users size={24} />
                Pending Student Availability Claims
              </h2>
            </div>
            <div className="card-body">
              {pendingClaims.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">✅</div>
                  <div className="empty-state-title">No Pending Claims</div>
                  <div className="empty-state-text">
                    All student availability submissions have been reviewed.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {pendingClaims.map(claim => (
                    <div 
                      key={claim.id}
                      style={{
                        border: '2px solid #fbbf24',
                        borderRadius: '8px',
                        padding: '1.5rem',
                        background: '#fffbeb'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                        <div>
                          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#333', marginBottom: '0.25rem' }}>
                            {claim.studentName}
                          </h3>
                          <div style={{ fontSize: '0.875rem', color: '#666' }}>
                            {claim.studentEmail}
                          </div>
                        </div>
                        <span className="badge badge-warning">Pending</span>
                      </div>
                      
                      <div style={{ 
                        background: 'white', 
                        padding: '1rem', 
                        borderRadius: '8px',
                        marginBottom: '1rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                          <Clock size={16} color="#667eea" />
                          <span style={{ fontWeight: '600', color: '#333' }}>
                            Proposed Time:
                          </span>
                        </div>
                        <div style={{ fontSize: '1.125rem', color: '#667eea', fontWeight: '600' }}>
                          {formatDateTime(claim.dateTime)}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
                          Duration: {claim.duration} minutes
                        </div>
                      </div>

                      {claim.commitment && (
                        <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
                          <CheckCircle size={16} />
                          <span style={{ fontSize: '0.875rem' }}>
                            Student has committed to attend this class
                          </span>
                        </div>
                      )}

                      <button 
                        className="btn btn-success w-full"
                        onClick={() => handleApproveClaim(claim)}
                      >
                        <CheckCircle size={18} />
                        Approve & Schedule Class
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Available Slots Tab */}
        {activeTab === 'slots' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Clock size={24} />
                My Available Slots
              </h2>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setShowAddSlotModal(true)}
              >
                <Plus size={18} />
                Add Slot
              </button>
            </div>
            <div className="card-body">
              {availableSlots.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📅</div>
                  <div className="empty-state-title">No Available Slots</div>
                  <div className="empty-state-text">
                    Add slots to let students know when you're available for classes.
                  </div>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowAddSlotModal(true)}
                    style={{ marginTop: '1rem' }}
                  >
                    <Plus size={18} />
                    Add Your First Slot
                  </button>
                </div>
              ) : (
                <div className="grid grid-3">
                  {availableSlots.map(slot => (
                    <div 
                      key={slot.id}
                      style={{
                        border: '2px solid #10b981',
                        borderRadius: '8px',
                        padding: '1rem',
                        background: '#d1fae5',
                        textAlign: 'center'
                      }}
                    >
                      <div style={{ 
                        fontSize: '0.875rem', 
                        color: '#065f46',
                        fontWeight: '600',
                        marginBottom: '0.5rem'
                      }}>
                        {formatDate(slot.dateTime)}
                      </div>
                      <div style={{ 
                        fontSize: '1.25rem', 
                        fontWeight: '600',
                        color: '#065f46'
                      }}>
                        {formatTime(slot.dateTime)}
                      </div>
                      <div style={{ 
                        fontSize: '0.75rem', 
                        color: '#065f46',
                        marginTop: '0.5rem'
                      }}>
                        {slot.duration} minutes
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && analytics && (
          <div>
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <TrendingUp size={24} />
                  Performance Analytics
                </h2>
              </div>
              <div className="card-body">
                <div className="grid grid-2">
                  <div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                      Class Statistics
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        background: '#f9fafb',
                        borderRadius: '8px'
                      }}>
                        <span style={{ color: '#666' }}>Total Classes:</span>
                        <span style={{ fontWeight: '600', color: '#333' }}>{analytics.totalClasses}</span>
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        background: '#d1fae5',
                        borderRadius: '8px'
                      }}>
                        <span style={{ color: '#065f46' }}>Scheduled:</span>
                        <span style={{ fontWeight: '600', color: '#065f46' }}>{analytics.scheduled}</span>
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        background: '#dbeafe',
                        borderRadius: '8px'
                      }}>
                        <span style={{ color: '#1e40af' }}>Rescheduled:</span>
                        <span style={{ fontWeight: '600', color: '#1e40af' }}>{analytics.rescheduled}</span>
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        background: '#fee2e2',
                        borderRadius: '8px'
                      }}>
                        <span style={{ color: '#991b1b' }}>Cancelled:</span>
                        <span style={{ fontWeight: '600', color: '#991b1b' }}>{analytics.cancelled}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                      Revenue Impact
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ 
                        padding: '1.5rem',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        borderRadius: '12px',
                        color: 'white',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.5rem' }}>
                          Revenue Recovered
                        </div>
                        <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
                          ${analytics.revenueRecovered}
                        </div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '0.5rem' }}>
                          From {analytics.rescheduled} successful reschedules
                        </div>
                      </div>

                      <div style={{ 
                        padding: '1rem',
                        background: '#f9fafb',
                        borderRadius: '8px',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>
                          Reschedule Success Rate
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
                          {analytics.rescheduleRate}%
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem' }}>
                          Target: 90%
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ 
                  marginTop: '2rem',
                  padding: '1.5rem',
                  background: '#ede9fe',
                  borderRadius: '12px',
                  borderLeft: '4px solid #667eea'
                }}>
                  <h4 style={{ fontWeight: '600', color: '#5b21b6', marginBottom: '0.5rem' }}>
                    💡 Impact Summary
                  </h4>
                  <p style={{ color: '#5b21b6', fontSize: '0.875rem', lineHeight: '1.6' }}>
                    By successfully rescheduling {analytics.rescheduled} classes, you've recovered <strong>${analytics.revenueRecovered}</strong> in revenue 
                    that would have been lost to no-shows. Your {analytics.rescheduleRate}% reschedule rate is 
                    {parseFloat(analytics.rescheduleRate) >= 90 ? ' exceeding' : ' approaching'} the 90% target, 
                    helping reduce downtime and maximize your teaching schedule efficiency.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Slot Modal */}
        {showAddSlotModal && (
          <div className="modal-overlay" onClick={() => setShowAddSlotModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Add Available Slot</h3>
                <button className="modal-close" onClick={() => setShowAddSlotModal(false)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={newSlotDateTime}
                    onChange={(e) => setNewSlotDateTime(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <div className="form-help">
                    Select when you're available for a 60-minute class
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowAddSlotModal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-success" 
                  onClick={handleAddSlot}
                  disabled={!newSlotDateTime}
                >
                  <Plus size={18} />
                  Add Slot
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default InstructorDashboard;