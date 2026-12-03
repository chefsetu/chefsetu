import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiX,
  FiUser,
  FiBriefcase,
  FiUpload,
  FiCheckCircle,
  FiAlertCircle,
  FiFileText,
} from 'react-icons/fi';
import { openAuthModal } from '../config';
import { useAuth } from '../context/AuthContext';
import { documentsApi } from '../api/documentsApi';
import { jobseekerApi } from '../api/jobseekerApi';
import { extractApiError } from '../utils/errorHandler';

const ApplyModal = ({ job = null, onClose }) => {
  const navigate = useNavigate();
  const { isAuthenticated, isJobseeker, isEmployer } = useAuth();

  const [eventOpen, setEventOpen] = useState(false);
  const [activeJob, setActiveJob] = useState(job);

  // Resume & Application Form State
  const [existingResumes, setExistingResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [expectedSalaryMonthly, setExpectedSalaryMonthly] = useState('');
  const [noticePeriodDays, setNoticePeriodDays] = useState('15');
  const [willingToRelocate, setWillingToRelocate] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedApp, setSubmittedApp] = useState(null);

  useEffect(() => {
    setActiveJob(job);
    setErrorMsg('');
    setSubmittedApp(null);
  }, [job]);

  useEffect(() => {
    const handleOpen = (e) => {
      if (e.detail?.job) {
        setActiveJob(e.detail.job);
      } else if (!job) {
        setActiveJob(null);
      }
      setErrorMsg('');
      setSubmittedApp(null);
      setEventOpen(true);
    };

    window.addEventListener('open-apply-modal', handleOpen);

    const handleEsc = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('open-apply-modal', handleOpen);
      window.removeEventListener('keydown', handleEsc);
    };
  });

  const isOpen = Boolean(job) || eventOpen;

  // Load candidate's existing S3 resumes when applying to a job
  useEffect(() => {
    if (!isOpen || !activeJob || !isJobseeker) return;

    let cancelled = false;
    documentsApi
      .getMyDocuments({ documentType: 'RESUME', page: 0, size: 10 })
      .then((pageData) => {
        if (cancelled) return;
        const list = (pageData?.content || []).filter((d) => d.uploadStatus === 'UPLOADED');
        setExistingResumes(list);
        const primary = list.find((d) => d.primaryDocument) || list[0];
        if (primary) setSelectedResumeId(primary.id);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, activeJob, isJobseeker]);

  const handleClose = () => {
    if (submitting) return;
    setEventOpen(false);
    setResumeFile(null);
    setErrorMsg('');
    setSubmittedApp(null);
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  const handleJobseekerRoleClick = () => {
    handleClose();
    if (!isAuthenticated) {
      openAuthModal({ mode: 'register', role: 'JOBSEEKER' });
    } else {
      navigate('/jobs');
    }
  };

  const handleEmployerRoleClick = () => {
    handleClose();
    if (!isAuthenticated) {
      openAuthModal({ mode: 'register', role: 'EMPLOYER' });
    } else if (isEmployer) {
      navigate('/employer/dashboard');
    } else {
      navigate('/employer');
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!activeJob?.id) return;

    setErrorMsg('');
    setSubmitting(true);

    try {
      let resumeDocumentId = selectedResumeId || undefined;

      // Step 1: Upload new resume to AWS S3 if file selected
      if (resumeFile) {
        const uploadedDoc = await documentsApi.uploadDocument({
          file: resumeFile,
          documentType: 'RESUME',
          title: `${activeJob.title} Resume`,
          setAsPrimary: true,
        });
        resumeDocumentId = uploadedDoc?.id;
      }

      // Step 2: Submit application via POST /api/v1/applications
      const result = await jobseekerApi.applyToJob({
        jobId: activeJob.id,
        resumeDocumentId,
        coverNote: coverNote.trim() || undefined,
        expectedSalaryMonthly: expectedSalaryMonthly !== '' ? Number(expectedSalaryMonthly) : undefined,
        noticePeriodDays: noticePeriodDays !== '' ? Number(noticePeriodDays) : undefined,
        willingToRelocate,
      });

      setSubmittedApp(result);
    } catch (err) {
      setErrorMsg(
        extractApiError(err, 'Unable to submit your application. Please check your details.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex justify-center items-center p-4 transition-all"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl relative animate-fadeIn overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors z-10"
          onClick={handleClose}
          aria-label="Close modal"
        >
          <FiX size={24} />
        </button>

        {/* MODE 1: GLOBAL ROLE SELECTOR (No specific job selected) */}
        {!activeJob ? (
          <>
            <div className="p-8 md:p-10 text-center border-b border-slate-100">
              <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome to ChefSetu</h2>
              <p className="text-slate-600 text-lg">Please select how you would like to proceed.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 p-6 md:p-10 gap-6 bg-slate-50">
              {/* Job Seeker Option */}
              <div
                onClick={handleJobseekerRoleClick}
                className="bg-white p-8 rounded-2xl border-2 border-transparent hover:border-orange-500 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group text-center flex flex-col items-center transform hover:-translate-y-1"
              >
                <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-500 flex items-center justify-center mb-6 group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300 shadow-sm">
                  <FiUser className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">I am a Job Seeker</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                  Apply for premium roles across luxury hotels, restaurants, and professional kitchens.
                </p>
                <span className="mt-auto text-orange-500 font-bold group-hover:text-orange-600">
                  {isAuthenticated ? 'Browse Live Jobs →' : 'Create Job Seeker Account →'}
                </span>
              </div>

              {/* Employer Option */}
              <div
                onClick={handleEmployerRoleClick}
                className="bg-white p-8 rounded-2xl border-2 border-transparent hover:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group text-center flex flex-col items-center transform hover:-translate-y-1"
              >
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mb-6 group-hover:bg-slate-800 group-hover:text-white transition-colors duration-300 shadow-sm">
                  <FiBriefcase className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">I am an Employer</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                  Post job requirements, register your business, and hire top-tier hospitality professionals.
                </p>
                <span className="mt-auto text-slate-700 font-bold group-hover:text-slate-900">
                  {isEmployer ? 'Open Employer Dashboard →' : 'Register Business →'}
                </span>
              </div>
            </div>
          </>
        ) : (
          /* MODE 2: DIRECT JOB APPLICATION (AWS S3 Resume + POST /api/v1/applications) */
          <div>
            <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-900 text-white">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
                Apply for Opportunity
              </span>
              <h2 className="text-2xl font-extrabold mt-1">{activeJob.title}</h2>
              <p className="text-sm text-slate-300 mt-0.5">
                {activeJob.company} • {activeJob.location}
              </p>
            </div>

            <div className="p-6 md:p-8 bg-slate-50">
              {!isAuthenticated ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">
                    Sign in as a Job Seeker to Apply
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Your application and resume are securely linked to your ChefSetu candidate profile so hotels can schedule culinary trials with you.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        openAuthModal({ mode: 'login' });
                      }}
                      className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        openAuthModal({ mode: 'register', role: 'JOBSEEKER' });
                      }}
                      className="px-6 py-2.5 border border-slate-300 hover:border-orange-500 text-slate-800 font-bold rounded-xl text-sm"
                    >
                      Register as Job Seeker
                    </button>
                  </div>
                </div>
              ) : !isJobseeker ? (
                <div className="bg-white p-8 rounded-2xl border border-amber-200 text-center space-y-3">
                  <p className="text-base font-bold text-slate-900">
                    You are currently signed in with an Employer/Admin account.
                  </p>
                  <p className="text-sm text-slate-600">
                    Please sign in with a Job Seeker account to submit job applications.
                  </p>
                </div>
              ) : submittedApp ? (
                <div className="bg-white p-8 rounded-2xl border border-emerald-200 text-center space-y-4">
                  <FiCheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    Application Submitted!
                  </h3>
                  <p className="text-sm text-slate-600">
                    Your application for <strong>{submittedApp.jobTitle}</strong> at{' '}
                    <strong>{submittedApp.companyName}</strong> is now{' '}
                    <span className="font-bold text-orange-600">{submittedApp.status}</span>.
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        navigate('/job-seekers');
                      }}
                      className="px-6 py-2.5 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl text-sm"
                    >
                      Track My Applications
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-6 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-sm"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitApplication}
                  className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
                >
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                      <FiAlertCircle className="mt-0.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Resume Selection or Upload */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      Resume (PDF, DOC, DOCX)
                    </label>

                    {existingResumes.length > 0 && !resumeFile && (
                      <div className="mb-2.5">
                        <select
                          value={selectedResumeId}
                          onChange={(e) => setSelectedResumeId(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                        >
                          {existingResumes.map((doc) => (
                            <option key={doc.id} value={doc.id}>
                              {doc.title || doc.originalFileName}
                              {doc.primaryDocument ? ' (Primary)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <label className="flex items-center justify-center gap-2 w-full p-3.5 border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-xl cursor-pointer text-sm text-slate-600 transition-colors">
                      {resumeFile ? (
                        <>
                          <FiFileText className="text-orange-500" />
                          <span className="font-semibold text-slate-800">{resumeFile.name}</span>
                        </>
                      ) : (
                        <>
                          <FiUpload className="text-orange-500" />
                          <span>
                            {existingResumes.length > 0
                              ? 'Or upload a new resume to AWS S3'
                              : 'Upload your resume (PDF, DOC, DOCX)'}
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">
                        Expected Monthly Salary (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="e.g. 45000"
                        value={expectedSalaryMonthly}
                        onChange={(e) => setExpectedSalaryMonthly(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">
                        Notice Period (Days)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={180}
                        value={noticePeriodDays}
                        onChange={(e) => setNoticePeriodDays(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">
                      Cover Note / Culinary Specialties
                    </label>
                    <textarea
                      rows={3}
                      maxLength={3000}
                      placeholder="Highlight your kitchen brigade experience, cuisines, or hotel background..."
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={willingToRelocate}
                      onChange={(e) => setWillingToRelocate(e.target.checked)}
                      className="rounded text-orange-500"
                    />
                    Willing to relocate for this property
                  </label>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-7 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplyModal;