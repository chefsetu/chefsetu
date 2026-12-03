import { useCallback, useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { jobseekerApi } from '../api/jobseekerApi';
import { userProfileApi } from '../api/userProfileApi';
import { sharedExtrasApi } from '../api/sharedExtrasApi';
import { extractApiError } from '../utils/errorHandler';

const PROFICIENCY_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];
const GENDERS = ['MALE', 'FEMALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY'];

const CandidateDetailsBuilder = ({ initialProfile = null, onUpdated }) => {
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [skills, setSkills] = useState(initialProfile?.skills || []);
  const [experiences, setExperiences] = useState(initialProfile?.experiences || []);
  const [educations, setEducations] = useState(initialProfile?.educations || []);
  const [myLogs, setMyLogs] = useState([]);

  // General User Profile (/api/v1/users/me)
  const [userForm, setUserForm] = useState({
    displayName: '',
    headline: '',
    bio: '',
    gender: 'PREFER_NOT_TO_SAY',
    dateOfBirth: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    preferredLanguage: 'English, Hindi',
    linkedinUrl: '',
    portfolioUrl: '',
  });

  // Add Skill Form
  const [skillForm, setSkillForm] = useState({
    skillName: '',
    proficiencyLevel: 'ADVANCED',
    yearsOfExperience: 2,
  });

  // Add Experience Form
  const [expForm, setExpForm] = useState({
    jobTitle: '',
    organizationName: '',
    propertyType: '5-Star Hotel',
    location: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    responsibilities: '',
  });

  // Add Education Form
  const [eduForm, setEduForm] = useState({
    institutionName: '',
    degreeOrDiploma: '',
    fieldOfStudy: 'Culinary Arts & Hospitality',
    startYear: 2018,
    endYear: 2021,
    gradeOrPercentage: '',
    currentlyStudying: false,
  });

  const refreshAll = useCallback(async () => {
    try {
      const [jsRes, userRes, logsRes] = await Promise.allSettled([
        jobseekerApi.getMyProfile(),
        userProfileApi.getMyProfile(),
        sharedExtrasApi.getMyAuditLogs({ page: 0, size: 10 }),
      ]);

      if (jsRes.status === 'fulfilled' && jsRes.value) {
        setSkills(jsRes.value.skills || []);
        setExperiences(jsRes.value.experiences || []);
        setEducations(jsRes.value.educations || []);
      }

      if (userRes.status === 'fulfilled' && userRes.value) {
        const u = userRes.value;
        setUserForm({
          displayName: u.displayName || u.fullName || '',
          headline: u.headline || '',
          bio: u.bio || '',
          gender: u.gender || 'PREFER_NOT_TO_SAY',
          dateOfBirth: u.dateOfBirth || '',
          city: u.city || '',
          state: u.state || '',
          country: u.country || 'India',
          postalCode: u.postalCode || '',
          preferredLanguage: u.preferredLanguage || '',
          linkedinUrl: u.linkedinUrl || '',
          portfolioUrl: u.portfolioUrl || '',
        });
      }

      if (logsRes.status === 'fulfilled') {
        setMyLogs(logsRes.value?.content || []);
      }
    } catch {
      // Ignore initial load errors
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const notify = (type, text) => setBanner({ type, text });

  const handleSaveUserAccount = async (e) => {
    e.preventDefault();
    try {
      await userProfileApi.upsertMyProfile({
        displayName: userForm.displayName.trim() || undefined,
        headline: userForm.headline.trim() || undefined,
        bio: userForm.bio.trim() || undefined,
        gender: userForm.gender || undefined,
        dateOfBirth: userForm.dateOfBirth || undefined,
        city: userForm.city.trim() || undefined,
        state: userForm.state.trim() || undefined,
        country: userForm.country.trim() || undefined,
        postalCode: userForm.postalCode.trim() || undefined,
        preferredLanguage: userForm.preferredLanguage.trim() || undefined,
        linkedinUrl: userForm.linkedinUrl.trim() || undefined,
        portfolioUrl: userForm.portfolioUrl.trim() || undefined,
      });
      notify('success', 'Personal account profile updated.');
      if (onUpdated) onUpdated();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to save personal profile.'));
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await jobseekerApi.addSkill({
        skillName: skillForm.skillName.trim(),
        proficiencyLevel: skillForm.proficiencyLevel,
        yearsOfExperience: Number(skillForm.yearsOfExperience),
      });
      setSkillForm({ skillName: '', proficiencyLevel: 'ADVANCED', yearsOfExperience: 2 });
      notify('success', 'Skill added.');
      refreshAll();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to add skill.'));
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await jobseekerApi.deleteSkill(id);
      refreshAll();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to remove skill.'));
    }
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    try {
      await jobseekerApi.addExperience({
        jobTitle: expForm.jobTitle.trim(),
        organizationName: expForm.organizationName.trim(),
        propertyType: expForm.propertyType.trim() || undefined,
        location: expForm.location.trim() || undefined,
        startDate: expForm.startDate,
        endDate: expForm.currentlyWorking ? undefined : expForm.endDate || undefined,
        currentlyWorking: Boolean(expForm.currentlyWorking),
        responsibilities: expForm.responsibilities.trim() || undefined,
      });
      setExpForm({
        jobTitle: '',
        organizationName: '',
        propertyType: '5-Star Hotel',
        location: '',
        startDate: '',
        endDate: '',
        currentlyWorking: false,
        responsibilities: '',
      });
      notify('success', 'Work experience added.');
      refreshAll();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to add work experience.'));
    }
  };

  const handleDeleteExperience = async (id) => {
    try {
      await jobseekerApi.deleteExperience(id);
      refreshAll();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to remove experience.'));
    }
  };

  const handleAddEducation = async (e) => {
    e.preventDefault();
    try {
      await jobseekerApi.addEducation({
        institutionName: eduForm.institutionName.trim(),
        degreeOrDiploma: eduForm.degreeOrDiploma.trim(),
        fieldOfStudy: eduForm.fieldOfStudy.trim() || undefined,
        startYear: Number(eduForm.startYear),
        endYear: eduForm.currentlyStudying ? undefined : Number(eduForm.endYear),
        gradeOrPercentage: eduForm.gradeOrPercentage.trim() || undefined,
        currentlyStudying: Boolean(eduForm.currentlyStudying),
      });
      setEduForm({
        institutionName: '',
        degreeOrDiploma: '',
        fieldOfStudy: 'Culinary Arts & Hospitality',
        startYear: 2018,
        endYear: 2021,
        gradeOrPercentage: '',
        currentlyStudying: false,
      });
      notify('success', 'Education entry added.');
      refreshAll();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to add education.'));
    }
  };

  const handleDeleteEducation = async (id) => {
    try {
      await jobseekerApi.deleteEducation(id);
      refreshAll();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to remove education.'));
    }
  };

  return (
    <div className="space-y-6 mt-6">
      {banner.text && (
        <div
          className={`p-3.5 rounded-xl border text-sm flex items-center gap-2 ${
            banner.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {banner.type === 'error' ? <FiAlertCircle /> : <FiCheckCircle />}
          <span>{banner.text}</span>
        </div>
      )}

      {/* 1. SKILLS BUILDER */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-gray-900">Culinary &amp; Hospitality Skills</h3>

        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <span
              key={s.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold"
            >
              {s.skillName} ({s.proficiencyLevel} • {s.yearsOfExperience ?? 0}y)
              <button
                type="button"
                onClick={() => handleDeleteSkill(s.id)}
                className="text-red-500 hover:text-red-700"
              >
                <FiTrash2 size={12} />
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input
            type="text"
            required
            placeholder="Skill (e.g. HACCP, Tandoor)"
            value={skillForm.skillName}
            onChange={(e) => setSkillForm({ ...skillForm, skillName: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <select
            value={skillForm.proficiencyLevel}
            onChange={(e) => setSkillForm({ ...skillForm, proficiencyLevel: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm bg-white"
          >
            {PROFICIENCY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={60}
            placeholder="Years"
            value={skillForm.yearsOfExperience}
            onChange={(e) => setSkillForm({ ...skillForm, yearsOfExperience: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-sm font-bold rounded-xl transition-colors"
          >
            <FiPlus /> Add Skill
          </button>
        </form>
      </div>

      {/* 2. WORK EXPERIENCE BUILDER */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-gray-900">Hotel &amp; Kitchen Experience</h3>

        <div className="space-y-2.5">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm text-slate-900">
                  {exp.jobTitle} — {exp.organizationName}
                </p>
                <p className="text-xs text-slate-600">
                  {exp.propertyType} • {exp.location} • {exp.startDate} to{' '}
                  {exp.currentlyWorking ? 'Present' : exp.endDate || 'N/A'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteExperience(exp.id)}
                className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddExperience} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <input
            type="text"
            required
            placeholder="Role (e.g. Sous Chef)"
            value={expForm.jobTitle}
            onChange={(e) => setExpForm({ ...expForm, jobTitle: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            placeholder="Hotel / Restaurant Name"
            value={expForm.organizationName}
            onChange={(e) => setExpForm({ ...expForm, organizationName: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="City (e.g. Hyderabad)"
            value={expForm.location}
            onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <div>
            <label className="block text-[11px] text-gray-500 mb-0.5">Start Date *</label>
            <input
              type="date"
              required
              value={expForm.startDate}
              onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-0.5">End Date</label>
            <input
              type="date"
              disabled={expForm.currentlyWorking}
              value={expForm.endDate}
              onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm disabled:bg-gray-100"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-sm font-bold rounded-xl transition-colors"
            >
              <FiPlus /> Add Experience
            </button>
          </div>
        </form>
      </div>

      {/* 3. EDUCATION & CULINARY DIPLOMA BUILDER */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-gray-900">
          Hospitality Education &amp; Certifications
        </h3>

        <div className="space-y-2.5">
          {educations.map((edu) => (
            <div
              key={edu.id}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm text-slate-900">
                  {edu.degreeOrDiploma} — {edu.institutionName}
                </p>
                <p className="text-xs text-slate-600">
                  {edu.fieldOfStudy} • {edu.startYear} –{' '}
                  {edu.currentlyStudying ? 'Present' : edu.endYear}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteEducation(edu.id)}
                className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddEducation} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input
            type="text"
            required
            placeholder="Institute (e.g. IHM Hyderabad)"
            value={eduForm.institutionName}
            onChange={(e) => setEduForm({ ...eduForm, institutionName: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            placeholder="Degree / Culinary Diploma"
            value={eduForm.degreeOrDiploma}
            onChange={(e) => setEduForm({ ...eduForm, degreeOrDiploma: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="number"
            required
            min={1960}
            max={2100}
            placeholder="Start Year"
            value={eduForm.startYear}
            onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
            className="px-3.5 py-2 border border-gray-200 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-sm font-bold rounded-xl transition-colors"
          >
            <FiPlus /> Add Education
          </button>
        </form>
      </div>

      {/* 4. GENERAL ACCOUNT & SOCIAL LINKS (/api/v1/users/me) */}
      <form
        onSubmit={handleSaveUserAccount}
        className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4"
      >
        <h3 className="text-lg font-extrabold text-gray-900">Personal Identity &amp; Portfolio Links</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Display Name (e.g. Chef Arjun Nair)"
            value={userForm.displayName}
            onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="Headline (e.g. Executive Sous Chef | Tandoor)"
            value={userForm.headline}
            onChange={(e) => setUserForm({ ...userForm, headline: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
          />
          <select
            value={userForm.gender}
            onChange={(e) => setUserForm({ ...userForm, gender: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"
          >
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Languages (e.g. English, Hindi, Telugu)"
            value={userForm.preferredLanguage}
            onChange={(e) => setUserForm({ ...userForm, preferredLanguage: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="url"
            placeholder="LinkedIn URL"
            value={userForm.linkedinUrl}
            onChange={(e) => setUserForm({ ...userForm, linkedinUrl: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="url"
            placeholder="Culinary Portfolio URL"
            value={userForm.portfolioUrl}
            onChange={(e) => setUserForm({ ...userForm, portfolioUrl: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm"
        >
          Save Account Details
        </button>
      </form>

      {/* 5. MY SECURITY ACTIVITY TRAIL (/api/v1/audit/logs/my) */}
      {myLogs.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 mb-3">
            Recent Account Activity
          </h3>
          <div className="space-y-1.5 text-xs text-gray-600">
            {myLogs.map((log) => (
              <div key={log.id} className="flex justify-between py-1.5 border-b border-gray-100">
                <span>
                  <strong>{log.action}</strong> ({log.moduleName})
                </span>
                <span>{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateDetailsBuilder;