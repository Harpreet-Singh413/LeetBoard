import { useState, useEffect } from 'react';
import { User, Mail, GraduationCap, Calendar, CheckCircle2, Loader2, AlertCircle, RefreshCw, Pencil, Check, X } from 'lucide-react';
import api from '../api/api';
import StatCard from '../Components/StatCard';

export default function ProfilePage() {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [isEditingSemester, setIsEditingSemester] = useState(false);
  const [semesterInput, setSemesterInput] = useState('');
  const [savingSemester, setSavingSemester] = useState(false);
  const [semesterError, setSemesterError] = useState('');
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [courseInput, setCourseInput] = useState('');
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseError, setCourseError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/stats/me');
        setProfileData(response.data);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSync = async () => {
    try {
      setSyncing(true);
      const response = await api.post('/stats/sync');
      setProfileData(response.data);
    } catch (err) {
      console.error('Error syncing stats:', err);
      // We could show a toast here, but for now we'll just log it
    } finally {
      setSyncing(false);
    }
  };

  const handleEditSemester = () => {
    setSemesterInput(profileData?.user?.semester?.toString() || '');
    setSemesterError('');
    setIsEditingSemester(true);
  };

  const handleCancelSemester = () => {
    setIsEditingSemester(false);
    setSemesterError('');
  };

  const handleSaveSemester = async (e) => {
    if (e) e.preventDefault();
    const parsed = Number(semesterInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 12) {
      setSemesterError('Enter a semester between 1 and 12.');
      return;
    }

    try {
      setSavingSemester(true);
      setSemesterError('');
      const response = await api.patch('/stats/me/semester', { semester: parsed });
      setProfileData(response.data);
      setIsEditingSemester(false);
    } catch (err) {
      console.error('Error updating semester:', err);
      setSemesterError('Failed to update semester. Please try again.');
    } finally {
      setSavingSemester(false);
    }
  };

  const handleEditCourse = () => {
    setCourseInput(profileData?.user?.course || '');
    setCourseError('');
    setIsEditingCourse(true);
  };

  const handleCancelCourse = () => {
    setIsEditingCourse(false);
    setCourseError('');
  };

  const handleSaveCourse = async (e) => {
    if (e) e.preventDefault();
    const trimmed = courseInput.trim();
    if (!trimmed) {
      setCourseError('Course cannot be empty.');
      return;
    }
    if (trimmed.length > 100) {
      setCourseError('Course must be 100 characters or fewer.');
      return;
    }

    try {
      setSavingCourse(true);
      setCourseError('');
      const response = await api.patch('/stats/me/course', { course: trimmed });
      setProfileData(response.data);
      setIsEditingCourse(false);
    } catch (err) {
      console.error('Error updating course:', err);
      setCourseError('Failed to update course. Please try again.');
    } finally {
      setSavingCourse(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader2 className="spinner" size={48} />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <AlertCircle size={48} color="#ef4444" />
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="btn-primary" style={{ marginTop: '1rem' }}>
          Retry
        </button>
      </div>
    );
  }

  const { user, easyCount, mediumCount, hardCount, lastSync, totalCount } = profileData;

  return (
    <div className="profile-page animate-in">
      <header className="page-header">
        <h1>User Profile</h1>
        <p className="subtitle">View and manage your account details</p>
      </header>

      <div className="profile-grid">
        {/* Basic Details Card */}
        <div className="profile-card glass-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <h2>{user.username}</h2>
              <p className="leet-username">@{profileData.leetcodeUsername}</p>
            </div>
          </div>

          <div className="details-list">
            <div className="detail-item">
              <Mail size={18} />
              <div className="detail-content">
                <span className="detail-label">Email</span>
                <span className="detail-value">{user.email}</span>
              </div>
            </div>
            <div className="detail-item detail-item-editable">
              <GraduationCap size={18} />
              <div className="detail-content">
                <span className="detail-label">Course</span>
                {isEditingCourse ? (
                  <form className="semester-edit-form" onSubmit={handleSaveCourse}>
                    <div className="semester-edit-row">
                      <input
                        type="text"
                        maxLength={100}
                        className="semester-edit-input course-edit-input"
                        value={courseInput}
                        onChange={(e) => setCourseInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') handleCancelCourse();
                        }}
                        disabled={savingCourse}
                        autoFocus
                        placeholder="e.g. BCA"
                        aria-label="Course"
                      />
                      <div className="semester-edit-actions">
                        <button
                          type="submit"
                          className="btn-inline-action btn-save-inline"
                          disabled={savingCourse}
                          title="Save course"
                          aria-label="Save course"
                        >
                          {savingCourse ? <Loader2 size={14} className="spinner" /> : <Check size={14} />}
                        </button>
                        <button
                          type="button"
                          className="btn-inline-action btn-cancel-inline"
                          onClick={handleCancelCourse}
                          disabled={savingCourse}
                          title="Cancel"
                          aria-label="Cancel editing course"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    {courseError && <span className="inline-error">{courseError}</span>}
                  </form>
                ) : (
                  <div className="detail-value-row">
                    <span className="detail-value">{user.course || 'Not specified'}</span>
                    <button
                      type="button"
                      className="btn-edit-inline"
                      onClick={handleEditCourse}
                      title="Edit course"
                      aria-label="Edit course"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="detail-item detail-item-editable">
              <Calendar size={18} />
              <div className="detail-content">
                <span className="detail-label">Semester</span>
                {isEditingSemester ? (
                  <form className="semester-edit-form" onSubmit={handleSaveSemester}>
                    <div className="semester-edit-row">
                      <input
                        type="number"
                        min="1"
                        max="12"
                        className="semester-edit-input"
                        value={semesterInput}
                        onChange={(e) => setSemesterInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') handleCancelSemester();
                        }}
                        disabled={savingSemester}
                        autoFocus
                        aria-label="Semester"
                      />
                      <div className="semester-edit-actions">
                        <button
                          type="submit"
                          className="btn-inline-action btn-save-inline"
                          disabled={savingSemester}
                          title="Save semester"
                          aria-label="Save semester"
                        >
                          {savingSemester ? <Loader2 size={14} className="spinner" /> : <Check size={14} />}
                        </button>
                        <button
                          type="button"
                          className="btn-inline-action btn-cancel-inline"
                          onClick={handleCancelSemester}
                          disabled={savingSemester}
                          title="Cancel"
                          aria-label="Cancel editing semester"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    {semesterError && <span className="inline-error">{semesterError}</span>}
                  </form>
                ) : (
                  <div className="detail-value-row">
                    <span className="detail-value">Semester {user.semester || 'N/A'}</span>
                    <button
                      type="button"
                      className="btn-edit-inline"
                      onClick={handleEditSemester}
                      title="Edit semester"
                      aria-label="Edit semester"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="detail-item">
              <CheckCircle2 size={18} />
              <div className="detail-content">
                <span className="detail-label">Status</span>
                <span className="detail-value status-onboarded">
                  {user.onboarded ? 'Account Linked' : 'Pending Onboarding'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Breakdown Section */}
        <div className="stats-section">
          <div className="stats-header">
            <div className="stats-header-info">
              <h3>LeetCode Stats</h3>
              <span className="last-sync">
                Last synced: {new Date(lastSync).toLocaleString()}
              </span>
            </div>
            <button
              className={`btn-sync ${syncing ? 'syncing' : ''}`}
              onClick={handleSync}
              disabled={syncing}
              title="Sync stats with LeetCode"
            >
              <RefreshCw size={16} className={syncing ? 'spinner' : ''} />
              <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>

          <div className="profile-stats-grid">
            <StatCard
              title="Easy"
              value={easyCount}
              icon={<CheckCircle2 size={20} />}
              color="#00b8a3"
            />
            <StatCard
              title="Medium"
              value={mediumCount}
              icon={<CheckCircle2 size={20} />}
              color="#ffc01e"
            />
            <StatCard
              title="Hard"
              value={hardCount}
              icon={<CheckCircle2 size={20} />}
              color="#ef4743"
            />
            <div className="total-stats-card glass-card">
              <div className="total-label">Total Solved</div>
              <div className="total-value">{totalCount}</div>
              <div className="total-progress-bar">
                <div
                  className="progress-segment easy"
                  style={{ width: `${(easyCount / totalCount) * 100}%` }}
                />
                <div
                  className="progress-segment medium"
                  style={{ width: `${(mediumCount / totalCount) * 100}%` }}
                />
                <div
                  className="progress-segment hard"
                  style={{ width: `${(hardCount / totalCount) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
