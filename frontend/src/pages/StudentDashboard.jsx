import { useState, useEffect } from 'react';
import { Calendar, Clock, AlertCircle, CheckCircle, X, Bell, LogOut } from 'lucide-react';
import { 
  getStudentClasses, 
  cancelClass, 
  getAvailableSlots, 
  claimSlot,
  submitAvailability,
  getNotifications 
} from '../services/api';

function StudentDashboard({ user, onLogout }) {
  const [classes, setClasses] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleOption, setRescheduleOption] = useState('claim');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [commitment, setCommitment] = useState(false);
  const [availabilitySlots, setAvailabilitySlots] = useState([
    { dateTime: '', id: 1 },
    { dateTime: '', id: 2 },
    { dateTime: '', id: 3 }
  ]);

  useEffect(() => {
    loadData();
  }, [user.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [classesData, slotsData, notificationsData] = await Promise.all([
        getStudentClasses(user.id),
        getAvailableSlots(user.id),
        getNotifications(user.id)
      ]);
      setClasses(classesData);
      setAvailableSlots(slotsData);
      setNotifications(notificationsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = (classItem) => {
    setSelectedClass(classItem);
    setShowCancelModal(true);
  };

  const handleCancelConfirm = async () => {
    try {
      await cancelClass(selectedClass.id, user.id, cancelReason);
      setShowCancelModal(false);
      setShowRescheduleModal(true);
      setCancelReason('');
      await loadData();
    } catch (error) {
      console.error('Error cancelling class:', error);
      alert('Failed to cancel class. Please try again.');
    }
  };

  const handleClaimSlot = async (slot) => {
    if (!commitment) {
      alert('Please confirm your commitment to attend the rescheduled class.');
      return;
    }

    try {
      await claimSlot(slot.id, user.id, selectedClass?.id, commitment);
      setShowRescheduleModal(false);
      setSelectedSlot(null);
      setCommitment(false);
      await loadData();
      alert('Class successfully rescheduled!');
    } catch (error) {
      console.error('Error claiming slot:', error);
      alert('Failed to claim slot. It may have been taken by another student.');
    }
  };

  const handleSubmitAvailability = async () => {
    const validSlots = availabilitySlots.filter(s => s.dateTime);
    
    if (validSlots.length < 3) {
      alert('Please provide at least 3 availability slots.');
      return;
    }

    if (!commitment) {
      alert('Please confirm your commitment to attend the rescheduled class.');
      return;
    }

    try {
      await submitAvailability(user.id, selectedClass?.id, validSlots, commitment);
      setShowAvailabilityModal(false);
      setShowRescheduleModal(false);
      setAvailabilitySlots([
        { dateTime: '', id: 1 },
        { dateTime: '', id: 2 },
        { dateTime: '', id: 3 }
      ]);
      setCommitment(false);
      await loadData();
      alert('Availability submitted! Your instructor will review and claim a slot.');
    } catch (error) {
      console.error('Error submitting availability:', error);
      alert('Failed to submit availability. Please try again.');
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

  const getStatusBadge = (status) => {
    const badges = {
      scheduled: { class: 'badge-success', text: 'Scheduled' },
      cancelled: { class: 'badge-danger', text: 'Cancelled' },
      rescheduled: { class: 'badge-info', text: 'Rescheduled' },
      'pending-reschedule': { class: 'badge-warning', text: 'Pending Reschedule' }
    };
    const badge = badges[status] || { class: 'badge-info', text: status };
    return <span className={`badge ${badge.class}`}>{badge.text}</span>;
  };

  const upcomingClasses = classes.filter(c => c.status === 'scheduled' && new Date(c.dateTime) > new Date());
  const pastClasses = classes.filter(c => new Date(c.dateTime) < new Date() || c.status !== 'scheduled');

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
              <div className="user-role">Student • {user.subject}</div>
              <div style={{ fontSize: '0.75rem', color: '#999' }}>
                Instructor: {user.instructorName}
              </div>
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

        {/* Upcoming Classes */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar size={24} />
              Upcoming Classes
            </h2>
          </div>
          <div className="card-body">
            {upcomingClasses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📅</div>
                <div className="empty-state-title">No Upcoming Classes</div>
                <div className="empty-state-text">
                  You don't have any scheduled classes at the moment.
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {upcomingClasses.map(classItem => (
                  <div 
                    key={classItem.id}
                    style={{
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '1.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}
                  >
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#333' }}>
                          {classItem.subject}
                        </h3>
                        {getStatusBadge(classItem.status)}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', fontSize: '0.875rem' }}>
                        <Clock size={16} />
                        {formatDateTime(classItem.dateTime)}
                      </div>
                      <div style={{ color: '#666', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        Instructor: {classItem.instructorName}
                      </div>
                      <div style={{ color: '#667eea', fontSize: '0.875rem', fontWeight: '600', marginTop: '0.25rem' }}>
                        ${classItem.cost}
                      </div>
                    </div>
                    <div>
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancelClick(classItem)}
                      >
                        <X size={16} />
                        Cancel & Reschedule
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Past/Cancelled Classes */}
        {pastClasses.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Clock size={24} />
                Past & Cancelled Classes
              </h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {pastClasses.slice(0, 5).map(classItem => (
                  <div 
                    key={classItem.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      opacity: 0.7
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '600', color: '#333' }}>
                        {classItem.subject}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#666' }}>
                        {formatDateTime(classItem.dateTime)}
                      </div>
                    </div>
                    {getStatusBadge(classItem.status)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Cancel Class</h3>
                <button className="modal-close" onClick={() => setShowCancelModal(false)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-body">
                <div className="alert alert-warning">
                  <AlertCircle size={20} />
                  <div>
                    Cancelling this class will require you to reschedule immediately to avoid losing your lesson.
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Reason for Cancellation (Optional)</label>
                  <textarea
                    className="form-textarea"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Let your instructor know why you need to cancel..."
                  />
                </div>

                <div style={{ 
                  background: '#f9fafb', 
                  padding: '1rem', 
                  borderRadius: '8px',
                  marginTop: '1rem'
                }}>
                  <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Class Details:</div>
                  <div style={{ fontSize: '0.875rem', color: '#666' }}>
                    <div>{selectedClass?.subject}</div>
                    <div>{formatDateTime(selectedClass?.dateTime)}</div>
                    <div>Instructor: {selectedClass?.instructorName}</div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowCancelModal(false)}>
                  Keep Class
                </button>
                <button className="btn btn-danger" onClick={handleCancelConfirm}>
                  Cancel & Reschedule
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reschedule Options Modal */}
        {showRescheduleModal && (
          <div className="modal-overlay" onClick={() => setShowRescheduleModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Reschedule Your Class</h3>
                <button className="modal-close" onClick={() => setShowRescheduleModal(false)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-body">
                <div className="alert alert-info">
                  <CheckCircle size={20} />
                  <div>
                    Choose how you'd like to reschedule your class
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Reschedule Option</label>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <button
                      className={rescheduleOption === 'claim' ? 'btn btn-primary' : 'btn btn-outline'}
                      onClick={() => setRescheduleOption('claim')}
                      style={{ flex: 1 }}
                    >
                      Claim Available Slot
                    </button>
                    <button
                      className={rescheduleOption === 'submit' ? 'btn btn-primary' : 'btn btn-outline'}
                      onClick={() => setRescheduleOption('submit')}
                      style={{ flex: 1 }}
                    >
                      Submit Availability
                    </button>
                  </div>
                </div>

                {rescheduleOption === 'claim' ? (
                  <div>
                    <h4 style={{ fontWeight: '600', marginBottom: '1rem' }}>
                      Available Slots from {user.instructorName}
                    </h4>
                    {availableSlots.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-state-text">
                          No available slots at the moment. Try submitting your availability instead.
                        </div>
                      </div>
                    ) : (
                      <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {availableSlots.slice(0, 10).map(slot => (
                            <button
                              key={slot.id}
                              className={selectedSlot?.id === slot.id ? 'btn btn-primary' : 'btn btn-outline'}
                              onClick={() => setSelectedSlot(slot)}
                              style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                            >
                              <Clock size={16} />
                              {formatDateTime(slot.dateTime)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedSlot && (
                      <div style={{ marginTop: '1rem' }}>
                        <label className="form-checkbox">
                          <input
                            type="checkbox"
                            checked={commitment}
                            onChange={(e) => setCommitment(e.target.checked)}
                          />
                          <span>
                            I commit to attend this class or forfeit the lesson
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <button
                      className="btn btn-primary w-full"
                      onClick={() => {
                        setShowRescheduleModal(false);
                        setShowAvailabilityModal(true);
                      }}
                    >
                      Submit Your Availability
                    </button>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowRescheduleModal(false)}>
                  Cancel
                </button>
                {rescheduleOption === 'claim' && selectedSlot && (
                  <button 
                    className="btn btn-success" 
                    onClick={() => handleClaimSlot(selectedSlot)}
                    disabled={!commitment}
                  >
                    Confirm Reschedule
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Submit Availability Modal */}
        {showAvailabilityModal && (
          <div className="modal-overlay" onClick={() => setShowAvailabilityModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Submit Your Availability</h3>
                <button className="modal-close" onClick={() => setShowAvailabilityModal(false)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-body">
                <div className="alert alert-info">
                  <AlertCircle size={20} />
                  <div>
                    Provide 3-5 time slots when you're available. Your instructor will claim one that works for them.
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Available Times</label>
                  {availabilitySlots.map((slot, index) => (
                    <div key={slot.id} style={{ marginBottom: '0.75rem' }}>
                      <input
                        type="datetime-local"
                        className="form-input"
                        value={slot.dateTime}
                        onChange={(e) => {
                          const newSlots = [...availabilitySlots];
                          newSlots[index].dateTime = e.target.value;
                          setAvailabilitySlots(newSlots);
                        }}
                        min={new Date().toISOString().slice(0, 16)}
                      />
                    </div>
                  ))}
                  {availabilitySlots.length < 5 && (
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => setAvailabilitySlots([
                        ...availabilitySlots,
                        { dateTime: '', id: availabilitySlots.length + 1 }
                      ])}
                    >
                      + Add Another Slot
                    </button>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-checkbox">
                    <input
                      type="checkbox"
                      checked={commitment}
                      onChange={(e) => setCommitment(e.target.checked)}
                    />
                    <span>
                      I commit to attend the rescheduled class or forfeit the lesson
                    </span>
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowAvailabilityModal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-success" 
                  onClick={handleSubmitAvailability}
                  disabled={!commitment || availabilitySlots.filter(s => s.dateTime).length < 3}
                >
                  Submit Availability
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;