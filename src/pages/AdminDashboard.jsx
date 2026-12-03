import { useCallback, useEffect, useState } from 'react';
import {
  FiShield,
  FiUsers,
  FiHome,
  FiBriefcase,
  FiActivity,
  FiMail,
  FiDownload,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiEye,
  FiX,
  FiFileText,
  FiUserCheck,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';
import { extractApiError } from '../utils/errorHandler';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [banner, setBanner] = useState({ type: '', text: '' });

  // KPI & Reports
  const [overview, setOverview] = useState(null);
  const [cityReport, setCityReport] = useState([]);
  const [categoryReport, setCategoryReport] = useState([]);

  // Companies & Company-wise Employers Overview
  const [companies, setCompanies] = useState([]);
  const [companyEmployersOverview, setCompanyEmployersOverview] = useState([]);
  const [verificationFilter, setVerificationFilter] = useState('');
  const [processingCompanyId, setProcessingCompanyId] = useState(null);

  // Employers Overview
  const [employersOverview, setEmployersOverview] = useState([]);

  // Jobseekers Directory
  const [jobseekers, setJobseekers] = useState([]);
  const [jobseekerSearch, setJobseekerSearch] = useState('');

  // Jobs
  const [jobs, setJobs] = useState([]);

  // Users
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');

  // Logs
  const [moderationLogs, setModerationLogs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);

  // 360-Degree Detail Modal (type: 'company' | 'employer' | 'jobseeker')
  const [detailModal, setDetailModal] = useState({
    open: false,
    type: '',
    loading: false,
    data: null,
  });

  const notify = (type, text) => setBanner({ type, text });

  const loadOverview = useCallback(async () => {
    try {
      const [kpiRes, cityRes, catRes] = await Promise.allSettled([
        adminApi.getDashboardOverview(),
        adminApi.getCityDemandReport(8),
        adminApi.getCategoryBreakdownReport(),
      ]);
      if (kpiRes.status === 'fulfilled') setOverview(kpiRes.value);
      if (cityRes.status === 'fulfilled') setCityReport(cityRes.value);
      if (catRes.status === 'fulfilled') setCategoryReport(catRes.value);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load admin overview.'));
    }
  }, []);

  const loadCompanies = useCallback(async () => {
    try {
      const [compPage, compEmpList] = await Promise.allSettled([
        adminApi.searchCompanies({
          verificationStatus: verificationFilter || undefined,
          page: 0,
          size: 30,
        }),
        adminApi.getAllCompaniesEmployersOverview(),
      ]);
      if (compPage.status === 'fulfilled') {
        setCompanies(compPage.value?.content || []);
      }
      if (compEmpList.status === 'fulfilled') {
        setCompanyEmployersOverview(compEmpList.value || []);
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load companies.'));
    }
  }, [verificationFilter]);

  const loadEmployers = useCallback(async () => {
    try {
      const list = await adminApi.getEmployerWiseOverview();
      setEmployersOverview(list);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load employers overview.'));
    }
  }, []);

  const loadJobseekers = useCallback(async () => {
    try {
      const data = await adminApi.searchJobseekers({
        keyword: jobseekerSearch.trim() || undefined,
        page: 0,
        size: 30,
      });
      setJobseekers(data?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load jobseekers.'));
    }
  }, [jobseekerSearch]);

  const loadJobs = useCallback(async () => {
    try {
      const data = await adminApi.searchJobs({ page: 0, size: 30 });
      setJobs(data?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load platform jobs.'));
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const data = await adminApi.searchUsers({
        role: roleFilter || undefined,
        page: 0,
        size: 30,
      });
      setUsers(data?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load users.'));
    }
  }, [roleFilter]);

  const loadLogs = useCallback(async () => {
    try {
      const [modRes, audRes, mailRes] = await Promise.allSettled([
        adminApi.getModerationLogs({ page: 0, size: 20 }),
        adminApi.searchAuditLogs({ page: 0, size: 20 }),
        adminApi.getEmailLogs({ page: 0, size: 20 }),
      ]);
      if (modRes.status === 'fulfilled') setModerationLogs(modRes.value?.content || []);
      if (audRes.status === 'fulfilled') setAuditLogs(audRes.value?.content || []);
      if (mailRes.status === 'fulfilled') setEmailLogs(mailRes.value?.content || []);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to load governance logs.'));
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'overview') loadOverview();
    if (activeTab === 'companies') loadCompanies();
    if (activeTab === 'employers') loadEmployers();
    if (activeTab === 'jobseekers') loadJobseekers();
    if (activeTab === 'jobs') loadJobs();
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'logs') loadLogs();
  }, [
    activeTab,
    loadOverview,
    loadCompanies,
    loadEmployers,
    loadJobseekers,
    loadJobs,
    loadUsers,
    loadLogs,
  ]);

  // ================= 360-DEGREE DETAIL INSPECTORS =================
  const openFullDetailModal = async (type, id) => {
    setDetailModal({ open: true, type, loading: true, data: null });
    try {
      let data = null;
      if (type === 'company') data = await adminApi.getCompanyFullDetail(id);
      if (type === 'employer') data = await adminApi.getEmployerFullDetail(id);
      if (type === 'jobseeker') data = await adminApi.getJobseekerFullDetail(id);
      setDetailModal({ open: true, type, loading: false, data });
    } catch (err) {
      setDetailModal({ open: false, type: '', loading: false, data: null });
      notify('error', extractApiError(err, `Failed to load ${type} full details.`));
    }
  };

  // ================= ADMIN ACTIONS =================
  const handleVerifyCompany = async (companyId, verificationStatus) => {
    setProcessingCompanyId(companyId);
    try {
      const updated = await adminApi.verifyCompany(companyId, {
        verificationStatus,
        verificationNotes: `Updated to ${verificationStatus} by Admin`,
        notifyOwner: true,
      });

      if (updated?.id) {
        setCompanies((prev) =>
          prev.map((item) =>
            item.id === companyId
              ? { ...item, verificationStatus: updated.verificationStatus }
              : item
          )
        );
      }

      notify('success', `Company marked as ${verificationStatus}.`);
      await loadCompanies();
    } catch (err) {
      notify('error', extractApiError(err, 'Company verification failed.'));
    } finally {
      setProcessingCompanyId(null);
    }
  };

  const handleToggleCompanyActive = async (company) => {
    setProcessingCompanyId(company.id);
    try {
      const nextActive = !company.active;
      await adminApi.updateCompanyStatus(company.id, {
        active: nextActive,
        reason: nextActive ? 'Company activated by Admin' : 'Company suspended by Admin',
        notifyOwner: true,
      });
      setCompanies((prev) =>
        prev.map((item) => (item.id === company.id ? { ...item, active: nextActive } : item))
      );
      notify('success', `Company ${nextActive ? 'activated' : 'suspended'}.`);
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update company status.'));
    } finally {
      setProcessingCompanyId(null);
    }
  };

  const handleToggleFeaturedJob = async (job) => {
    try {
      await adminApi.moderateJob(job.id, {
        featured: !job.featured,
        reason: !job.featured ? 'Featured by Admin' : 'Unfeatured by Admin',
        notifyEmployer: true,
      });
      notify('success', `Job "${job.title}" featured flag updated.`);
      loadJobs();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to moderate job.'));
    }
  };

  const handleModerateJobStatus = async (jobId, status) => {
    try {
      await adminApi.moderateJob(jobId, {
        status,
        reason: `Status changed to ${status} by Admin`,
        notifyEmployer: true,
      });
      notify('success', `Job status updated to ${status}.`);
      loadJobs();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update job status.'));
    }
  };

  const handleToggleUserActive = async (targetUser) => {
    try {
      await adminApi.updateUserStatus(targetUser.id, {
        active: !targetUser.active,
        reason: !targetUser.active ? 'Account activated by Admin' : 'Account suspended by Admin',
        notifyUser: true,
      });
      notify('success', `User ${targetUser.email} status updated.`);
      loadUsers();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to update user status.'));
    }
  };

  const handleRetryEmail = async (emailLogId) => {
    try {
      await adminApi.retryFailedEmail(emailLogId);
      notify('success', 'Email retry triggered.');
      loadLogs();
    } catch (err) {
      notify('error', extractApiError(err, 'Email retry failed.'));
    }
  };

  const handleDownloadCsv = async () => {
    try {
      const blob = await adminApi.exportAuditLogsCsv({ maxRows: 1000 });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chefsetu-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      notify('error', extractApiError(err, 'CSV export failed.'));
    }
  };

  const getCompanyEmployeeStats = (companyId) =>
    companyEmployersOverview.find((item) => item.companyId === companyId);

  return (
    <div className="pt-24 pb-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 mb-8 shadow-lg">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
            Platform Governance &amp; Administration
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold mt-1">
            ChefSetu Admin Control Center
          </h1>
          <p className="text-slate-300 text-sm mt-1">Signed in as {user?.email}</p>
        </div>

        {/* Alert */}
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

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-3">
          {[
            { id: 'overview', label: 'KPI Overview & Reports', icon: FiShield },
            { id: 'companies', label: 'Companies & Recruiters', icon: FiHome },
            { id: 'employers', label: 'Employers Overview', icon: FiUserCheck },
            { id: 'jobseekers', label: 'Jobseekers 360°', icon: FiUsers },
            { id: 'jobs', label: 'Jobs Moderation', icon: FiBriefcase },
            { id: 'users', label: 'All Users', icon: FiUsers },
            { id: 'logs', label: 'Audit & Email Logs', icon: FiActivity },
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

        {/* ==================== TAB 1: KPI OVERVIEW & REPORTS ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {overview && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: overview.totalUsers },
                  { label: 'Jobseekers', value: overview.totalJobseekers },
                  { label: 'Employers', value: overview.totalEmployers },
                  { label: 'Pending Companies', value: overview.pendingVerificationCompanies },
                  { label: 'Verified Companies', value: overview.verifiedCompanies },
                  { label: 'Published Jobs', value: overview.publishedJobs },
                  { label: 'Total Applications', value: overview.totalApplications },
                  { label: 'Candidates Hired', value: overview.hiredApplications },
                ].map((item, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                    <p className="text-2xl font-black text-slate-900 mt-1">{item.value ?? 0}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-900 mb-4">Top Hiring Cities</h3>
                {cityReport.length === 0 ? (
                  <p className="text-sm text-slate-500">No city data available yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {cityReport.map((c, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm p-3 rounded-xl bg-slate-50"
                      >
                        <span className="font-bold text-slate-800">{c.city}</span>
                        <span className="text-slate-600">
                          {c.publishedJobs} jobs • {c.totalApplications} apps • {c.hiredCount} hired
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-900 mb-4">Category Breakdown</h3>
                {categoryReport.length === 0 ? (
                  <p className="text-sm text-slate-500">No category data available yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {categoryReport.map((cat, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm p-3 rounded-xl bg-slate-50"
                      >
                        <span className="font-bold text-slate-800">
                          {cat.jobCategory?.replace(/_/g, ' ')}
                        </span>
                        <span className="text-slate-600">
                          {cat.publishedJobs} jobs • {cat.totalApplications} apps
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: COMPANIES & RECRUITERS ==================== */}
        {activeTab === 'companies' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Hospitality Companies</h2>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                <option value="">All Verification Statuses</option>
                <option value="PENDING_VERIFICATION">PENDING VERIFICATION</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            {companies.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No companies match the selected filter.
              </p>
            ) : (
              companies.map((c) => {
                const isVerified = c.verificationStatus === 'VERIFIED';
                const isRejected = c.verificationStatus === 'REJECTED';
                const isPending = c.verificationStatus === 'PENDING_VERIFICATION';
                const isBusy = processingCompanyId === c.id;
                const empStats = getCompanyEmployeeStats(c.id);

                return (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-slate-900">{c.name}</h4>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isVerified
                              ? 'bg-emerald-100 text-emerald-700'
                              : isRejected
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {c.verificationStatus?.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            c.active
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {c.active ? 'Active' : 'Suspended'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {c.hospitalityType?.replace(/_/g, ' ')} • {c.city}, {c.state}
                        {empStats
                          ? ` • Recruiters: ${empStats.totalEmployersCount} (${empStats.activeEmployersCount} active) • Jobs: ${empStats.totalJobsPosted} • Hired: ${empStats.hiredEmployeesCount}`
                          : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openFullDetailModal('company', c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        <FiEye size={13} /> 360° Details
                      </button>

                      {isPending && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleVerifyCompany(c.id, 'VERIFIED')}
                            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleVerifyCompany(c.id, 'REJECTED')}
                            className="px-3.5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {isVerified && (
                        <>
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                            <FiCheckCircle size={14} /> Verified
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleVerifyCompany(c.id, 'REJECTED')}
                            className="px-3 py-2 border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 text-xs font-bold rounded-lg transition-colors"
                          >
                            Revoke
                          </button>
                        </>
                      )}

                      {isRejected && (
                        <>
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                            <FiXCircle size={14} /> Rejected
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleVerifyCompany(c.id, 'VERIFIED')}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
                          >
                            Re-Verify
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleCompanyActive(c)}
                        className="px-3 py-2 border border-slate-300 text-slate-700 hover:border-slate-900 disabled:opacity-50 text-xs font-semibold rounded-lg transition-colors"
                      >
                        {c.active ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ==================== TAB 3: EMPLOYERS OVERVIEW ==================== */}
        {activeTab === 'employers' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Employer-Wise Status &amp; Hiring Activity ({employersOverview.length})
            </h2>
            {employersOverview.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No employers registered yet.</p>
            ) : (
              employersOverview.map((emp) => (
                <div
                  key={emp.userId}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900">{emp.fullName}</h4>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                        {emp.designation || 'Recruiter'}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          emp.accountActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {emp.accountActive ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {emp.email} • Company: <strong>{emp.companyName || 'Unlinked'}</strong> (
                      {emp.companyVerificationStatus || 'N/A'})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Jobs Posted: {emp.totalJobsPosted} • Applicants: {emp.totalApplicantsReceived}{' '}
                      • Interviews: {emp.interviewScheduledCount} • Hired: {emp.hiredCount}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openFullDetailModal('employer', emp.userId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    <FiEye size={13} /> Inspect Employer 360°
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== TAB 4: JOBSEEKERS 360° ==================== */}
        {activeTab === 'jobseekers' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                Hospitality Jobseekers ({jobseekers.length})
              </h2>
              <input
                type="text"
                placeholder="Search candidate name, role, or city..."
                value={jobseekerSearch}
                onChange={(e) => setJobseekerSearch(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm w-full sm:w-72"
              />
            </div>

            {jobseekers.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No jobseekers found.</p>
            ) : (
              jobseekers.map((js) => (
                <div
                  key={js.userId}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="font-bold text-slate-900">
                      {js.fullName}{' '}
                      <span className="text-xs font-semibold text-orange-600">
                        — {js.primaryRoleTitle || 'Hospitality Candidate'}
                      </span>
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Category: {js.hospitalityCategory} • Exp: {js.totalExperienceYears ?? 0} yrs •
                      City: {js.currentCity || 'N/A'} • Availability: {js.availabilityStatus}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openFullDetailModal('jobseeker', js.userId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    <FiEye size={13} /> Inspect Jobseeker 360°
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== TAB 5: JOBS MODERATION ==================== */}
        {activeTab === 'jobs' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Platform Job Postings</h2>
            {jobs.map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-slate-900">{job.title}</h4>
                  <p className="text-xs text-slate-600">
                    {job.company?.name} • {job.city} • Status: <strong>{job.status}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFeaturedJob(job)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg border ${
                      job.featured
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {job.featured ? 'Featured ★' : 'Pin Featured'}
                  </button>

                  <select
                    value={job.status}
                    onChange={(e) => handleModerateJobStatus(job.id, e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="PAUSED">PAUSED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 6: USERS GOVERNANCE (Shows appliedRoles & linkedCompanyName) ==================== */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Platform Users</h2>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                <option value="">All Roles</option>
                <option value="JOBSEEKER">JOBSEEKER</option>
                <option value="EMPLOYER">EMPLOYER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            {users.map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900">
                    {u.fullName}{' '}
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                      {u.role}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600">
                    {u.email} • Verified: {u.emailVerified ? 'Yes' : 'No'} • Active:{' '}
                    <strong>{u.active ? 'Yes' : 'Suspended'}</strong>
                    {u.role === 'EMPLOYER' && u.linkedCompanyName
                      ? ` • Company: ${u.linkedCompanyName} (${u.totalJobsPostedCount ?? 0} jobs)`
                      : ''}
                    {u.role === 'JOBSEEKER'
                      ? ` • Applications: ${u.totalApplicationsCount ?? 0}`
                      : ''}
                  </p>
                  {u.appliedRoles?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {u.appliedRoles.map((ar) => (
                        <span
                          key={ar.applicationId}
                          className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700"
                        >
                          {ar.jobTitle} ({ar.status})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {u.role === 'JOBSEEKER' && (
                    <button
                      type="button"
                      onClick={() => openFullDetailModal('jobseeker', u.id)}
                      className="px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg"
                    >
                      Full Profile
                    </button>
                  )}
                  {u.role === 'EMPLOYER' && (
                    <button
                      type="button"
                      onClick={() => openFullDetailModal('employer', u.id)}
                      className="px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg"
                    >
                      Full Profile
                    </button>
                  )}
                  {u.role !== 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => handleToggleUserActive(u)}
                      className={`px-4 py-2 text-xs font-bold rounded-lg text-white ${
                        u.active
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      {u.active ? 'Suspend Account' : 'Activate Account'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 7: AUDIT & EMAIL LOGS ==================== */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Security Audit Trail ({auditLogs.length})
                </h3>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  <FiDownload /> Export CSV
                </button>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2"
                  >
                    <span>
                      <strong>[{log.moduleName}]</strong> {log.action} ({log.httpMethod}{' '}
                      {log.endpointPath}) — {log.actorEmail || 'Anonymous'}
                    </span>
                    <span
                      className={`font-bold ${
                        log.outcome === 'SUCCESS' ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {log.outcome} ({log.httpStatus})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <FiMail /> Gmail SMTP Delivery Logs ({emailLogs.length})
              </h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {emailLogs.map((mail) => (
                  <div
                    key={mail.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {mail.subject} ({mail.recipientEmail})
                      </p>
                      <p className="text-slate-500">
                        Category: {mail.category} • Status: <strong>{mail.status}</strong>
                      </p>
                    </div>
                    {mail.status === 'FAILED' && (
                      <button
                        type="button"
                        onClick={() => handleRetryEmail(mail.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white font-bold rounded-lg"
                      >
                        <FiRefreshCw /> Retry
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4">
                Admin Moderation Actions ({moderationLogs.length})
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {moderationLogs.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <strong>{m.actionType}</strong> on {m.targetType} — {m.reason || 'No note'}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================== 360-DEGREE DETAIL MODAL ==================== */}
      {detailModal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDetailModal({ open: false, type: '', loading: false, data: null })}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <h3 className="text-xl font-extrabold uppercase tracking-wide">
                360° {detailModal.type} Inspection
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDetailModal({ open: false, type: '', loading: false, data: null })
                }
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              {detailModal.loading || !detailModal.data ? (
                <p className="text-center py-8 text-slate-500 animate-pulse">
                  Loading 360° administrative record...
                </p>
              ) : detailModal.type === 'company' ? (
                <>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
                    <h4 className="text-lg font-extrabold text-slate-900">
                      {detailModal.data.company?.name}
                    </h4>
                    <p className="text-xs text-slate-600">
                      GST: {detailModal.data.company?.gstOrRegistrationNumber || 'N/A'} • FSSAI:{' '}
                      {detailModal.data.company?.fssaiLicenseNumber || 'N/A'} • City:{' '}
                      {detailModal.data.company?.city}
                    </p>
                    <p className="text-xs text-slate-500">
                      Owner: {detailModal.data.ownerAccount?.fullName} (
                      {detailModal.data.ownerAccount?.email})
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <h5 className="font-bold text-slate-900 mb-2">
                      Recruiters &amp; Staff (
                      {detailModal.data.employersOverview?.totalEmployersCount ?? 0})
                    </h5>
                    {(detailModal.data.employersOverview?.employers || []).map((m) => (
                      <div
                        key={m.userId}
                        className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex justify-between mb-1.5"
                      >
                        <span>
                          <strong>{m.fullName}</strong> ({m.designation}) — {m.email}
                        </span>
                        <span className="font-bold text-orange-600">
                          {m.accountActive ? 'Active' : 'Suspended'} • {m.jobsPostedCount} jobs
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <h5 className="font-bold text-slate-900 mb-2">
                      Posted Jobs ({detailModal.data.jobs?.length ?? 0})
                    </h5>
                    {(detailModal.data.jobs || []).map((j) => (
                      <div
                        key={j.id}
                        className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex justify-between mb-1.5"
                      >
                        <span>
                          <strong>{j.title}</strong> ({j.city}) — Posted by {j.postedByName}
                        </span>
                        <span className="font-bold">
                          {j.status} • {j.applicationsCount} apps
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : detailModal.type === 'employer' ? (
                <>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
                    <h4 className="text-lg font-extrabold text-slate-900">
                      {detailModal.data.account?.fullName}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {detailModal.data.account?.email} • Designation:{' '}
                      {detailModal.data.employerProfile?.designation || 'N/A'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Primary Company: {detailModal.data.primaryCompany?.name || 'None'} • Total
                      Jobs: {detailModal.data.postedJobs?.length ?? 0} • Total Applicants:{' '}
                      {detailModal.data.hiringFunnel?.totalApplications ?? 0}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
                    <h4 className="text-lg font-extrabold text-slate-900">
                      {detailModal.data.account?.fullName}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {detailModal.data.account?.email} • Role:{' '}
                      {detailModal.data.careerProfile?.primaryRoleTitle || 'N/A'} • Exp:{' '}
                      {detailModal.data.careerProfile?.totalExperienceYears ?? 0} yrs
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <h5 className="font-bold text-slate-900 mb-2">
                      S3 Documents ({detailModal.data.documents?.length ?? 0})
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {(detailModal.data.documents || []).map((doc) => (
                        <a
                          key={doc.id}
                          href={doc.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 text-xs font-bold"
                        >
                          <FiFileText /> {doc.title || doc.originalFileName}
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <h5 className="font-bold text-slate-900 mb-2">
                      Applications ({detailModal.data.applications?.length ?? 0}) &amp; Interviews (
                      {detailModal.data.interviews?.length ?? 0})
                    </h5>
                    {(detailModal.data.applications || []).map((app) => (
                      <div
                        key={app.id}
                        className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex justify-between mb-1.5"
                      >
                        <span>
                          <strong>{app.jobTitle}</strong> at {app.companyName}
                        </span>
                        <span className="font-bold text-orange-600">{app.status}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;