import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { jobSeekers as staticJobSeekers } from "../data/jobSeekers";
import { useAuth } from "../context/AuthContext";
import { jobseekerApi } from "../api/jobseekerApi";
import { documentsApi } from "../api/documentsApi";
import { openAuthModal } from "../config";
import { extractApiError } from "../utils/errorHandler";

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.2 },
  },
};

const HOSPITALITY_CATEGORIES = [
  "CULINARY",
  "BAKERY_PASTRY",
  "FOOD_AND_BEVERAGE",
  "BAR_AND_BEVERAGE",
  "FRONT_OFFICE",
  "HOUSEKEEPING",
  "HOTEL_MANAGEMENT",
  "CATERING",
  "OTHER",
];

const AVAILABILITY_STATUSES = [
  "IMMEDIATE",
  "WITHIN_15_DAYS",
  "WITHIN_30_DAYS",
  "WITHIN_60_DAYS",
  "NOT_AVAILABLE",
];

const EMPLOYMENT_STATUSES = [
  "FRESHER",
  "ACTIVELY_LOOKING",
  "EMPLOYED_OPEN_TO_OFFERS",
  "NOT_LOOKING",
];

const JobSeekersPage = () => {
  const { user, isAuthenticated, isJobseeker, isEmployer, isAdmin } = useAuth();
  const canSearchDatabase = isEmployer || isAdmin;

  // Employer/Public Directory Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [visiblePhones, setVisiblePhones] = useState({});

  // Live Employer Candidate Search State
  const [dbCandidates, setDbCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  // Jobseeker Self-Service Dashboard State
  const [jsTab, setJsTab] = useState("profile");
  const [banner, setBanner] = useState({ type: "", text: "" });
  const [profileForm, setProfileForm] = useState({
    primaryRoleTitle: "",
    hospitalityCategory: "CULINARY",
    cuisineSpecialtiesInput: "",
    totalExperienceYears: 1,
    currentCity: "Hyderabad",
    preferredLocationsInput: "Hyderabad, Bengaluru",
    currentSalaryMonthly: "",
    expectedSalaryMonthly: "",
    currency: "INR",
    availabilityStatus: "IMMEDIATE",
    employmentStatus: "ACTIVELY_LOOKING",
    willingToRelocate: true,
    openToWork: true,
    summary: "",
  });
  const [myResumes, setMyResumes] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [myInterviews, setMyInterviews] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);

  const togglePhoneVisibility = (id) => {
    setVisiblePhones((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Load Employer/Admin live candidate search from GET /api/v1/jobseekers/search
  const fetchDbCandidates = useCallback(async () => {
    if (!canSearchDatabase) return;
    setLoadingCandidates(true);
    try {
      const expBounds =
        experienceFilter === "Less than 1 year"
          ? { minExperience: 0, maxExperience: 1 }
          : experienceFilter === "1–2 years"
            ? { minExperience: 1, maxExperience: 2 }
            : experienceFilter === "2–5 years"
              ? { minExperience: 2, maxExperience: 5 }
              : experienceFilter === "5+ years"
                ? { minExperience: 5 }
                : {};

      const availabilityStatus =
        statusFilter === "Looking for Job" ? "IMMEDIATE" : undefined;

      const pageData = await jobseekerApi.searchCandidates({
        keyword: searchTerm.trim() || undefined,
        ...expBounds,
        availabilityStatus,
        page: 0,
        size: 20,
      });

      const mapped = (pageData?.content || []).map((c) => ({
        id: c.userId,
        name: c.fullName,
        photo: c.profilePhotoUrl || "",
        jobTitle: c.primaryRoleTitle || "Hospitality Professional",
        workingStatus:
          c.availabilityStatus === "IMMEDIATE" ? "Looking for Job" : "Currently Working",
        experience: `${c.totalExperienceYears ?? 0} Years`,
        expectedSalary: c.expectedSalaryMonthly
          ? `₹${Number(c.expectedSalaryMonthly).toLocaleString("en-IN")} / Mo`
          : "Negotiable",
        location: c.currentCity || "India",
        phone: "Protected",
        email: "",
        experienceDetails:
          c.cuisineSpecialties?.length > 0
            ? `Cuisines: ${c.cuisineSpecialties.join(", ")}${
                c.topSkills?.length ? ` • Skills: ${c.topSkills.join(", ")}` : ""
              }`
            : `Category: ${c.hospitalityCategory || "Hospitality"} • Availability: ${c.availabilityStatus}`,
        hasDbResume: true,
      }));

      setDbCandidates(mapped);
    } catch {
      setDbCandidates([]);
    } finally {
      setLoadingCandidates(false);
    }
  }, [canSearchDatabase, searchTerm, experienceFilter, statusFilter]);

  useEffect(() => {
    if (canSearchDatabase) {
      fetchDbCandidates();
    }
  }, [canSearchDatabase, fetchDbCandidates]);

  // Load Jobseeker own profile, S3 resumes, applications & interviews
  const loadJobseekerWorkspace = useCallback(async () => {
    if (!isJobseeker) return;
    try {
      const [profRes, docsRes, appsRes, ivRes] = await Promise.allSettled([
        jobseekerApi.getMyProfile(),
        documentsApi.getMyDocuments({ documentType: "RESUME", page: 0, size: 10 }),
        jobseekerApi.getMyApplications({ page: 0, size: 20 }),
        jobseekerApi.getMyInterviews({ page: 0, size: 20 }),
      ]);

      if (profRes.status === "fulfilled" && profRes.value) {
        const p = profRes.value;
        setProfileForm({
          primaryRoleTitle: p.primaryRoleTitle || "",
          hospitalityCategory: p.hospitalityCategory || "CULINARY",
          cuisineSpecialtiesInput: (p.cuisineSpecialties || []).join(", "),
          totalExperienceYears: p.totalExperienceYears ?? 1,
          currentCity: p.currentCity || "",
          preferredLocationsInput: (p.preferredLocations || []).join(", "),
          currentSalaryMonthly: p.currentSalaryMonthly ?? "",
          expectedSalaryMonthly: p.expectedSalaryMonthly ?? "",
          currency: p.currency || "INR",
          availabilityStatus: p.availabilityStatus || "IMMEDIATE",
          employmentStatus: p.employmentStatus || "ACTIVELY_LOOKING",
          willingToRelocate: p.willingToRelocate ?? true,
          openToWork: p.openToWork ?? true,
          summary: p.summary || "",
        });
      }

      if (docsRes.status === "fulfilled") {
        setMyResumes(
          (docsRes.value?.content || []).filter((d) => d.uploadStatus === "UPLOADED")
        );
      }

      if (appsRes.status === "fulfilled") {
        setMyApplications(appsRes.value?.content || []);
      }

      if (ivRes.status === "fulfilled") {
        setMyInterviews(ivRes.value?.content || []);
      }
    } catch (err) {
      setBanner({
        type: "error",
        text: extractApiError(err, "Unable to load your candidate workspace."),
      });
    }
  }, [isJobseeker]);

  useEffect(() => {
    if (isJobseeker) {
      loadJobseekerWorkspace();
    }
  }, [isJobseeker, loadJobseekerWorkspace]);

  const handleOpenCandidateResume = async (candidate) => {
    if (candidate.resume) {
      window.open(candidate.resume, "_blank", "noopener,noreferrer");
      return;
    }
    try {
      const docsPage = await documentsApi.getCandidateDocuments(candidate.id, {
        page: 0,
        size: 5,
      });
      const resumeDoc =
        (docsPage?.content || []).find((d) => d.documentType === "RESUME") ||
        docsPage?.content?.[0];
      if (!resumeDoc) {
        alert("This candidate has not uploaded a resume yet.");
        return;
      }
      const urlData = await documentsApi.getDownloadUrl(resumeDoc.id);
      if (urlData?.downloadUrl) {
        window.open(urlData.downloadUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      alert(extractApiError(err, "Could not fetch candidate resume URL."));
    }
  };

  const handleSaveJobseekerProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setBanner({ type: "", text: "" });
    try {
      await jobseekerApi.upsertMyProfile({
        primaryRoleTitle: profileForm.primaryRoleTitle.trim(),
        hospitalityCategory: profileForm.hospitalityCategory,
        cuisineSpecialties: profileForm.cuisineSpecialtiesInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        totalExperienceYears: Number(profileForm.totalExperienceYears),
        currentCity: profileForm.currentCity.trim() || undefined,
        preferredLocations: profileForm.preferredLocationsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        ...(profileForm.currentSalaryMonthly !== ""
          ? { currentSalaryMonthly: Number(profileForm.currentSalaryMonthly) }
          : {}),
        ...(profileForm.expectedSalaryMonthly !== ""
          ? { expectedSalaryMonthly: Number(profileForm.expectedSalaryMonthly) }
          : {}),
        currency: profileForm.currency || "INR",
        availabilityStatus: profileForm.availabilityStatus,
        employmentStatus: profileForm.employmentStatus,
        willingToRelocate: Boolean(profileForm.willingToRelocate),
        openToWork: Boolean(profileForm.openToWork),
        summary: profileForm.summary.trim() || undefined,
      });
      setBanner({ type: "success", text: "Your hospitality profile has been saved!" });
      loadJobseekerWorkspace();
    } catch (err) {
      setBanner({
        type: "error",
        text: extractApiError(err, "Failed to update profile."),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadResume = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await documentsApi.uploadDocument({
        file,
        documentType: "RESUME",
        title: file.name,
        setAsPrimary: true,
      });
      setBanner({ type: "success", text: "Resume uploaded to AWS S3!" });
      loadJobseekerWorkspace();
    } catch (err) {
      setBanner({ type: "error", text: extractApiError(err, "Resume upload failed.") });
    }
  };

  const handleWithdrawApplication = async (applicationId) => {
    if (!window.confirm("Withdraw this job application?")) return;
    try {
      await jobseekerApi.withdrawApplication(applicationId, "Withdrawn by candidate");
      setBanner({ type: "success", text: "Application withdrawn." });
      loadJobseekerWorkspace();
    } catch (err) {
      setBanner({ type: "error", text: extractApiError(err, "Could not withdraw application.") });
    }
  };

  const handleRespondInterview = async (interviewId, confirmed) => {
    try {
      await jobseekerApi.respondToInterview(interviewId, {
        confirmed,
        note: confirmed ? "Confirmed attendance." : "Requesting reschedule.",
      });
      setBanner({
        type: "success",
        text: confirmed ? "Interview confirmed!" : "Reschedule request sent to employer.",
      });
      loadJobseekerWorkspace();
    } catch (err) {
      setBanner({ type: "error", text: extractApiError(err, "Failed to respond to interview.") });
    }
  };

  const filteredPublicCandidates = useMemo(() => {
    if (canSearchDatabase) return dbCandidates;
    return staticJobSeekers.filter((candidate) => {
      const matchesSearch =
        candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.experienceDetails.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesExp =
        experienceFilter === "All" || candidate.experience === experienceFilter;

      const matchesStatus =
        statusFilter === "All" || candidate.workingStatus === statusFilter;

      return matchesSearch && matchesExp && matchesStatus;
    });
  }, [canSearchDatabase, dbCandidates, searchTerm, experienceFilter, statusFilter]);

  // ==================== JOBSEEKER SELF-SERVICE VIEW ====================
  if (isJobseeker) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-gray-50 to-white pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-3 text-xs font-bold tracking-widest text-orange-700 uppercase bg-orange-100/80 border border-orange-200 rounded-full">
              Candidate Workspace
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              Welcome, {user?.fullName}
            </h1>
            <p className="mt-2 text-gray-600 text-sm">
              Manage your culinary profile, S3 resume, job applications, and interview trials.
            </p>
          </div>

          {banner.text && (
            <div
              className={`mb-6 p-4 rounded-xl border text-sm font-medium ${
                banner.type === "error"
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700"
              }`}
            >
              {banner.text}
            </div>
          )}

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200 pb-3">
            {[
              { id: "profile", label: "My Career Profile & Resume" },
              { id: "applications", label: `My Applications (${myApplications.length})` },
              { id: "interviews", label: `My Interviews (${myInterviews.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setJsTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  jsTab === t.id
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-orange-500"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {jsTab === "profile" && (
            <div className="space-y-6">
              {/* S3 Resume Upload Box */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-gray-900">
                    Uploaded Resumes ({myResumes.length})
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {myResumes[0]
                      ? `Primary: ${myResumes[0].originalFileName}`
                      : "Upload a PDF/DOCX resume for 1-click job applications"}
                  </p>
                </div>
                <label className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl cursor-pointer text-center">
                  Upload Resume (AWS S3)
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleUploadResume}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Profile Form */}
              <form
                onSubmit={handleSaveJobseekerProfile}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4"
              >
                <h2 className="text-lg font-extrabold text-gray-900">
                  Hospitality Career Profile
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Primary Role Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Executive Sous Chef / Barista"
                      value={profileForm.primaryRoleTitle}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, primaryRoleTitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Hospitality Category *
                    </label>
                    <select
                      value={profileForm.hospitalityCategory}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, hospitalityCategory: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      {HOSPITALITY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Total Experience (Years) *
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={60}
                      required
                      value={profileForm.totalExperienceYears}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, totalExperienceYears: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Current City
                    </label>
                    <input
                      type="text"
                      value={profileForm.currentCity}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, currentCity: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Availability Status *
                    </label>
                    <select
                      value={profileForm.availabilityStatus}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, availabilityStatus: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      {AVAILABILITY_STATUSES.map((a) => (
                        <option key={a} value={a}>
                          {a.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Employment Status *
                    </label>
                    <select
                      value={profileForm.employmentStatus}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, employmentStatus: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      {EMPLOYMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Expected Monthly Salary (INR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={profileForm.expectedSalaryMonthly}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          expectedSalaryMonthly: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Cuisine Specialties (comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="North Indian, Tandoor, Continental"
                      value={profileForm.cuisineSpecialtiesInput}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          cuisineSpecialtiesInput: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Professional Summary
                  </label>
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={profileForm.summary}
                    onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-7 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>
          )}

          {jsTab === "applications" && (
            <div className="space-y-4">
              {myApplications.length === 0 ? (
                <div className="bg-white p-10 rounded-2xl text-center border border-gray-100">
                  <p className="text-gray-600 font-medium">
                    You haven&apos;t applied to any jobs yet.
                  </p>
                </div>
              ) : (
                myApplications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-bold text-gray-900">{app.jobTitle}</h3>
                      <p className="text-sm text-orange-600 font-semibold">{app.companyName}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Applied on {new Date(app.appliedAt).toLocaleDateString()} • Status:{" "}
                        <span className="font-bold text-slate-900">{app.status}</span>
                      </p>
                    </div>
                    {app.status !== "WITHDRAWN" && app.status !== "HIRED" && (
                      <button
                        type="button"
                        onClick={() => handleWithdrawApplication(app.id)}
                        className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {jsTab === "interviews" && (
            <div className="space-y-4">
              {myInterviews.length === 0 ? (
                <div className="bg-white p-10 rounded-2xl text-center border border-gray-100">
                  <p className="text-gray-600 font-medium">
                    No interviews scheduled yet.
                  </p>
                </div>
              ) : (
                myInterviews.map((iv) => (
                  <div
                    key={iv.id}
                    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h3 className="font-bold text-gray-900">
                        {iv.roundTitle} — {iv.jobTitle}
                      </h3>

                      <p className="text-sm text-orange-600 font-semibold">
                        {iv.companyName}
                      </p>

                      <p className="text-xs text-gray-600">
                        Mode: {iv.interviewMode} •{" "}
                        {new Date(iv.scheduledStartAt).toLocaleString()} • Status:{" "}
                        <strong>{iv.status}</strong>
                      </p>

                      {iv.meetingLink && (
                        <p className="text-xs text-blue-600">
                          Meeting Link:{" "}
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
                        <p className="text-xs text-gray-600">
                          On-Site Venue: {iv.venueAddress}
                        </p>
                      )}

                      {iv.interviewerName && (
                        <p className="text-xs text-gray-500">
                          Interviewer: {iv.interviewerName}
                          {iv.interviewerDesignation
                            ? ` (${iv.interviewerDesignation})`
                            : ""}
                        </p>
                      )}

                      {iv.candidateInstructions && (
                        <p className="text-xs text-gray-600 bg-orange-50/60 p-2 rounded-lg">
                          Instructions: {iv.candidateInstructions}
                        </p>
                      )}

                      {iv.feedbackNotes && (
                        <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg">
                          Result Notes: {iv.feedbackNotes}
                        </p>
                      )}
                    </div>

                    {iv.status === "SCHEDULED" && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleRespondInterview(iv.id, true)}
                          className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                        >
                          Confirm Attendance
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRespondInterview(iv.id, false)}
                          className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl"
                        >
                          Request Reschedule
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== EMPLOYER / ADMIN / PUBLIC CANDIDATE DIRECTORY ====================
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-gray-50 to-white pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 text-xs font-bold tracking-widest text-orange-700 uppercase bg-orange-100/80 border border-orange-200 rounded-full shadow-xs">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            Hire Hospitality Talent
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
            Verified Job Seekers
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Discover experienced chefs and hospitality professionals. View their
            resumes and contact them directly via Call or Email—no middlemen.
          </p>
          {!isAuthenticated && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => openAuthModal({ mode: "login" })}
                className="text-sm font-bold text-orange-600 hover:text-orange-700 underline"
              >
                Sign in as an Employer to search live candidate profiles →
              </button>
            </div>
          )}
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-md shadow-gray-200/50 border border-gray-100 mb-10 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="relative">
            <svg
              className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search name, role, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-orange-500 transition-all"
            />
          </div>

          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-orange-500 transition-all cursor-pointer"
          >
            <option value="All">All Experience Levels</option>
            <option value="Less than 1 year">Less than 1 year / Fresher</option>
            <option value="1–2 years">1–2 years</option>
            <option value="2–5 years">2–5 years</option>
            <option value="5+ years">5+ years</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/80 focus:border-orange-500 transition-all cursor-pointer"
          >
            <option value="All">All Availability</option>
            <option value="Looking for Job">Looking for Job (Immediate)</option>
            <option value="Currently Working">Currently Working</option>
          </select>
        </motion.div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6 px-1">
          <p className="text-sm font-medium text-gray-500">
            Showing{" "}
            <span className="font-bold text-gray-900">
              {filteredPublicCandidates.length}
            </span>{" "}
            verified candidate{filteredPublicCandidates.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Candidate Cards Grid */}
        {loadingCandidates ? (
          <div className="text-center py-12 text-gray-500 font-medium">
            Loading verified candidates...
          </div>
        ) : filteredPublicCandidates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm"
          >
            <p className="text-gray-500 text-lg font-medium">
              No candidates match your current filters.
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setExperienceFilter("All");
                setStatusFilter("All");
              }}
              className="mt-4 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredPublicCandidates.map((candidate) => {
                const isLooking = candidate.workingStatus === "Looking for Job";
                const isPhoneVisible = !!visiblePhones[candidate.id];

                const mailtoUrl = candidate.email
                  ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                      candidate.email
                    )}&su=${encodeURIComponent(
                      `Job Opportunity for ${candidate.jobTitle}`
                    )}`
                  : "#/jobs";

                return (
                  <motion.div
                    layout
                    key={candidate.id}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    whileHover={{ y: -6 }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    className="group bg-white rounded-3xl shadow-sm hover:shadow-xl hover:shadow-orange-100/60 transition-shadow duration-300 border border-gray-100 hover:border-orange-200 p-7 sm:p-8 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-5 mb-6">
                        <div className="relative shrink-0">
                          <div className="p-[3px] rounded-full bg-gradient-to-tr from-orange-500 via-amber-400 to-orange-600 shadow-md">
                            {candidate.photo ? (
                              <img
                                src={candidate.photo}
                                alt={candidate.name}
                                className="w-20 h-20 rounded-full object-cover bg-white border-2 border-white group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-50 to-amber-100 text-orange-700 font-extrabold text-2xl flex items-center justify-center border-2 border-white group-hover:scale-105 transition-transform duration-300">
                                {getInitials(candidate.name)}
                              </div>
                            )}
                          </div>
                          <span
                            title={candidate.workingStatus}
                            className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                              isLooking ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h2 className="text-xl font-bold text-gray-900 truncate">
                            {candidate.name}
                          </h2>
                          <p className="text-base font-semibold text-orange-600 mt-0.5">
                            {candidate.jobTitle}
                          </p>
                          <span
                            className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 text-xs font-semibold rounded-full ${
                              isLooking
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isLooking ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            {candidate.workingStatus}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5 border-t border-gray-100 pt-5 text-sm">
                        <div className="bg-gray-50/80 rounded-2xl p-3.5">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
                            Experience
                          </span>
                          <span className="font-bold text-gray-800 mt-0.5 block">
                            {candidate.experience}
                          </span>
                        </div>

                        <div className="bg-gray-50/80 rounded-2xl p-3.5">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
                            Expected Salary
                          </span>
                          <span className="font-bold text-gray-900 mt-0.5 block">
                            {candidate.expectedSalary}
                          </span>
                        </div>

                        <div className="bg-gray-50/80 rounded-2xl p-3.5">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
                            Location
                          </span>
                          <span className="font-semibold text-gray-800 mt-0.5 block truncate">
                            {candidate.location}
                          </span>
                        </div>

                        <div className="bg-gray-50/80 rounded-2xl p-3.5">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider block">
                            Mobile
                          </span>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <span className="font-semibold text-gray-800 tracking-wide truncate">
                              {isPhoneVisible
                                ? `+91 ${candidate.phone}`
                                : "+91 ••••••••••"}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePhoneVisibility(candidate.id)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-orange-600 hover:bg-orange-100/70 transition-colors cursor-pointer shrink-0"
                            >
                              {isPhoneVisible ? "Hide" : "Show"}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 text-sm text-gray-600 bg-orange-50/40 border border-orange-100/70 p-4 rounded-2xl leading-relaxed">
                        <span className="font-semibold text-gray-800 block mb-1 text-xs uppercase tracking-wider">
                          Experience Details
                        </span>
                        {candidate.experienceDetails}
                      </div>
                    </div>

                    <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-3 gap-3">
                      <a
                        href={`tel:+91${candidate.phone}`}
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        Call
                      </a>

                      <a
                        href={mailtoUrl}
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        Email
                      </a>

                      {candidate.resume || candidate.hasDbResume ? (
                        <button
                          type="button"
                          onClick={() => handleOpenCandidateResume(candidate)}
                          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-colors"
                        >
                          Resume
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-gray-100 text-gray-400 text-xs font-semibold cursor-not-allowed border border-gray-200"
                        >
                          No Resume
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default JobSeekersPage;