import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { openApplyModal, openAuthModal } from '../config';

export const useRoleNavigation = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isEmployer, isAdmin, isJobseeker } = useAuth();

  // For "Post a Job", "Register Business", "Hire Chefs", or "For Hotels" CTAs
  const handleEmployerCta = () => {
    if (isEmployer) {
      navigate('/employer/dashboard');
      return;
    }
    if (isAdmin) {
      navigate('/admin/dashboard');
      return;
    }
    if (!isAuthenticated) {
      openAuthModal({ mode: 'register', role: 'EMPLOYER' });
      return;
    }
    // Signed in as JOBSEEKER on an employer CTA -> prompt employer login/registration
    openAuthModal({ mode: 'register', role: 'EMPLOYER' });
  };

  // For "Find Jobs", "Explore Opportunities", or "Join as Chef" CTAs
  const handleJobseekerCta = () => {
    if (isJobseeker || isAuthenticated) {
      navigate('/jobs');
      return;
    }
    openAuthModal({ mode: 'register', role: 'JOBSEEKER' });
  };

  // For "Apply Now" CTAs (with optional specific job object)
  const handleApplyCta = (job = null) => {
    if (job) {
      window.dispatchEvent(new CustomEvent('open-apply-modal', { detail: { job } }));
      return;
    }
    openApplyModal();
  };

  return {
    isAuthenticated,
    isEmployer,
    isAdmin,
    isJobseeker,
    handleEmployerCta,
    handleJobseekerCta,
    handleApplyCta,
  };
};