
import EmployerSection from '../components/EmployerSection';
import { useRoleNavigation } from '../hooks/useRoleNavigation';

const EmployersPage = () => {
  const { isEmployer, handleEmployerCta } = useRoleNavigation();

  return (
    <div className="pt-20 min-h-screen bg-slate-900 flex flex-col items-center justify-center">
      <EmployerSection />

      <button
        type="button"
        onClick={handleEmployerCta}
        className="mt-6 px-8 py-4 bg-orange-500 text-white font-bold rounded-md hover:bg-orange-600"
      >
        {isEmployer ? 'Open Employer Dashboard' : 'Register & Post Jobs'}
      </button>
    </div>
  );
};

export default EmployersPage;
