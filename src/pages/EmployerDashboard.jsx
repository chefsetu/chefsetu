import { useCallback, useEffect, useState } from 'react';
import {
  FiBriefcase,
  FiPlusCircle,
  FiUsers,
  FiCalendar,
  FiHome,
  FiBarChart2,
  FiCheckCircle,
  FiAlertCircle,
  FiTrash2,
  FiUpload,
  FiAward,
  FiEye,
  FiFileText,
  FiMail,
  FiPhone,
  FiX,
  FiEdit3,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { employerApi } from '../api/employerApi';
import { documentsApi } from '../api/documentsApi';
import { extractApiError } from '../utils/errorHandler';

const JOB_CATEGORIES = [
  'CULINARY',
  'BAKERY_PASTRY',
  'FOOD_AND_BEVERAGE',
  'BAR_AND_BEVERAGE',
  'FRONT_OFFICE',
  'HOUSEKEEPING',
  'HOTEL_MANAGEMENT',
  'CATERING',
  'KITCHEN_STEWARDING',
  'OTHER',
];

const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'SEASONAL',
  'INTERNSHIP',
  'EVENT_GIG',
];

const SHIFT_TYPES = [
  'DAY_SHIFT',
  'NIGHT_SHIFT',
  'SPLIT_SHIFT',
  'ROTATIONAL',
  'FLEXIBLE',
];

const EXPERIENCE_LEVELS = [
  'FRESHER',
  'JUNIOR_1_3_YRS',
  'MID_3_5_YRS',
  'SENIOR_5_10_YRS',
  'EXECUTIVE_10_PLUS_YRS',
];

const HOSPITALITY_TYPES = [
  'HOTEL_RESORT',
  'FINE_DINING_RESTAURANT',
  'CASUAL_DINING',
  'CLOUD_KITCHEN',
  'QSR_CHAIN',
  'CAFE_BAKERY',
  'CATERING_EVENTS',
  'BAR_NIGHTLIFE',
  'CRUISE_AVIATION',
  'HOSPITALITY_GROUP',
  'OTHER',
];

const COMPANY_SIZES = [
  'SIZE_1_10',
  'SIZE_11_50',
  'SIZE_51_200',
  'SIZE_201_500',
  'SIZE_500_PLUS',
];

const APPLICATION_STAGES = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'HIRED',
  'REJECTED',
];

const ROUND_TYPES = [
  'SCREENING',
  'TECHNICAL_CULINARY',
  'CULINARY_TRIAL',
  'OPERATIONS_MANAGER',
  'HR_CULTURE',
  'GM_FINAL',
];

const INTERVIEW_MODES = [
  'IN_PERSON',
  'VIDEO',
  'PHONE',
  'CULINARY_TRIAL',
  'WALK_IN_DRIVE',
];

const INTERVIEW_STATUSES = [
  'SCHEDULED',
  'CONFIRMED',
  'RESCHEDULE_REQUESTED',
  'RESCHEDULED',
  'COMPLETED',
  'NO_SHOW',
  'CANCELLED',
];

const RECOMMENDATIONS = ['STRONG_HIRE', 'HIRE', 'NEXT_ROUND', 'HOLD', 'NO_HIRE'];

const INITIAL_JOB_FORM = {
  companyId: '',
  title: '',
  jobCategory: 'CULINARY',
  employmentType: 'FULL_TIME',
  shiftType: 'SPLIT_SHIFT',
  experienceLevel: 'JUNIOR_1_3_YRS',
  minExperienceYears: 1,
  maxExperienceYears: 3,
  cuisineTagsInput: '',
  requiredSkillsInput: '',
  description: '',
  responsibilities: '',
  requirements: '',
  benefitsInput: 'Duty Meals, Health Insurance',
  accommodationProvided: false,
  mealsProvided: true,
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  workAddress: '',
  minSalaryMonthly: '',
  maxSalaryMonthly: '',
  currency: 'INR',
  salaryDisclosed: true,
  openingsCount: 1,
  applicationDeadline: '',
  publishImmediately: true,
};

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('post-job');
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Profile & Company state
  const [employerProfile, setEmployerProfile] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');

  // Funnel KPI state
  const [funnel, setFunnel] = useState(null);

  // Jobs state
  const [myJobs, setMyJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobForm, setJobForm] = useState(INITIAL_JOB_FORM);
  const [postingJob, setPostingJob] = useState(false);

  // Applicants & Interviews state
  const [selectedJobForApps, setSelectedJobForApps] = useState('');
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [interviews, setInterviews] = useState([]);

  // Applicant & Jobseeker Full Details Modal state (uses enriched EmployerApplicationResponse)
  const [viewingApplicant, setViewingApplicant] = useState(null);
  const [applicantDetail, setApplicantDetail] = useState(null);
  const [candidateDocs, setCandidateDocs] = useState([]);
  const [loadingCandidateModal, setLoadingCandidateModal] = useState(false);
  const [recruiterNotesDraft, setRecruiterNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Interview Schedule Modal state
  const [scheduleApp, setScheduleApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    roundTitle: 'Round 1: Executive Chef Culinary Trial',
    roundType: 'CULINARY_TRIAL',
    interviewMode: 'CULINARY_TRIAL',
    scheduledStartAt: '',
    scheduledEndAt: '',
    timezone: 'Asia/Kolkata',
    meetingLink: '',
    venueAddress: '',
    interviewerName: '',
    interviewerDesignation: '',
    interviewerContact: '',
    candidateInstructions: '',
  });

  // Direct Interview Status & Notes Update Modal (PATCH /api/v1/interviews/{id}/status)
  const [statusEditInterview, setStatusEditInterview] = useState(null);
  const [interviewStatusForm, setInterviewStatusForm] = useState({
    status: 'CONFIRMED',
    meetingLink: '',
    venueAddress: '',
    notes: '',
  });

  // Scorecard Modal state
  const [feedbackInterview, setFeedbackInterview] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    noShow: false,
    culinaryOrDomainRating: 5,
    communicationRating: 4,
    hygienePresentationRating: 5,
    overallRating: 5,
    recommendation: 'STRONG_HIRE',
    feedbackNotes: '',
    nextApplicationStatus: 'OFFERED',
    stageTransitionRemarks: '',
  });

  // Company & Employer Profile Forms
  const [companyForm, setCompanyForm] = useState({
    name: '',
    hospitalityType: 'FINE_DINING_RESTAURANT',
    tagline: '',
    description: '',
    cuisineFocusInput: '',
    companySize: 'SIZE_11_50',
    foundedYear: 2020,
    websiteUrl: '',
    officialEmail: '',
    contactPhone: '',
    addressLine: '',
    city: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    postalCode: '',
    gstOrRegistrationNumber: '',
    fssaiLicenseNumber: '',
  });

  const [recruiterForm, setRecruiterForm] = useState({
    companyId: '',
    designation: 'Head of Culinary & Talent Acquisition',
    department: 'Human Resources & Kitchen Operations',
    workEmail: '',
    workPhone: '',
    hiringAuthority: true,
    bio: '',
  });

  const notify = (type, text) => setBanner({ type, text });

  const loadWorkspace = useCallback(async () => {
    try {
      const [profileRes, companiesRes] = await Promise.allSettled([
        employerApi.getMyProfile(),
        employerApi.getMyCompanies(),
      ]);

      const prof = profileRes.status === 'fulfilled' ? profileRes.value : null;
      const compList = companiesRes.status === 'fulfilled' ? companiesRes.value : [];

      setEmployerProfile(prof);
      setCompanies(compList);

      const defaultCompId = prof?.company?.id || compList[0]?.id || '';
      setSelectedCompanyId(defaultCompId);
      setJobForm((prev) => ({ ...prev, companyId: defaultCompId }));

      if (prof) {
        setRecruiterForm({
          companyId: prof.company?.id || defaultCompId,
          designation: prof.designation || 'Hiring Manager',
          department: prof.department || '',
          workEmail: prof.workEmail || user?.email || '',
          workPhone: prof.workPhone || user?.phone || '',
          hiringAuthority: prof.hiringAuthority ?? true,
          bio: prof.bio || '',
        });
      }

      if (compList[0]) {
        const c = compList[0];
        setCompanyForm({
          name: c.name || '',
          hospitalityType: c.hospitalityType || 'FINE_DINING_RESTAURANT',
          tagline: c.tagline || '',
          description: c.description || '',
          cuisineFocusInput: (c.cuisineFocus || []).join(', '),
          companySize: c.companySize || 'SIZE_11_50',
          foundedYear: c.foundedYear || 2020,
          websiteUrl: c.websiteUrl || '',
          officialEmail: c.officialEmail || '',
          contactPhone: c.contactPhone || '',
          addressLine: c.addressLine || '',
          city: c.city || 'Hyderabad',
          state: c.state || 'Telangana',
          country: c.country || 'India',
          postalCode: c.postalCode || '',
          gstOrRegistrationNumber: c.gstOrRegistrationNumber || '',
          fssaiLicenseNumber: c.fssaiLicenseNumber || '',
        });
      }

      if (!defaultCompId) {
        setActiveTab('company');
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Unable to load employer workspace.'));
    }
  }, [user]);

  const loadMyJobs = useCallback(async () => {
    setJobsLoading(true);
    try {
      const pageData = await employerApi.getMyJobs({ page: 0, size: 50 });
      const list = pageData?.content || [];
      setMyJobs(list);
      if (list.length > 0 && !selectedJobForApps) {
        setSelectedJobForApps(list[0].id);
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load your job postings.'));
    } finally {
      setJobsLoading(false);
    }
  }, [selectedJobForApps]);

  const loadFunnel = useCallback(async () => {
    try {
      const data = await employerApi.getHiringFunnel(selectedCompanyId || undefined);
      setFunnel(data);
    } catch {
      // Optional metric load
    }
  }, [selectedCompanyId]);

  const loadApplicationsAndInterviews = useCallback(async () => {
    setAppsLoading(true);
    try {
      const [appsRes, interviewsRes] = await Promise.allSettled([
        selectedJobForApps
          ? employerApi.getApplicationsForJob(selectedJobForApps, { page: 0, size: 30 })
          : selectedCompanyId
            ? employerApi.getApplicationsForCompany(selectedCompanyId, { page: 0, size: 30 })
            : Promise.resolve({ content: [] }),
        employerApi.getEmployerInterviews({
          companyId: selectedCompanyId || undefined,
          page: 0,
          size: 30,
        }),
      ]);

      setApplications(appsRes.status === 'fulfilled' ? appsRes.value?.content || [] : []);
      setInterviews(
        interviewsRes.status === 'fulfilled' ? interviewsRes.value?.content || [] : []
      );
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load applicants and interviews.'));
    } finally {
      setAppsLoading(false);
    }
  }, [selectedJobForApps, selectedCompanyId]);

  useEffect(() => {
    loadWorkspace();
    loadMyJobs();
  }, [loadWorkspace, loadMyJobs]);

  useEffect(() => {
    if (activeTab === 'overview') loadFunnel();
    if (activeTab === 'applicants') loadApplicationsAndInterviews();
  }, [activeTab, loadFunnel, loadApplicationsAndInterviews]);

  // ================= VIEW FULL APPLICANT (Enriched EmployerApplicationResponse) =================
  const handleInspectApplicant = async (appSummary) => {
    setViewingApplicant(appSummary);
    setApplicantDetail(null);
    setCandidateDocs([]);
    setRecruiterNotesDraft('');
    setLoadingCandidateModal(true);

    try {
      const [appRes, docsRes] = await Promise.allSettled([
        employerApi.getApplicationDetail(appSummary.id),
        appSummary.jobseekerUserId
          ? documentsApi.getCandidateDocuments(appSummary.jobseekerUserId, { page: 0, size: 10 })
          : Promise.resolve({ content: [] }),
      ]);

      if (appRes.status === 'fulfilled' && appRes.value) {
        setApplicantDetail(appRes.value);
        setRecruiterNotesDraft(appRes.value.employerNotes || '');
      }
      if (docsRes.status === 'fulfilled' && docsRes.value) {
        setCandidateDocs(
          (docsRes.value.content || []).filter((d) => d.uploadStatus === 'UPLOADED')
        );
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Unable to load candidate details.'));
    } finally {
      setLoadingCandidateModal(false);
    }
  };

  const handleOpenDocument = async (documentId, directUrl) => {
    if (directUrl) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      const urlData = await documentsApi.getDownloadUrl(documentId);
      if (urlData?.downloadUrl) {
        window.open(urlData.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to generate S3 resume download URL.'));
    }
  };

  const handleSaveRecruiterNotes = async () => {
    if (!viewingApplicant) return;
    setSavingNotes(true);
    try {
      const updated = await employerApi.updateEmployerNotes(
        viewingApplicant.id,
        recruiterNotesDraft
      );
      setApplicantDetail(updated);
      notify('success', 'Private recruiter notes saved.');
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to save recruiter notes.'));
    } finally {
      setSavingNotes(false);
    }
  };

  // ================= INTERVIEW STATUS UPDATE (PATCH /api/v1/interviews/{id}/status) =================
  const openInterviewStatusModal = (iv) => {
    setStatusEditInterview(iv);
    setInterviewStatusForm({
      status: iv.status || 'CONFIRMED',
      meetingLink: iv.meetingLink || '',
      venueAddress: iv.venueAddress || '',
      notes: iv.candidateInstructions || '',
    });
  };

  const handleInterviewStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusEditInterview) return;
    try {
      await employerApi.updateInterviewStatus(statusEditInterview.id, {
        status: interviewStatusForm.status,
        meetingLink: interviewStatusForm.meetingLink.trim() || undefined,
        venueAddress: interviewStatusForm.venueAddress.trim() || undefined,
        notes: interviewStatusForm.notes.trim() || undefined,
      });
      notify('success', `Interview updated to ${interviewStatusForm.status}.`);
      setStatusEditInterview(null);
      loadApplicationsAndInterviews();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update interview status.'));
    }
  };

  // ================= JOB & STAGE HANDLERS =================
  const handleCreateJob = async (e) => {
    e.preventDefault();
    setBanner({ type: '', text: '' });

    if (jobForm.description.trim().length < 20) {
      notify('error', 'Job description must be at least 20 characters (backend validation rule).');
      return;
    }

    setPostingJob(true);
    try {
      const payload = {
        ...(jobForm.companyId ? { companyId: jobForm.companyId } : {}),
        title: jobForm.title.trim(),
        jobCategory: jobForm.jobCategory,
        employmentType: jobForm.employmentType,
        shiftType: jobForm.shiftType,
        experienceLevel: jobForm.experienceLevel,
        minExperienceYears: Number(jobForm.minExperienceYears),
        ...(jobForm.maxExperienceYears !== ''
          ? { maxExperienceYears: Number(jobForm.maxExperienceYears) }
          : {}),
        cuisineTags: jobForm.cuisineTagsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        requiredSkills: jobForm.requiredSkillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: jobForm.description.trim(),
        ...(jobForm.responsibilities.trim()
          ? { responsibilities: jobForm.responsibilities.trim() }
          : {}),
        ...(jobForm.requirements.trim() ? { requirements: jobForm.requirements.trim() } : {}),
        benefits: jobForm.benefitsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        accommodationProvided: Boolean(jobForm.accommodationProvided),
        mealsProvided: Boolean(jobForm.mealsProvided),
        city: jobForm.city.trim(),
        ...(jobForm.state.trim() ? { state: jobForm.state.trim() } : {}),
        ...(jobForm.country.trim() ? { country: jobForm.country.trim() } : {}),
        ...(jobForm.workAddress.trim() ? { workAddress: jobForm.workAddress.trim() } : {}),
        ...(jobForm.minSalaryMonthly !== ''
          ? { minSalaryMonthly: Number(jobForm.minSalaryMonthly) }
          : {}),
        ...(jobForm.maxSalaryMonthly !== ''
          ? { maxSalaryMonthly: Number(jobForm.maxSalaryMonthly) }
          : {}),
        currency: jobForm.currency || 'INR',
        salaryDisclosed: Boolean(jobForm.salaryDisclosed),
        openingsCount: Number(jobForm.openingsCount) || 1,
        ...(jobForm.applicationDeadline
          ? { applicationDeadline: jobForm.applicationDeadline }
          : {}),
        publishImmediately: Boolean(jobForm.publishImmediately),
      };

      const created = await employerApi.createJob(payload);
      notify('success', `Job "${created.title}" created (${created.status}) and is now live!`);
      setJobForm({ ...INITIAL_JOB_FORM, companyId: selectedCompanyId });
      await loadMyJobs();
      setActiveTab('my-jobs');
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to create job posting.'));
    } finally {
      setPostingJob(false);
    }
  };

  const handleJobStatusChange = async (jobId, status) => {
    try {
      await employerApi.updateJobStatus(jobId, status);
      notify('success', `Job status updated to ${status}.`);
      loadMyJobs();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update job status.'));
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting? (Allowed only if no applications exist)')) {
      return;
    }
    try {
      await employerApi.deleteJob(jobId);
      notify('success', 'Job deleted successfully.');
      loadMyJobs();
    } catch (err) {
      notify('error', extractApiError(err, 'Cannot delete job (it may already have applicants).'));
    }
  };

  const handleApplicationStageChange = async (applicationId, status) => {
    try {
      await employerApi.updateApplicationStatus(applicationId, { status });
      notify('success', `Applicant moved to ${status}.`);
      loadApplicationsAndInterviews();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update applicant stage.'));
    }
  };

  const handleScheduleInterviewSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleApp) return;
    try {
      await employerApi.scheduleInterview({
        applicationId: scheduleApp.id,
        roundTitle: interviewForm.roundTitle,
        roundType: interviewForm.roundType,
        interviewMode: interviewForm.interviewMode,
        scheduledStartAt: new Date(interviewForm.scheduledStartAt).toISOString(),
        scheduledEndAt: new Date(interviewForm.scheduledEndAt).toISOString(),
        timezone: interviewForm.timezone || 'Asia/Kolkata',
        ...(interviewForm.meetingLink ? { meetingLink: interviewForm.meetingLink } : {}),
        ...(interviewForm.venueAddress ? { venueAddress: interviewForm.venueAddress } : {}),
        ...(interviewForm.interviewerName ? { interviewerName: interviewForm.interviewerName } : {}),
        ...(interviewForm.interviewerDesignation
          ? { interviewerDesignation: interviewForm.interviewerDesignation }
          : {}),
        ...(interviewForm.interviewerContact
          ? { interviewerContact: interviewForm.interviewerContact }
          : {}),
        ...(interviewForm.candidateInstructions
          ? { candidateInstructions: interviewForm.candidateInstructions }
          : {}),
      });
      notify('success', `Interview scheduled for ${scheduleApp.candidateName}.`);
      setScheduleApp(null);
      loadApplicationsAndInterviews();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to schedule interview.'));
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackInterview) return;
    try {
      await employerApi.submitInterviewFeedback(feedbackInterview.id, {
        noShow: Boolean(feedbackForm.noShow),
        culinaryOrDomainRating: Number(feedbackForm.culinaryOrDomainRating),
        communicationRating: Number(feedbackForm.communicationRating),
        hygienePresentationRating: Number(feedbackForm.hygienePresentationRating),
        overallRating: Number(feedbackForm.overallRating),
        recommendation: feedbackForm.recommendation,
        ...(feedbackForm.feedbackNotes ? { feedbackNotes: feedbackForm.feedbackNotes } : {}),
        ...(feedbackForm.nextApplicationStatus
          ? { nextApplicationStatus: feedbackForm.nextApplicationStatus }
          : {}),
        ...(feedbackForm.stageTransitionRemarks
          ? { stageTransitionRemarks: feedbackForm.stageTransitionRemarks }
          : {}),
      });
      notify('success', 'Interview scorecard submitted.');
      setFeedbackInterview(null);
      loadApplicationsAndInterviews();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to submit interview scorecard.'));
    }
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: companyForm.name.trim(),
        hospitalityType: companyForm.hospitalityType,
        tagline: companyForm.tagline.trim() || undefined,
        description: companyForm.description.trim() || undefined,
        cuisineFocus: companyForm.cuisineFocusInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        companySize: companyForm.companySize,
        foundedYear: companyForm.foundedYear ? Number(companyForm.foundedYear) : undefined,
        websiteUrl: companyForm.websiteUrl.trim() || undefined,
        officialEmail: companyForm.officialEmail.trim() || undefined,
        contactPhone: companyForm.contactPhone.trim() || undefined,
        addressLine: companyForm.addressLine.trim() || undefined,
        city: companyForm.city.trim(),
        state: companyForm.state.trim() || undefined,
        country: companyForm.country.trim() || 'India',
        postalCode: companyForm.postalCode.trim() || undefined,
        gstOrRegistrationNumber: companyForm.gstOrRegistrationNumber.trim() || undefined,
        fssaiLicenseNumber: companyForm.fssaiLicenseNumber.trim() || undefined,
      };

      let savedCompany;
      if (selectedCompanyId) {
        savedCompany = await employerApi.updateCompany(selectedCompanyId, payload);
      } else {
        savedCompany = await employerApi.createCompany(payload);
      }

      await employerApi.upsertMyProfile({
        companyId: savedCompany.id,
        designation: recruiterForm.designation || 'Hiring Manager',
        department: recruiterForm.department || undefined,
        workEmail: recruiterForm.workEmail || undefined,
        workPhone: recruiterForm.workPhone || undefined,
        hiringAuthority: recruiterForm.hiringAuthority,
        bio: recruiterForm.bio || undefined,
      });

      notify('success', `Company "${savedCompany.name}" saved & linked to your employer profile!`);
      await loadWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to save company profile.'));
    }
  };

  const handleSaveRecruiterProfile = async (e) => {
    e.preventDefault();
    try {
      await employerApi.upsertMyProfile({
        ...(recruiterForm.companyId ? { companyId: recruiterForm.companyId } : {}),
        designation: recruiterForm.designation.trim(),
        department: recruiterForm.department.trim() || undefined,
        workEmail: recruiterForm.workEmail.trim() || undefined,
        workPhone: recruiterForm.workPhone.trim() || undefined,
        hiringAuthority: Boolean(recruiterForm.hiringAuthority),
        bio: recruiterForm.bio.trim() || undefined,
      });
      notify('success', 'Employer recruiter profile updated.');
      loadWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update recruiter profile.'));
    }
  };

  const handleCompanyLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCompanyId) return;
    try {
      await employerApi.uploadCompanyDocument({
        file,
        documentType: 'COMPANY_LOGO',
        companyId: selectedCompanyId,
        title: `${companyForm.name || 'Company'} Logo`,
        setAsPrimary: true,
      });
      notify('success', 'Company logo uploaded to AWS S3 and set as primary.');
      loadWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Logo upload failed.'));
    }
  };

  return (
    <div className="pt-24 pb-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 mb-8 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
              Employer Recruitment Workspace
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">
              Welcome, {user?.fullName}
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              {employerProfile?.company?.name
                ? `${employerProfile.company.name} • Verification: ${employerProfile.company.verificationStatus}`
                : 'Complete your hospitality company setup to start publishing openings'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('post-job')}
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors shadow-md"
          >
            <FiPlusCircle /> Post New Job
          </button>
        </div>

        {/* Status Alert */}
        {banner.text && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm flex items-center justify-between ${
              banner.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              {banner.type === 'error' ? <FiAlertCircle /> : <FiCheckCircle />}
              {banner.text}
            </span>
            <button
              type="button"
              onClick={() => setBanner({ type: '', text: '' })}
              className="text-xs font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-3">
          {[
            { id: 'post-job', label: 'Post New Job', icon: FiPlusCircle },
            { id: 'my-jobs', label: `My Jobs (${myJobs.length})`, icon: FiBriefcase },
            { id: 'applicants', label: 'Applicants & Interviews', icon: FiUsers },
            { id: 'overview', label: 'Hiring Funnel', icon: FiBarChart2 },
            { id: 'company', label: 'Company & Profile', icon: FiHome },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-400 hover:text-orange-600'
                }`}
              >
                <Icon />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: POST NEW JOB ==================== */}
        {activeTab === 'post-job' && (
          <form
            onSubmit={handleCreateJob}
            className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6"
          >
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                Publish a Hospitality Job Opening
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Fields map directly to <code className="text-orange-600">POST /api/v1/jobs</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {companies.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Company / Property
                  </label>
                  <select
                    value={jobForm.companyId}
                    onChange={(e) => setJobForm({ ...jobForm, companyId: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.city})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={200}
                  placeholder="e.g. Executive Sous Chef - Indian & Tandoor"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Hospitality Category *
                </label>
                <select
                  value={jobForm.jobCategory}
                  onChange={(e) => setJobForm({ ...jobForm, jobCategory: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Employment Type *
                </label>
                <select
                  value={jobForm.employmentType}
                  onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {EMPLOYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Shift Type
                </label>
                <select
                  value={jobForm.shiftType}
                  onChange={(e) => setJobForm({ ...jobForm, shiftType: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {SHIFT_TYPES.map((shift) => (
                    <option key={shift} value={shift}>
                      {shift.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Experience Level *
                </label>
                <select
                  value={jobForm.experienceLevel}
                  onChange={(e) => setJobForm({ ...jobForm, experienceLevel: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Min Exp (Years) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={50}
                    required
                    value={jobForm.minExperienceYears}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, minExperienceYears: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Max Exp (Years)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={60}
                    value={jobForm.maxExperienceYears}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, maxExperienceYears: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Openings Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={jobForm.openingsCount}
                    onChange={(e) => setJobForm({ ...jobForm, openingsCount: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={jobForm.applicationDeadline}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, applicationDeadline: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={jobForm.city}
                  onChange={(e) => setJobForm({ ...jobForm, city: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={jobForm.state}
                    onChange={(e) => setJobForm({ ...jobForm, state: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={jobForm.country}
                    onChange={(e) => setJobForm({ ...jobForm, country: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Property / Kitchen Work Address
                </label>
                <input
                  type="text"
                  maxLength={300}
                  placeholder="Plot 42, Jubilee Hills Road No. 36, Hyderabad"
                  value={jobForm.workAddress}
                  onChange={(e) => setJobForm({ ...jobForm, workAddress: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Min Salary / Mo
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="35000"
                    value={jobForm.minSalaryMonthly}
                    onChange={(e) => setJobForm({ ...jobForm, minSalaryMonthly: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Max Salary / Mo
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="55000"
                    value={jobForm.maxSalaryMonthly}
                    onChange={(e) => setJobForm({ ...jobForm, maxSalaryMonthly: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={jobForm.currency}
                    onChange={(e) => setJobForm({ ...jobForm, currency: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="AED">AED</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Cuisine Tags (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Hyderabadi, North Indian, Tandoor"
                  value={jobForm.cuisineTagsInput}
                  onChange={(e) => setJobForm({ ...jobForm, cuisineTagsInput: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Menu Engineering, HACCP, Food Cost Control"
                  value={jobForm.requiredSkillsInput}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, requiredSkillsInput: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Benefits (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Duty Meals, Staff Accommodation, Health Insurance"
                  value={jobForm.benefitsInput}
                  onChange={(e) => setJobForm({ ...jobForm, benefitsInput: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Job Description * (minimum 20 characters)
              </label>
              <textarea
                rows={4}
                required
                minLength={20}
                maxLength={6000}
                placeholder="Describe the kitchen/hotel role, brigade structure, and property standards..."
                value={jobForm.description}
                onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Key Responsibilities (one per line)
                </label>
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={jobForm.responsibilities}
                  onChange={(e) => setJobForm({ ...jobForm, responsibilities: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Candidate Requirements (one per line)
                </label>
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={jobForm.requirements}
                  onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={jobForm.mealsProvided}
                  onChange={(e) => setJobForm({ ...jobForm, mealsProvided: e.target.checked })}
                  className="rounded text-orange-500"
                />
                Duty Meals Provided
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={jobForm.accommodationProvided}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, accommodationProvided: e.target.checked })
                  }
                  className="rounded text-orange-500"
                />
                Staff Accommodation Provided
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={jobForm.salaryDisclosed}
                  onChange={(e) => setJobForm({ ...jobForm, salaryDisclosed: e.target.checked })}
                  className="rounded text-orange-500"
                />
                Disclose Salary Publicly
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={jobForm.publishImmediately}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, publishImmediately: e.target.checked })
                  }
                  className="rounded text-orange-500"
                />
                Publish Immediately
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={postingJob}
                className="px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition-colors"
              >
                {postingJob ? 'Publishing Job...' : 'Submit & Publish Job'}
              </button>
            </div>
          </form>
        )}

        {/* ==================== TAB 2: MY JOBS ==================== */}
        {activeTab === 'my-jobs' && (
          <div className="space-y-4">
            {jobsLoading ? (
              <div className="bg-white rounded-2xl p-8 text-center text-slate-500">
                Loading your posted jobs...
              </div>
            ) : myJobs.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                <p className="text-slate-600 font-medium mb-4">
                  You haven&apos;t posted any jobs yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('post-job')}
                  className="px-6 py-2.5 bg-orange-500 text-white font-bold rounded-xl"
                >
                  Create First Job Opening
                </button>
              </div>
            ) : (
              myJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-lg font-extrabold text-slate-900">{job.title}</h3>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-600">
                        {job.status}
                      </span>
                      {job.featured && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">
                      {job.company?.name} • {job.city} • {job.openingsCount} openings •{' '}
                      <strong>{job.applicationsCount ?? 0} applicants</strong> •{' '}
                      {job.viewsCount ?? 0} views
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJobForApps(job.id);
                        setActiveTab('applicants');
                      }}
                      className="px-3.5 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-orange-500 transition-colors"
                    >
                      View Applicants ({job.applicationsCount ?? 0})
                    </button>

                    <select
                      value={job.status}
                      onChange={(e) => handleJobStatusChange(job.id, e.target.value)}
                      className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-slate-50"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="PAUSED">PAUSED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteJob(job.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Job"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== TAB 3: APPLICANTS & INTERVIEWS ==================== */}
        {activeTab === 'applicants' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Applicant Pipeline</h2>
                  <p className="text-xs text-slate-500">
                    Inspect full jobseeker profiles &amp; S3 resumes, update stages, and schedule interviews
                  </p>
                </div>

                <select
                  value={selectedJobForApps}
                  onChange={(e) => setSelectedJobForApps(e.target.value)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold bg-slate-50"
                >
                  <option value="">All Company Jobs</option>
                  {myJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} ({j.applicationsCount ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              {appsLoading ? (
                <p className="text-sm text-slate-500">Loading applications...</p>
              ) : applications.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No applications found for this selection yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900">{app.candidateName}</h4>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                            {app.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          Role: {app.candidatePrimaryRole || 'Hospitality Candidate'} • Exp:{' '}
                          {app.candidateExperienceYears ?? 0} yrs • City:{' '}
                          {app.candidateCity || 'N/A'} • Availability:{' '}
                          {app.candidateAvailability || 'N/A'}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Applied for: <strong>{app.jobTitle}</strong>
                          {app.expectedSalaryMonthly
                            ? ` • Expected: ₹${Number(app.expectedSalaryMonthly).toLocaleString('en-IN')}/mo`
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleInspectApplicant(app)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          <FiEye /> View Profile &amp; Resume
                        </button>

                        <select
                          value={app.status}
                          onChange={(e) => handleApplicationStageChange(app.id, e.target.value)}
                          className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
                        >
                          {APPLICATION_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setScheduleApp(app)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          <FiCalendar /> Schedule Interview
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Scheduled Interviews List (Uses Enriched InterviewSummaryResponse) */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4">
                Scheduled Interviews &amp; Culinary Trials ({interviews.length})
              </h3>
              {interviews.length === 0 ? (
                <p className="text-sm text-slate-500">No interviews scheduled yet.</p>
              ) : (
                <div className="space-y-3">
                  {interviews.map((iv) => (
                    <div
                      key={iv.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900">
                          {iv.candidateName} — {iv.roundTitle}
                        </p>
                        <p className="text-xs text-slate-600">
                          {iv.jobTitle} • Mode: {iv.interviewMode} • Status:{' '}
                          <span className="font-bold text-orange-600">{iv.status}</span> •{' '}
                          {new Date(iv.scheduledStartAt).toLocaleString()}
                        </p>
                        {iv.meetingLink && (
                          <p className="text-xs text-blue-600">
                            Meeting Link:{' '}
                            <a
                              href={iv.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline"
                            >
                              {iv.meetingLink}
                            </a>
                          </p>
                        )}
                        {iv.venueAddress && (
                          <p className="text-xs text-slate-500">Venue: {iv.venueAddress}</p>
                        )}
                        {iv.candidateInstructions && (
                          <p className="text-xs text-slate-500">
                            Notes / Instructions: {iv.candidateInstructions}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openInterviewStatusModal(iv)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:border-orange-500 text-slate-800 text-xs font-bold rounded-lg transition-colors"
                        >
                          <FiEdit3 /> Update Status / Notes
                        </button>

                        <button
                          type="button"
                          onClick={() => setFeedbackInterview(iv)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          <FiAward /> Submit Scorecard
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: HIRING FUNNEL ==================== */}
        {activeTab === 'overview' && (
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 mb-6">
              Recruitment Funnel Analytics
            </h2>
            {!funnel ? (
              <p className="text-sm text-slate-500">Loading funnel metrics...</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Published Jobs', value: funnel.publishedJobs },
                  { label: 'Total Openings', value: funnel.totalOpenings },
                  { label: 'Total Job Views', value: funnel.totalJobViews },
                  { label: 'Total Applications', value: funnel.totalApplications },
                  { label: 'Shortlisted', value: funnel.shortlistedCount },
                  { label: 'Interviews Scheduled', value: funnel.interviewScheduledCount },
                  { label: 'Hired Candidates', value: funnel.hiredCount },
                  {
                    label: 'Hire Conversion Rate',
                    value: `${Number(funnel.applicationToHireRatePercent || 0).toFixed(1)}%`,
                  },
                ].map((kpi, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="text-2xl font-black text-slate-900 mt-1">{kpi.value ?? 0}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 5: COMPANY & RECRUITER PROFILE ==================== */}
        {activeTab === 'company' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form
              onSubmit={handleSaveCompany}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {selectedCompanyId ? 'Update Hospitality Company' : 'Register Hospitality Company'}
                </h2>
                {selectedCompanyId && (
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 cursor-pointer hover:underline">
                    <FiUpload /> Upload Logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleCompanyLogoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company / Hotel / Restaurant Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hospitality Type *
                  </label>
                  <select
                    value={companyForm.hospitalityType}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, hospitalityType: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50"
                  >
                    {HOSPITALITY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Size *
                  </label>
                  <select
                    value={companyForm.companySize}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, companySize: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50"
                  >
                    {COMPANY_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace('SIZE_', '').replace('_', '–')} Employees
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={companyForm.city}
                    onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={companyForm.state}
                    onChange={(e) => setCompanyForm({ ...companyForm, state: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GST / Registration No.
                  </label>
                  <input
                    type="text"
                    value={companyForm.gstOrRegistrationNumber}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, gstOrRegistrationNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    FSSAI License No.
                  </label>
                  <input
                    type="text"
                    value={companyForm.fssaiLicenseNumber}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, fssaiLicenseNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cuisine Focus (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Hyderabadi, North Indian, Tandoor"
                  value={companyForm.cuisineFocusInput}
                  onChange={(e) =>
                    setCompanyForm({ ...companyForm, cuisineFocusInput: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={companyForm.description}
                  onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm transition-colors"
              >
                Save Company Details
              </button>
            </form>

            <form
              onSubmit={handleSaveRecruiterProfile}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
                Recruiter / Hiring Manager Profile
              </h2>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                <input
                  type="text"
                  required
                  value={recruiterForm.designation}
                  onChange={(e) =>
                    setRecruiterForm({ ...recruiterForm, designation: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={recruiterForm.department}
                  onChange={(e) =>
                    setRecruiterForm({ ...recruiterForm, department: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Work Email</label>
                  <input
                    type="email"
                    value={recruiterForm.workEmail}
                    onChange={(e) =>
                      setRecruiterForm({ ...recruiterForm, workEmail: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Work Phone</label>
                  <input
                    type="tel"
                    value={recruiterForm.workPhone}
                    onChange={(e) =>
                      setRecruiterForm({ ...recruiterForm, workPhone: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Recruiter Bio</label>
                <textarea
                  rows={3}
                  value={recruiterForm.bio}
                  onChange={(e) => setRecruiterForm({ ...recruiterForm, bio: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl text-sm transition-colors"
              >
                Update Recruiter Profile
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ==================== CANDIDATE FULL PROFILE & RESUME MODAL (Enriched DTO) ==================== */}
      {viewingApplicant && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setViewingApplicant(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {applicantDetail?.candidateProfilePhotoUrl && (
                  <img
                    src={applicantDetail.candidateProfilePhotoUrl}
                    alt={applicantDetail.candidateName}
                    className="w-14 h-14 rounded-full object-cover border-2 border-orange-400"
                  />
                )}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
                    Candidate Application &amp; Profile
                  </span>
                  <h3 className="text-2xl font-extrabold mt-0.5">
                    {applicantDetail?.candidateName || viewingApplicant.candidateName}
                  </h3>
                  <p className="text-sm text-slate-300 mt-0.5">
                    {applicantDetail?.candidatePrimaryRole ||
                      viewingApplicant.candidatePrimaryRole ||
                      'Hospitality Candidate'}{' '}
                    • Applied for <strong>{viewingApplicant.jobTitle}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingApplicant(null)}
                className="text-slate-300 hover:text-white p-1.5 rounded-lg"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 space-y-6 bg-slate-50">
              {loadingCandidateModal ? (
                <div className="py-10 text-center text-sm text-slate-500 animate-pulse">
                  Loading candidate profile, skills, experience &amp; S3 resume...
                </div>
              ) : (
                <>
                  {/* Contact & Application Snapshot */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2.5 text-slate-700">
                      <FiMail className="text-orange-500 shrink-0" />
                      <span className="truncate">
                        {applicantDetail?.candidateEmail || 'Email not available'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-700">
                      <FiPhone className="text-orange-500 shrink-0" />
                      <span>{applicantDetail?.candidatePhone || 'Phone not provided'}</span>
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase text-slate-400 block">
                        Experience &amp; City
                      </span>
                      <span className="font-semibold text-slate-800">
                        {applicantDetail?.candidateExperienceYears ??
                          viewingApplicant.candidateExperienceYears ??
                          0}{' '}
                        Years •{' '}
                        {applicantDetail?.candidateCity || viewingApplicant.candidateCity || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase text-slate-400 block">
                        Expected Salary &amp; Notice
                      </span>
                      <span className="font-semibold text-slate-800">
                        {applicantDetail?.expectedSalaryMonthly
                          ? `₹${Number(applicantDetail.expectedSalaryMonthly).toLocaleString('en-IN')}/mo`
                          : 'Negotiable'}{' '}
                        • {applicantDetail?.noticePeriodDays ?? 0} days notice
                      </span>
                    </div>
                  </div>

                  {/* S3 Resume & Documents */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                    <h4 className="font-bold text-slate-900 text-sm">
                      Resume &amp; S3 Uploaded Documents
                    </h4>

                    {applicantDetail?.resumeDownloadUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenDocument(
                            applicantDetail.resumeDocumentId,
                            applicantDetail.resumeDownloadUrl
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-sm"
                      >
                        <FiFileText /> Open Application Resume (S3)
                      </button>
                    )}

                    {candidateDocs.length > 0 ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {candidateDocs.map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => handleOpenDocument(doc.id, null)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg"
                          >
                            <FiFileText className="text-orange-500" />
                            {doc.title || doc.originalFileName} ({doc.documentType})
                          </button>
                        ))}
                      </div>
                    ) : (
                      !applicantDetail?.resumeDownloadUrl && (
                        <p className="text-xs text-slate-500">
                          No S3 resume attached to this candidate profile yet.
                        </p>
                      )
                    )}
                  </div>

                  {/* Cover Note */}
                  {applicantDetail?.coverNote && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                      <h4 className="font-bold text-slate-900 text-sm mb-2">Cover Note</h4>
                      <p className="text-sm text-slate-600 whitespace-pre-line">
                        {applicantDetail.coverNote}
                      </p>
                    </div>
                  )}

                  {/* Full Career Profile Directly From EmployerApplicationResponse */}
                  {applicantDetail && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                      <h4 className="font-bold text-slate-900 text-sm">
                        Hospitality Career Profile (
                        {applicantDetail.candidateProfileCompletion ?? 0}% Complete)
                      </h4>

                      {applicantDetail.candidateSummary && (
                        <p className="text-sm text-slate-600">{applicantDetail.candidateSummary}</p>
                      )}

                      {applicantDetail.candidateCuisineSpecialties?.length > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400 mb-1.5">
                            Cuisine Specialties
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {applicantDetail.candidateCuisineSpecialties.map((c, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {applicantDetail.skills?.length > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400 mb-1.5">
                            Verified Skills
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {applicantDetail.skills.map((s) => (
                              <span
                                key={s.id}
                                className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                              >
                                {s.skillName} ({s.proficiencyLevel})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {applicantDetail.experiences?.length > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400 mb-1.5">
                            Kitchen &amp; Hotel Work History
                          </p>
                          <div className="space-y-2">
                            {applicantDetail.experiences.map((exp) => (
                              <div
                                key={exp.id}
                                className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                              >
                                <p className="font-bold text-slate-900">
                                  {exp.jobTitle} — {exp.organizationName}
                                </p>
                                <p className="text-slate-500">
                                  {exp.propertyType} • {exp.location} ({exp.startDate} –{' '}
                                  {exp.currentlyWorking ? 'Present' : exp.endDate})
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {applicantDetail.educations?.length > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400 mb-1.5">
                            Education &amp; Certifications
                          </p>
                          <div className="space-y-2">
                            {applicantDetail.educations.map((edu) => (
                              <div
                                key={edu.id}
                                className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                              >
                                <p className="font-bold text-slate-900">
                                  {edu.degreeOrDiploma} — {edu.institutionName}
                                </p>
                                <p className="text-slate-500">
                                  {edu.fieldOfStudy} ({edu.startYear} –{' '}
                                  {edu.currentlyStudying ? 'Present' : edu.endYear})
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Private Recruiter Notes */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5">
                    <label className="block font-bold text-slate-900 text-sm">
                      Private Recruiter Notes (Hidden from Candidate)
                    </label>
                    <textarea
                      rows={2}
                      value={recruiterNotesDraft}
                      onChange={(e) => setRecruiterNotesDraft(e.target.value)}
                      placeholder="Add internal evaluation notes for your hiring team..."
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                    />
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveRecruiterNotes}
                      className="px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      {savingNotes ? 'Saving Notes...' : 'Save Private Notes'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== UPDATE INTERVIEW STATUS / NOTES MODAL ==================== */}
      {statusEditInterview && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleInterviewStatusSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Update Interview Status — {statusEditInterview.candidateName}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Interview Status *
              </label>
              <select
                value={interviewStatusForm.status}
                onChange={(e) =>
                  setInterviewStatusForm({ ...interviewStatusForm, status: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              >
                {INTERVIEW_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Meeting / Call Link (Optional)
              </label>
              <input
                type="text"
                placeholder="https://meet.google.com/..."
                value={interviewStatusForm.meetingLink}
                onChange={(e) =>
                  setInterviewStatusForm({ ...interviewStatusForm, meetingLink: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                On-Site Venue Address (Optional)
              </label>
              <input
                type="text"
                placeholder="Main Kitchen, Jubilee Hills, Hyderabad"
                value={interviewStatusForm.venueAddress}
                onChange={(e) =>
                  setInterviewStatusForm({ ...interviewStatusForm, venueAddress: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                On-Site Instructions / Status Notes
              </label>
              <textarea
                rows={3}
                placeholder="Report to Sous Chef desk 15 mins early..."
                value={interviewStatusForm.notes}
                onChange={(e) =>
                  setInterviewStatusForm({ ...interviewStatusForm, notes: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusEditInterview(null)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-500 text-white rounded-lg text-sm font-bold"
              >
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SCHEDULE INTERVIEW MODAL */}
      {scheduleApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleInterviewSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Schedule Interview — {scheduleApp.candidateName}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Round Title *</label>
              <input
                type="text"
                required
                value={interviewForm.roundTitle}
                onChange={(e) =>
                  setInterviewForm({ ...interviewForm, roundTitle: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Round Type *</label>
                <select
                  value={interviewForm.roundType}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, roundType: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  {ROUND_TYPES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mode *</label>
                <select
                  value={interviewForm.interviewMode}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, interviewMode: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  {INTERVIEW_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Start Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.scheduledStartAt}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, scheduledStartAt: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">End Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.scheduledEndAt}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, scheduledEndAt: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Venue Address or Meeting Link
              </label>
              <input
                type="text"
                placeholder="Main Kitchen address or Google Meet link"
                value={interviewForm.venueAddress}
                onChange={(e) =>
                  setInterviewForm({
                    ...interviewForm,
                    venueAddress: e.target.value,
                    meetingLink: e.target.value.startsWith('http') ? e.target.value : '',
                  })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Candidate Instructions
              </label>
              <textarea
                rows={2}
                placeholder="Bring chef whites and knife kit..."
                value={interviewForm.candidateInstructions}
                onChange={(e) =>
                  setInterviewForm({ ...interviewForm, candidateInstructions: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setScheduleApp(null)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-500 text-white rounded-lg text-sm font-bold"
              >
                Confirm Schedule
              </button>
            </div>
          </form>
        </div>
      )}

      {/* INTERVIEW SCORECARD MODAL */}
      {feedbackInterview && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleFeedbackSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Interview Scorecard — {feedbackInterview.candidateName}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Culinary / Domain (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={feedbackForm.culinaryOrDomainRating}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, culinaryOrDomainRating: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hygiene &amp; HACCP (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={feedbackForm.hygienePresentationRating}
                  onChange={(e) =>
                    setFeedbackForm({
                      ...feedbackForm,
                      hygienePresentationRating: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Communication (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={feedbackForm.communicationRating}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, communicationRating: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Overall Rating (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={feedbackForm.overallRating}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, overallRating: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recommendation *
                </label>
                <select
                  value={feedbackForm.recommendation}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, recommendation: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  {RECOMMENDATIONS.map((rec) => (
                    <option key={rec} value={rec}>
                      {rec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Next Application Stage
                </label>
                <select
                  value={feedbackForm.nextApplicationStatus}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, nextApplicationStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="">Keep Current Stage</option>
                  {APPLICATION_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Feedback Notes</label>
              <textarea
                rows={3}
                value={feedbackForm.feedbackNotes}
                onChange={(e) =>
                  setFeedbackForm({ ...feedbackForm, feedbackNotes: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFeedbackInterview(null)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-500 text-white rounded-lg text-sm font-bold"
              >
                Submit Scorecard
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;