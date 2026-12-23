import React, { useEffect, useState, useRef } from 'react';
import { ArrowLeft, User, Camera, Save, Phone, MapPin, Mail, LogOut, CheckCircle, Edit3, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../services/api';

export function Profile() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditingParam = searchParams.get('edit') === 'true';

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(isEditingParam);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    address: '',
    teacher_id: '',
    department: '',
    enrollment_no: '',
    semester: '',
    father_name: '',
    mother_name: '',
    mentor_id: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Auto-clear success message after 4 seconds
  useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(t);
  }, [successMsg]);

  const fetchProfile = async () => {
    setError(null);
    try {
      const token = localStorage.getItem('risk_tracker_token');
      if (!token) {
        setError('You are not logged in. Please log in first.');
        setLoading(false);
        return;
      }
      const data = await apiFetch<any>('/profile/me');
      console.log('[Profile] API response:', data);
      
      // Support both flat and wrapped response formats
      const userData = data?.user || data;
      
      if (!userData || (!userData.name && !userData.email)) {
        throw new Error('Profile data not found in response');
      }

      setUser(userData);
      setFormData({
        name: userData.name || '',
        contact: userData.profile?.contact || '',
        address: userData.profile?.address || '',
        teacher_id: userData.profile?.teacher_id || '',
        department: userData.profile?.department || '',
        enrollment_no: userData.profile?.enrollment_no || '',
        semester: userData.profile?.semester?.toString() || '',
        father_name: userData.profile?.father_name || '',
        mother_name: userData.profile?.mother_name || '',
        mentor_id: userData.profile?.mentor_id?.mentor_id || ''
      });
      
      const photoPath = userData.profile?.profilePhoto;
      if (photoPath) {
        setPreviewUrl(photoPath.startsWith('http') ? photoPath : `http://localhost:5000${photoPath}`);
      }
    } catch (err: any) {
      console.error('[Profile] Fetch error:', err);
      setError(err.message || 'Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      // Auto-upload approach or defer until 'Save' based on user requirement
      // For now, we wait until 'Save Changes' is clicked as per specs.
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('contact', formData.contact);
      data.append('address', formData.address);
      data.append('teacher_id', formData.teacher_id);
      data.append('department', formData.department);
      data.append('enrollment_no', formData.enrollment_no);
      data.append('semester', formData.semester);
      data.append('father_name', formData.father_name);
      data.append('mother_name', formData.mother_name);

      if (selectedFile) {
        data.append('profilePhoto', selectedFile);
      }

      await apiFetch('/profile/update', {
        method: 'PUT',
        body: data,
        requireAuth: true
      });

      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
      fetchProfile();
    } catch (err: any) {
      console.error('[Profile] Save error:', err);
      setError(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="size-8 animate-spin text-slate-400" />
          <p className="text-sm font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3 max-w-sm px-6">
          <AlertCircle className="size-10 text-red-400 mx-auto" />
          <p className="text-slate-800 font-semibold">Could not load profile</p>
          <p className="text-sm text-red-600">{error || 'An unknown error occurred.'}</p>
          <button
            onClick={() => { setLoading(true); fetchProfile(); }}
            className="mt-2 text-sm px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 pb-12">
      {/* HEADER */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600"
            >
              <ArrowLeft className="size-5" />
            </button>
            <h1 className="text-xl font-bold text-slate-900">Profile Settings</h1>
          </div>

          <div className="flex items-center gap-3">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-bold rounded-lg transition-all shadow-sm"
              >
                <Edit3 className="size-4" />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-800 text-sm font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-lg transition-all disabled:opacity-70 shadow-sm"
                >
                  {saving ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <Save className="size-4" />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-8 space-y-6">
        {/* Success / Error Banners */}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <CheckCircle className="size-4 flex-shrink-0" />
            <p className="text-sm font-medium">{successMsg}</p>
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="size-4 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* 1️⃣ PROFILE HEADER CARD */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-6 transition hover:shadow-md">
          {/* Avatar Section */}
          <div className="relative group shrink-0">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
              {previewUrl ? (
                <img src={previewUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-blue-600">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            {isEditing && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 bg-slate-900 text-white rounded-full border-2 border-white hover:bg-slate-800 transition-colors shadow-sm"
                title="Change Photo"
              >
                <Camera className="size-3.5" />
              </button>
            )}
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          {/* User Info Section */}
          <div className="flex-1 min-w-0 flex flex-col items-center sm:items-start">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 mb-2 sm:mb-1">
              <h2 className="text-xl font-bold text-slate-900 truncate">{user.name}</h2>
              <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 capitalize">
                {user.role} {user.isMentor && '• Mentor'}
              </span>
            </div>
            
            <div className="flex flex-col gap-1.5 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 text-slate-400" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-3.5 text-slate-400" />
                <span>{user.profile?.contact || 'No contact provided'}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-slate-400" />
                <span className="truncate">{user.profile?.address || 'No address provided'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2️⃣ PROFILE DETAILS CARD */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 transition hover:shadow-md">
          <h3 className="text-lg font-semibold text-slate-900 mb-6 font-display">Profile Details</h3>
          
          <div className="space-y-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm text-slate-500 mb-1">Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border-none rounded-lg px-3 py-2 text-slate-900 font-medium focus:ring-1 focus:ring-slate-200 transition-all"
                  placeholder="Enter full name"
                />
              ) : (
                <p className="text-base font-medium text-slate-900">{user.name}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-sm text-slate-500 mb-1">Email Address</label>
              <p className="text-base font-medium text-slate-900 opacity-60">{user.email}</p>
            </div>

            {/* Contact Number */}
            <div>
              <label className="block text-sm text-slate-500 mb-1">Contact Number</label>
              {isEditing ? (
                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={e => setFormData({ ...formData, contact: e.target.value })}
                  placeholder="Enter contact number"
                  className="w-full bg-slate-50 border-none rounded-lg px-3 py-2 text-slate-900 font-medium focus:ring-1 focus:ring-slate-200 transition-all"
                />
              ) : (
                <p className="text-base font-medium text-slate-900">{user.profile?.contact || 'Not provided'}</p>
              )}
            </div>

            {/* Residential Address */}
            <div>
              <label className="block text-sm text-slate-500 mb-1">Residential Address</label>
              {isEditing ? (
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter address"
                  className="w-full bg-slate-50 border-none rounded-lg px-3 py-2 text-slate-900 font-medium focus:ring-1 focus:ring-slate-200 transition-all"
                />
              ) : (
                <p className="text-base font-medium text-slate-900">{user.profile?.address || 'Not provided'}</p>
              )}
            </div>
          </div>
        </section>

        {/* 3️⃣ ACADEMIC & ROLE DETAILS CARD */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 transition hover:shadow-md">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Academic & Role Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user.role === 'student' && (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Enrollment No.</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="enrollment_no"
                      value={formData.enrollment_no}
                      onChange={e => setFormData({ ...formData, enrollment_no: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <p className="text-slate-900 font-semibold">{user.profile?.enrollment_no || 'Pending'}</p>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Semester & Year</label>
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Sem:</span>
                      <input
                        type="number"
                        name="semester"
                        value={formData.semester}
                        onChange={e => setFormData({ ...formData, semester: e.target.value })}
                        className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                      />
                    </div>
                  ) : (
                    <p className="text-slate-900 font-semibold">Yr {user.profile?.year || '?'} • Sem {user.profile?.semester || '?'}</p>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300 md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={e => setFormData({ ...formData, department: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <p className="text-slate-900 font-semibold">{user.profile?.department || 'Unassigned'}</p>
                  )}
                </div>
              </>
            )}

            {user.role === 'teacher' && (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Teacher ID / Key</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="teacher_id"
                      value={formData.teacher_id}
                      onChange={e => setFormData({ ...formData, teacher_id: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <p className="text-slate-900 font-semibold">{user.profile?.teacher_id || 'Pending Validation'}</p>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department Assigned</label>
                   {isEditing ? (
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={e => setFormData({ ...formData, department: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <p className="text-slate-900 font-semibold">{user.profile?.department || 'Unassigned'}</p>
                  )}
                </div>
              </>
            )}

            {user.role === 'parent' && (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Father's Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="father_name"
                      value={formData.father_name}
                      onChange={e => setFormData({ ...formData, father_name: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <p className="text-slate-900 font-semibold">{user.profile?.father_name || 'N/A'}</p>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Mother's Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="mother_name"
                      value={formData.mother_name}
                      onChange={e => setFormData({ ...formData, mother_name: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-slate-900 font-semibold focus:ring-1 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <p className="text-slate-900 font-semibold">{user.profile?.mother_name || 'N/A'}</p>
                  )}
                </div>
              </>
            )}

            {user.role === 'mentor' && (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Mentor Access Key</label>
                  <p className="text-slate-900 font-semibold">{user.profile?.mentor_id || 'System Generated'}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transition-colors hover:border-slate-300">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Role Ext.</label>
                  <p className="text-slate-900 font-semibold">Student Guide Operations</p>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
