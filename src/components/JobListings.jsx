import { useCallback, useEffect, useState } from 'react';
import { jobsApi } from '../api/jobsApi';
import {
  mapFiltersToJobQuery,
  mapJobDetailToUi,
  mapJobSummaryToUi,
} from '../utils/jobMapper';
import { extractApiError } from '../utils/errorHandler';
import JobSearch from './JobSearch';
import JobCard from './JobCard';
import JobDetailsModal from './JobDetailsModal';
import ApplyModal from './ApplyModal';

const PAGE_SIZE = 9;

const JobListings = () => {
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    category: '',
    experience: '',
  });
  const [debouncedKeyword, setDebouncedKeyword] = useState('');

  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedJob, setSelectedJob] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [applyJob, setApplyJob] = useState(null);

  // Debounce keyword input and reset to page 0 when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(filters.keyword);
      setPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [filters.keyword]);

  useEffect(() => {
    setPage(0);
  }, [filters.location, filters.category, filters.experience]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const queryParams = mapFiltersToJobQuery(
        { ...filters, keyword: debouncedKeyword },
        page,
        PAGE_SIZE
      );
      const pageData = await jobsApi.searchJobs(queryParams);
      const mapped = (pageData?.content || []).map(mapJobSummaryToUi);
      setJobs(mapped);
      setTotalElements(pageData?.totalElements ?? mapped.length);
      setTotalPages(pageData?.totalPages ?? 1);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to load jobs right now.'));
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, filters, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleViewDetails = async (summaryJob) => {
    setSelectedJob(summaryJob);
    setLoadingDetails(true);
    try {
      const fullDto = await jobsApi.getJobById(summaryJob.id);
      if (fullDto) {
        setSelectedJob(mapJobDetailToUi(fullDto));
      }
    } catch {
      // Keep summary view if detail fetch fails
    } finally {
      setLoadingDetails(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      category: '',
      experience: '',
    });
    setDebouncedKeyword('');
    setPage(0);
  };

  const hasActiveFilters = Boolean(
    filters.keyword || filters.location || filters.category || filters.experience
  );

  return (
    <section className="py-12 bg-slate-50 min-h-screen">
      {/* Search & Experience Filter Bar */}
      <JobSearch filters={filters} setFilters={setFilters} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Available Opportunities{' '}
            <span className="text-orange-600">({totalElements})</span>
          </h2>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-orange-600 hover:text-orange-700 underline cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl overflow-hidden border border-slate-200 p-6 space-y-4 animate-pulse"
              >
                <div className="h-44 bg-slate-200 rounded-lg" />
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
                <div className="h-12 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-red-100 shadow-sm">
            <p className="text-lg font-medium text-red-600">{errorMsg}</p>
            <button
              type="button"
              onClick={fetchJobs}
              className="mt-4 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
            <p className="text-lg font-medium text-slate-600">
              No jobs found matching your filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Job Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onViewDetails={handleViewDetails}
                  onApply={() => setApplyJob(job)}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold text-sm disabled:opacity-40 hover:border-orange-500 transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm font-medium text-slate-600">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold text-sm disabled:opacity-40 hover:border-orange-500 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          loading={loadingDetails}
          onClose={() => setSelectedJob(null)}
          onApply={() => {
            setApplyJob(selectedJob);
            setSelectedJob(null);
          }}
        />
      )}

      {/* Apply Modal */}
      {applyJob && (
        <ApplyModal job={applyJob} onClose={() => setApplyJob(null)} />
      )}
    </section>
  );
};

export default JobListings;