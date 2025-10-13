import { useState, useEffect } from 'react';
import { Calendar, Users, LogIn } from 'lucide-react';
import { login, getStudents, getInstructors } from '../services/api';

function Login({ onLogin }) {
  const [userType, setUserType] = useState('student');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      console.log('Loading users...');
      const [studentsData, instructorsData] = await Promise.all([
        getStudents(),
        getInstructors()
      ]);
      console.log('Students loaded:', studentsData);
      console.log('Instructors loaded:', instructorsData);
      setStudents(studentsData);
      setInstructors(instructorsData);
    } catch (err) {
      console.error('Error loading users:', err);
      // Set fallback data if API fails
      setStudents([
        { id: 'stud-1', name: 'Alex Martinez', email: 'alex.m@student.com', subject: 'Coding' },
        { id: 'stud-2', name: 'Jordan Lee', email: 'jordan.l@student.com', subject: 'Coding' },
        { id: 'stud-3', name: 'Taylor Brown', email: 'taylor.b@student.com', subject: 'Math' }
      ]);
      setInstructors([
        { id: 'inst-1', name: 'Sarah Johnson', email: 'sarah.j@company.com', subject: 'Coding' },
        { id: 'inst-2', name: 'Michael Chen', email: 'michael.c@company.com', subject: 'Math' },
        { id: 'inst-3', name: 'Emily Rodriguez', email: 'emily.r@company.com', subject: 'Science' }
      ]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(email, userType);
      if (response.success) {
        onLogin(response.user);
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (userEmail, userTypeParam) => {
    setEmail(userEmail);
    if (userTypeParam) {
      setUserType(userTypeParam);
    }
  };

  return (
    <div className="app-container">
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <Calendar size={48} color="white" />
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
              ClassReschedule
            </h1>
          </div>
          <p style={{ fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.9)' }}>
            Demo Login
          </p>
        </div>

        {/* Login Card */}
        <div className="card" style={{ maxWidth: '400px', margin: '0 auto 2rem' }}>
          <div className="card-header">
            <h2 className="card-title">
              <LogIn size={24} />
              Login
            </h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              {/* User Type Selection */}
              <div className="form-group">
                <label className="form-label">I am a:</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="button"
                    className={userType === 'student' ? 'btn btn-primary' : 'btn btn-outline'}
                    onClick={() => setUserType('student')}
                    style={{ flex: 1 }}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    className={userType === 'instructor' ? 'btn btn-primary' : 'btn btn-outline'}
                    onClick={() => setUserType('instructor')}
                    style={{ flex: 1 }}
                  >
                    Instructor
                  </button>
                </div>
              </div>

              {/* Email Input */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={`Enter your ${userType} email`}
                  required
                />
              </div>

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          </div>
        </div>

        {/* Quick Login Options */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Demo Quick Login</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
              <div style={{ minWidth: '200px' }}>
                <h4 style={{ marginBottom: '0.5rem', color: '#667eea' }}>Students</h4>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setUserType('student');
                    quickLogin('alex.m@student.com');
                  }}
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                >
                  Alex Martinez
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setUserType('student');
                    quickLogin('jordan.l@student.com');
                  }}
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                >
                  Jordan Lee
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setUserType('student');
                    quickLogin('taylor.b@student.com');
                  }}
                  style={{ width: '100%' }}
                >
                  Taylor Brown
                </button>
              </div>
              <div style={{ minWidth: '200px' }}>
                <h4 style={{ marginBottom: '0.5rem', color: '#667eea' }}>Instructors</h4>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setUserType('instructor');
                    quickLogin('sarah.j@company.com');
                  }}
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                >
                  Sarah Johnson
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setUserType('instructor');
                    quickLogin('michael.c@company.com');
                  }}
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                >
                  Michael Chen
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setUserType('instructor');
                    quickLogin('emily.r@company.com');
                  }}
                  style={{ width: '100%' }}
                >
                  Emily Rodriguez
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;