import { useEffect } from 'react';
import {
  FiX,
  FiMapPin,
  FiBriefcase,
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiAward,
} from 'react-icons/fi';
import { openApplyModal } from '../config';

const JobDetailsModal = ({ job, loading = false, onClose, onApply }) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!job) return null;

  const handleApplyClick = () => {
    if (onApply) {
      onApply(job);
    } else {
      openApplyModal();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex justify-center items-center p-4 transition-opacity"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors z-10"
          onClick={onClose}
          aria-label="Close job details"
        >
          <FiX size={24} />
        </button>

        {/* Header Section */}
        <div className="p-6 md:p-8 border-b border-slate-100">
          {job.urgent && (
            <span className="inline-block bg-red-100 text-red-600 text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Featured Opening
            </span>
          )}
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-1">
            {job.title}
          </h2>
          <p className="text-sm font-semibold text-orange-600 mb-4 flex items-center gap-1.5">
            <span>{job.company}</span>
            {job.companyVerified && <FiCheckCircle className="text-emerald-600" />}
          </p>

          <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-6">
            <span className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <FiMapPin className="text-orange-500" /> {job.location}
            </span>
            <span className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <FiBriefcase className="text-orange-500" /> {job.experience}
            </span>
            <span className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <FiUsers className="text-orange-500" /> {job.openings} Positions
            </span>
            <span className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <FiClock className="text-orange-500" /> {job.employmentType}
            </span>
          </div>
          <div className="text-2xl font-black text-slate-900">{job.salary}</div>
        </div>

        {/* Body Section */}
        <div className="p-6 md:p-8 space-y-8 bg-slate-50">
          {loading && (
            <div className="text-sm text-orange-600 font-medium animate-pulse">
              Loading complete job specifications...
            </div>
          )}

          {/* Description */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-3">Job Description</h4>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {/* Cuisines & Required Skills */}
          {((job.cuisineTags && job.cuisineTags.length > 0) ||
            (job.requiredSkills && job.requiredSkills.length > 0)) && (
            <div>
              <h4 className="text-lg font-bold text-slate-900 mb-4">Cuisines & Key Skills</h4>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-2">
                {job.cuisineTags?.map((tag, idx) => (
                  <span
                    key={`cuisine-${idx}`}
                    className="px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-semibold"
                  >
                    {tag}
                  </span>
                ))}
                {job.requiredSkills?.map((skill, idx) => (
                  <span
                    key={`skill-${idx}`}
                    className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Responsibilities */}
          {job.responsibilities && job.responsibilities.length > 0 && (
            <div>
              <h4 className="text-lg font-bold text-slate-900 mb-4">Responsibilities</h4>
              <ul className="space-y-3">
                {job.responsibilities.map((req, idx) => (
                  <li key={idx} className="flex gap-3 text-slate-600 items-start">
                    <FiCheckCircle className="text-orange-500 mt-1 shrink-0 w-5 h-5" />
                    <span className="leading-relaxed">{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <div>
              <h4 className="text-lg font-bold text-slate-900 mb-4">Requirements</h4>
              <ul className="space-y-3">
                {job.requirements.map((req, idx) => (
                  <li key={idx} className="flex gap-3 text-slate-600 items-start">
                    <FiCheckCircle className="text-orange-500 mt-1 shrink-0 w-5 h-5" />
                    <span className="leading-relaxed">{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Benefits & Work Location */}
          {((job.benefits && job.benefits.length > 0) || job.workAddress) && (
            <div>
              <h4 className="text-lg font-bold text-slate-900 mb-4">Perks & Work Location</h4>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                {job.benefits?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {job.benefits.map((benefit, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold"
                      >
                        <FiAward className="shrink-0" />
                        {benefit}
                      </span>
                    ))}
                  </div>
                )}

                {job.workAddress && (
                  <div className="flex items-start gap-3 text-slate-700 pt-1">
                    <FiMapPin className="text-orange-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Property Address
                      </p>
                      <span className="font-semibold text-sm">{job.workAddress}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 md:p-8 border-t border-slate-100 bg-white flex justify-end gap-3 rounded-b-2xl sticky bottom-0 z-10">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-lg font-bold hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleApplyClick}
            className="px-8 py-3 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
          >
            Apply Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsModal;