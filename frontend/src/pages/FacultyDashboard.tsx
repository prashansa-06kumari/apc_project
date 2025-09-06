import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/auth';
import api from '../utils/api';
import './Dashboard.css';

interface FacultyProfile {
  id: number;
  name: string;
  employeeId: string;
  department: string;
  email: string;
  phone: string;
  address: string;
  designation: string;
  qualification: string;
  experience: string;
  coursesTaught: string;
}

interface TimetableEntry {
  id: number;
  subject: string;
  teacher: string;
  classroom: string;
  startTime: string;
  endTime: string;
  dayOfWeek: string;
}

interface Assignment {
  id: number;
  title: string;
  description: string;
  subject: string;
  dueDate: string;
  maxMarks: number;
  assignedBy: string;
}

interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  studentId: number;
  submissionText: string;
  submittedAt: string;
  marksObtained: number;
  feedback: string;
  status: string;
}

interface Mark {
  id: number;
  studentId: number;
  subject: string;
  examType: string;
  marksObtained: number;
  maxMarks: number;
  semester: string;
  academicYear: string;
}

interface AttendanceRecord {
  id: number;
  studentId: number;
  subject: string;
  date: string;
  status: string;
  markedBy: string;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  createdAt: string;
  createdBy: string;
}

interface Subject {
  id: number;
  subjectCode: string;
  subjectName: string;
  department: string;
  credits: number;
  semester: string;
  academicYear: string;
}

const FacultyDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<FacultyProfile | null>(null);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);

  // Form states
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    subject: '',
    maxMarks: '',
    dueDate: ''
  });
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    targetRole: 'STUDENT'
  });
  const [newMark, setNewMark] = useState({
    studentId: '',
    subject: '',
    examType: 'MIDTERM',
    marksObtained: '',
    maxMarks: '',
    semester: '',
    academicYear: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [profileRes, timetableRes, assignmentsRes, marksRes, attendanceRes, notificationsRes, subjectsRes] = await Promise.all([
        api.get('/faculty/profile'),
        api.get('/faculty/timetable/today'),
        api.get('/faculty/assignments'),
        api.get('/faculty/marks/subject/Operating Systems'),
        api.get('/faculty/attendance/class/Operating Systems'),
        api.get('/faculty/notifications'),
        api.get('/faculty/subjects')
      ]);

      setProfile(profileRes.data);
      setTimetable(timetableRes.data.timetable || []);
      setAssignments(assignmentsRes.data || []);
      setMarks(marksRes.data || []);
      setAttendance(attendanceRes.data || []);
      setNotifications(notificationsRes.data || []);
      setSubjects(subjectsRes.data || []);
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty/assignments', {
        ...newAssignment,
        maxMarks: parseInt(newAssignment.maxMarks),
        dueDate: new Date(newAssignment.dueDate).toISOString()
      });
      alert('Assignment created successfully!');
      setNewAssignment({ title: '', description: '', subject: '', maxMarks: '', dueDate: '' });
      fetchDashboardData();
    } catch (err) {
      alert('Failed to create assignment');
    }
  };

  const handleCreateNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty/notifications', newNotification);
      alert('Notification created successfully!');
      setNewNotification({ title: '', message: '', targetRole: 'STUDENT' });
      fetchDashboardData();
    } catch (err) {
      alert('Failed to create notification');
    }
  };

  const handleAddMark = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty/marks', {
        ...newMark,
        studentId: parseInt(newMark.studentId),
        marksObtained: parseInt(newMark.marksObtained),
        maxMarks: parseInt(newMark.maxMarks)
      });
      alert('Mark added successfully!');
      setNewMark({ studentId: '', subject: '', examType: 'MIDTERM', marksObtained: '', maxMarks: '', semester: '', academicYear: '' });
      fetchDashboardData();
    } catch (err) {
      alert('Failed to add mark');
    }
  };

  const handleMarkAttendance = async (studentId: number, subject: string, status: string) => {
    try {
      await api.post('/faculty/attendance/mark', {
        studentId,
        subject,
        date: new Date().toISOString().split('T')[0],
        status
      });
      alert('Attendance marked successfully!');
      fetchDashboardData();
    } catch (err) {
      alert('Failed to mark attendance');
    }
  };

  const handleGradeAssignment = async (submissionId: number, marks: number, feedback: string) => {
    try {
      await api.post('/faculty/assignments/1/grade', {
        submissionId,
        marks,
        feedback
      });
      alert('Assignment graded successfully!');
      fetchDashboardData();
    } catch (err) {
      alert('Failed to grade assignment');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Faculty Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {profile?.name || user?.username}</span>
          <button 
            className="profile-icon-btn"
            onClick={() => setShowProfileModal(true)}
            title="View Profile"
          >
            👤
          </button>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'overview' ? 'active' : ''} 
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={activeTab === 'schedule' ? 'active' : ''} 
          onClick={() => setActiveTab('schedule')}
        >
          Schedule
        </button>
        <button 
          className={activeTab === 'assignments' ? 'active' : ''} 
          onClick={() => setActiveTab('assignments')}
        >
          Assignments
        </button>
        <button 
          className={activeTab === 'attendance' ? 'active' : ''} 
          onClick={() => setActiveTab('attendance')}
        >
          Attendance
        </button>
        <button 
          className={activeTab === 'marks' ? 'active' : ''} 
          onClick={() => setActiveTab('marks')}
        >
          Marks
        </button>
        <button 
          className={activeTab === 'notifications' ? 'active' : ''} 
          onClick={() => setActiveTab('notifications')}
        >
          Notifications
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="overview-grid">
              <div className="stat-card">
                <h3>Today's Classes</h3>
                <div className="stat-value">{timetable.length}</div>
              </div>
              <div className="stat-card">
                <h3>Active Assignments</h3>
                <div className="stat-value">{assignments.length}</div>
              </div>
              <div className="stat-card">
                <h3>Pending Submissions</h3>
                <div className="stat-value">{submissions.length}</div>
              </div>
              <div className="stat-card">
                <h3>Students Taught</h3>
                <div className="stat-value">45</div>
              </div>
            </div>

            <div className="overview-sections">
              <div className="overview-section">
                <h3>Today's Schedule</h3>
                <button 
                  className="show-schedule-btn"
                  onClick={() => setShowSchedule(!showSchedule)}
                >
                  {showSchedule ? 'Hide' : 'Show'} Today's Schedule
                </button>
                {showSchedule && (
                  <div className="schedule-list">
                    {timetable.map((classItem) => (
                      <div key={classItem.id} className="schedule-item">
                        <div className="class-time">{classItem.startTime} - {classItem.endTime}</div>
                        <div className="class-details">
                          <div className="class-subject">{classItem.subject}</div>
                          <div className="class-room">Room: {classItem.classroom}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="overview-section">
                <h3>Recent Notifications</h3>
                <div className="notifications-list">
                  {notifications.slice(0, 3).map((notification) => (
                    <div key={notification.id} className="notification-item">
                      <div className="notification-title">{notification.title}</div>
                      <div className="notification-message">{notification.message}</div>
                      <div className="notification-date">{new Date(notification.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}


        {activeTab === 'schedule' && (
          <div className="schedule-tab">
            <div className="schedule-header">
              <h2>Today's Schedule</h2>
              <div className="schedule-summary">
                <span>{timetable.length} classes, {timetable.length} hours total</span>
              </div>
            </div>
            <div className="schedule-list">
              {timetable.map((classItem) => (
                <div key={classItem.id} className="schedule-item">
                  <div className="class-time">
                    <div className="time-range">{classItem.startTime} - {classItem.endTime}</div>
                  </div>
                  <div className="class-info">
                    <div className="class-subject">{classItem.subject}</div>
                    <div className="class-room">Room: {classItem.classroom}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="assignments-tab">
            <div className="assignments-header">
              <h2>Assignment Management</h2>
            </div>
            
            <div className="assignment-forms">
              <div className="form-section">
                <h3>Create New Assignment</h3>
                <form onSubmit={handleCreateAssignment} className="assignment-form">
                  <div className="form-group">
                    <label>Title:</label>
                    <input
                      type="text"
                      value={newAssignment.title}
                      onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description:</label>
                    <textarea
                      value={newAssignment.description}
                      onChange={(e) => setNewAssignment({...newAssignment, description: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Subject:</label>
                    <select
                      value={newAssignment.subject}
                      onChange={(e) => setNewAssignment({...newAssignment, subject: e.target.value})}
                      required
                    >
                      <option value="">Select Subject</option>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.subjectName}>
                          {subject.subjectName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Max Marks:</label>
                    <input
                      type="number"
                      value={newAssignment.maxMarks}
                      onChange={(e) => setNewAssignment({...newAssignment, maxMarks: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Due Date:</label>
                    <input
                      type="datetime-local"
                      value={newAssignment.dueDate}
                      onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                      required
                    />
                  </div>
                  <button type="submit" className="submit-btn">Create Assignment</button>
                </form>
              </div>
            </div>

            <div className="assignments-list">
              <h3>Existing Assignments</h3>
              {assignments.map((assignment) => (
                <div key={assignment.id} className="assignment-item">
                  <div className="assignment-header">
                    <h4>{assignment.title}</h4>
                    <span className="assignment-subject">{assignment.subject}</span>
                  </div>
                  <div className="assignment-details">
                    <p>{assignment.description}</p>
                    <div className="assignment-meta">
                      <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                      <span>Max Marks: {assignment.maxMarks}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="attendance-tab">
            <div className="attendance-header">
              <h2>Attendance Management</h2>
            </div>
            <div className="attendance-list">
              {attendance.map((record) => (
                <div key={record.id} className="attendance-item">
                  <div className="attendance-student">Student ID: {record.studentId}</div>
                  <div className="attendance-subject">{record.subject}</div>
                  <div className="attendance-date">{new Date(record.date).toLocaleDateString()}</div>
                  <div className="attendance-actions">
                    <button 
                      className="present-btn"
                      onClick={() => handleMarkAttendance(record.studentId, record.subject, 'PRESENT')}
                    >
                      Present
                    </button>
                    <button 
                      className="absent-btn"
                      onClick={() => handleMarkAttendance(record.studentId, record.subject, 'ABSENT')}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'marks' && (
          <div className="marks-tab">
            <div className="marks-header">
              <h2>Marks Management</h2>
            </div>
            
            <div className="marks-forms">
              <div className="form-section">
                <h3>Add New Mark</h3>
                <form onSubmit={handleAddMark} className="marks-form">
                  <div className="form-group">
                    <label>Student ID:</label>
                    <input
                      type="number"
                      value={newMark.studentId}
                      onChange={(e) => setNewMark({...newMark, studentId: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Subject:</label>
                    <select
                      value={newMark.subject}
                      onChange={(e) => setNewMark({...newMark, subject: e.target.value})}
                      required
                    >
                      <option value="">Select Subject</option>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.subjectName}>
                          {subject.subjectName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Exam Type:</label>
                    <select
                      value={newMark.examType}
                      onChange={(e) => setNewMark({...newMark, examType: e.target.value})}
                      required
                    >
                      <option value="MIDTERM">Midterm</option>
                      <option value="FINAL">Final</option>
                      <option value="QUIZ">Quiz</option>
                      <option value="ASSIGNMENT">Assignment</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Marks Obtained:</label>
                    <input
                      type="number"
                      value={newMark.marksObtained}
                      onChange={(e) => setNewMark({...newMark, marksObtained: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Max Marks:</label>
                    <input
                      type="number"
                      value={newMark.maxMarks}
                      onChange={(e) => setNewMark({...newMark, maxMarks: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Semester:</label>
                    <input
                      type="text"
                      value={newMark.semester}
                      onChange={(e) => setNewMark({...newMark, semester: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Academic Year:</label>
                    <input
                      type="text"
                      value={newMark.academicYear}
                      onChange={(e) => setNewMark({...newMark, academicYear: e.target.value})}
                      required
                    />
                  </div>
                  <button type="submit" className="submit-btn">Add Mark</button>
                </form>
              </div>
            </div>

            <div className="marks-list">
              <h3>Existing Marks</h3>
              {marks.map((mark) => (
                <div key={mark.id} className="mark-item">
                  <div className="mark-student">Student ID: {mark.studentId}</div>
                  <div className="mark-subject">{mark.subject}</div>
                  <div className="mark-exam-type">{mark.examType}</div>
                  <div className="mark-score">
                    {mark.marksObtained}/{mark.maxMarks}
                  </div>
                  <div className="mark-percentage">
                    {Math.round((mark.marksObtained / mark.maxMarks) * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="notifications-tab">
            <div className="notifications-header">
              <h2>Notification Management</h2>
            </div>
            
            <div className="notification-forms">
              <div className="form-section">
                <h3>Create New Notification</h3>
                <form onSubmit={handleCreateNotification} className="notification-form">
                  <div className="form-group">
                    <label>Title:</label>
                    <input
                      type="text"
                      value={newNotification.title}
                      onChange={(e) => setNewNotification({...newNotification, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Message:</label>
                    <textarea
                      value={newNotification.message}
                      onChange={(e) => setNewNotification({...newNotification, message: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Target Role:</label>
                    <select
                      value={newNotification.targetRole}
                      onChange={(e) => setNewNotification({...newNotification, targetRole: e.target.value})}
                      required
                    >
                      <option value="STUDENT">Student</option>
                      <option value="FACULTY">Faculty</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  <button type="submit" className="submit-btn">Create Notification</button>
                </form>
              </div>
            </div>

            <div className="notifications-list">
              <h3>Existing Notifications</h3>
              {notifications.map((notification) => (
                <div key={notification.id} className="notification-item">
                  <div className="notification-title">{notification.title}</div>
                  <div className="notification-message">{notification.message}</div>
                  <div className="notification-meta">
                    <span>By: {notification.createdBy}</span>
                    <span>Date: {new Date(notification.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="modal-content profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Faculty Profile</h2>
              <button 
                className="modal-close-btn"
                onClick={() => setShowProfileModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="profile-section">
                <h3>Personal Information</h3>
                <div className="profile-grid">
                  <div className="profile-field">
                    <label>Name:</label>
                    <span>{profile?.name}</span>
                  </div>
                  <div className="profile-field">
                    <label>Employee ID:</label>
                    <span>{profile?.employeeId}</span>
                  </div>
                  <div className="profile-field">
                    <label>Department:</label>
                    <span>{profile?.department}</span>
                  </div>
                  <div className="profile-field">
                    <label>Email:</label>
                    <span>{profile?.email}</span>
                  </div>
                  <div className="profile-field">
                    <label>Phone:</label>
                    <span>{profile?.phone}</span>
                  </div>
                  <div className="profile-field">
                    <label>Address:</label>
                    <span>{profile?.address}</span>
                  </div>
                </div>
              </div>

              <div className="profile-section">
                <h3>Professional Information</h3>
                <div className="profile-grid">
                  <div className="profile-field">
                    <label>Designation:</label>
                    <span>{profile?.designation}</span>
                  </div>
                  <div className="profile-field">
                    <label>Qualification:</label>
                    <span>{profile?.qualification}</span>
                  </div>
                  <div className="profile-field">
                    <label>Experience:</label>
                    <span>{profile?.experience}</span>
                  </div>
                  <div className="profile-field">
                    <label>Courses Taught:</label>
                    <span>{profile?.coursesTaught}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowProfileModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDashboard;