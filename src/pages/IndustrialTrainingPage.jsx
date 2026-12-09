import { useState } from 'react';
import {
  FiEye,
  FiEyeOff,
  FiPhoneCall,
  FiMail,
  FiMapPin,
  FiBookOpen,
  FiFileText,
  FiSearch,
  FiMessageCircle,
  FiUserPlus,
  FiAward
} from 'react-icons/fi';
import { industrialStudents } from '../data/industrialStudents';
import { openIndustrialTrainingForm } from '../config';

const IndustrialTrainingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [revealedPhones, setRevealedPhones] = useState({});

  const districts = [...new Set(industrialStudents.map((s) => s.district))];

  const togglePhoneVisibility = (id) => {
    setRevealedPhones((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const maskPhone = (phone) => {
    if (!phone || phone.length < 4) return '**********';
    return `${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}`;
  };

  const filteredStudents = industrialStudents.filter((student) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.collegeName.toLowerCase().includes(query) ||
      student.lookingFor.toLowerCase().includes(query) ||
      student.location.toLowerCase().includes(query);
    const matchesDistrict =
      selectedDistrict === '' || student.district === selectedDistrict;
    return matchesSearch && matchesDistrict;
  });

  return (
    <div className="pt-20 bg-slate-50 min-h-screen font-sans">
      {/* 1. HERO SECTION */}
      <section className="relative bg-slate-900 py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            className="w-full h-full object-cover opacity-30"
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
            alt="Hospitality Industrial Training"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-slate-900/40"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase bg-orange-500/20 text-orange-400 border border-orange-500/30 mb-6">
            <FiAward className="mr-2" /> Industrial Training (IT) Portal
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 max-w-4xl mx-auto">
            Hospitality Students Ready for{' '}
            <span className="text-orange-500">Industrial Training</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Hotels &amp; HR Managers can browse verified student profiles, view resumes, and contact trainees directly. Students can post their details below to get hired faster.
          </p>
          <button
            onClick={openIndustrialTrainingForm}
            className="inline-flex items-center justify-center px-8 py-4 bg-orange-500 text-lg font-bold rounded-xl text-white hover:bg-orange-600 transition-all duration-300 shadow-[0_0_20px_rgba(249,115,22,0.4)] transform hover:-translate-y-1"
          >
            <FiUserPlus className="mr-2 w-5 h-5" />
            Post Your Student Profile
          </button>
        </div>
      </section>

      {/* 2. SEARCH & FILTER BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by student name, college, department, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Districts</option>
              {districts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 3. STUDENT PROFILES GRID */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              Available Industrial Trainees
            </h2>
            <p className="text-slate-600 mt-1">
              Showing {filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''} looking for industrial training
            </p>
          </div>
        </div>

        {filteredStudents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredStudents.map((student) => {
              const isPhoneVisible = !!revealedPhones[student.id];
              const whatsappUrl = `https://wa.me/91${student.phone}?text=${encodeURIComponent(
                `Hello ${student.name}, we saw your Industrial Training profile on ChefSetu and would like to connect regarding an internship opportunity.`
              )}`;

              return (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 flex flex-col overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="p-6 border-b border-slate-100 bg-slate-900 text-white">
                    <span className="inline-block bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold px-3 py-1 rounded-full mb-3">
                      {student.district}
                    </span>
                    <h3 className="text-xl font-bold text-white">{student.name}</h3>
                    <p className="text-sm text-orange-400 font-medium mt-1">
                      {student.lookingFor}
                    </p>
                  </div>

                  {/* Card Details */}
                  <div className="p-6 space-y-4 flex-grow">
                    <div className="flex items-start gap-3 text-sm text-slate-700">
                      <FiBookOpen className="text-orange-500 w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          College Name
                        </p>
                        <p className="font-semibold text-slate-800">{student.collegeName}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 text-sm text-slate-700">
                      <FiMapPin className="text-orange-500 w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Location / District
                        </p>
                        <p className="font-semibold text-slate-800">
                          {student.location}, {student.district}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 text-sm text-slate-700">
                      <FiMail className="text-orange-500 w-5 h-5 shrink-0 mt-0.5" />
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Email Address
                        </p>
                        <a
                          href={`mailto:${student.email}`}
                          className="font-semibold text-slate-800 hover:text-orange-600 truncate block"
                        >
                          {student.email}
                        </a>
                      </div>
                    </div>

                    {/* Phone Number with Eye Toggle */}
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FiPhoneCall className="text-orange-500 w-5 h-5 shrink-0" />
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Phone Number
                          </p>
                          {isPhoneVisible ? (
                            <a
                              href={`tel:+91${student.phone}`}
                              className="font-bold text-slate-900 hover:text-orange-600"
                            >
                              +91 {student.phone}
                            </a>
                          ) : (
                            <span className="font-mono font-bold text-slate-500 tracking-wider">
                              +91 {maskPhone(student.phone)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => togglePhoneVisibility(student.id)}
                        title={isPhoneVisible ? 'Hide phone number' : 'Show phone number'}
                        className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-orange-600 hover:border-orange-300 transition-colors"
                      >
                        {isPhoneVisible ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
                    >
                      <FiMessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>
                    <a
                      href={student.resume}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-orange-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
                    >
                      <FiFileText className="w-4 h-4" />
                      Resume
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              No student profiles found.
            </h3>
            <p className="text-slate-500">
              Try clearing your search or selecting a different district.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default IndustrialTrainingPage;