
import { useState } from 'react';
import {
  FiMenu,
  FiX,
  FiShield,
  FiCalendar,
  FiChevronDown,
} from 'react-icons/fi';

import { Link } from 'react-router-dom';
import { openApplyModal } from '../config';
import logo from '../assets/logo1.png';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);

  const closeMenu = () => {
    setIsOpen(false);
    setIsExploreOpen(false);
  };

  const exploreLinks = [
    { name: 'Career Paths', path: '/careers' },
    { name: 'For Hotels', path: '/employer' },
    { name: 'Events', path: '/events', icon: 'calendar' },
    { name: 'Chef Protect', path: '/protection', icon: 'shield' },
    { name: 'Interview Prep', path: '/interview-prep' },
  ];

  return (
    <nav className="fixed w-full bg-white/95 backdrop-blur-md shadow-sm z-50 transition-all duration-300 border-b border-gray-100">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between items-center h-20">

          {/* LOGO */}
          <div className="flex-shrink-0 flex items-center cursor-pointer gap-2">
            <Link to="/" onClick={closeMenu}>
              <img
                src={logo}
                alt="ChefSetu Logo"
                className="w-[100px] h-auto object-contain"
              />
            </Link>
          </div>

          {/* DESKTOP MENU */}
          <div className="hidden lg:flex space-x-5 items-center h-full">

            <Link
              to="/"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Home
            </Link>

            <Link
              to="/about"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              About
            </Link>

            <Link
              to="/jobs"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Find Jobs
            </Link>

            {/* EXPLORE DROPDOWN */}
            <div className="relative group h-full flex items-center">

              <button
                type="button"
                className="flex items-center gap-1.5 text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
              >
                Explore

                <FiChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180" />
              </button>

              {/* DROPDOWN CONTENT */}
              <div className="absolute top-full left-0 w-60 bg-white rounded-lg shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 py-2 z-50">

                <Link
                  to="/careers"
                  className="block px-5 py-3 text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  Career Paths
                </Link>

                <Link
                  to="/employer"
                  className="block px-5 py-3 text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  For Hotels
                </Link>

                <Link
                  to="/events"
                  className="flex items-center gap-2 px-5 py-3 text-orange-600 hover:bg-orange-50 transition-colors"
                >
                  <FiCalendar />
                  Events
                </Link>

                <Link
                  to="/protection"
                  className="flex items-center gap-2 px-5 py-3 text-orange-600 hover:bg-orange-50 transition-colors"
                >
                  <FiShield />
                  Chef Protect
                </Link>

                <Link
                  to="/interview-prep"
                  className="block px-5 py-3 text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  Interview Prep
                </Link>

              </div>
            </div>

            {/* JOB SEEKERS */}
            <Link
              to="/job-seekers"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Job Seekers
            </Link>

            {/* INDUSTRIAL TRAINING */}
            <Link
              to="/industrial-training"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Industrial Training
            </Link>

          </div>

          {/* DESKTOP APPLY BUTTON */}
          <div className="hidden lg:flex items-center ml-4">

            <button
              type="button"
              onClick={openApplyModal}
              className="bg-slate-900 hover:bg-orange-500 text-white px-6 py-2.5 rounded-md font-semibold transition-all duration-200 shadow-md whitespace-nowrap"
            >
              Apply Now
            </button>

          </div>

          {/* MOBILE MENU BUTTON */}
          <div className="lg:hidden flex items-center">

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-900 hover:text-orange-500 p-2"
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <FiX size={28} />
              ) : (
                <FiMenu size={28} />
              )}
            </button>

          </div>

        </div>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 shadow-2xl absolute w-full max-h-[85vh] overflow-y-auto">

          <div className="px-4 pt-2 pb-6 space-y-1">

            {/* HOME */}
            <Link
              to="/"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Home
            </Link>

            {/* ABOUT */}
            <Link
              to="/about"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              About
            </Link>

            {/* FIND JOBS */}
            <Link
              to="/jobs"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Find Jobs
            </Link>

            {/* EXPLORE MOBILE DROPDOWN */}
            <div>

              <button
                type="button"
                onClick={() => setIsExploreOpen(!isExploreOpen)}
                className="w-full flex items-center justify-between px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
                aria-expanded={isExploreOpen}
              >
                Explore

                <FiChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isExploreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isExploreOpen && (
                <div className="pl-4 ml-3 border-l-2 border-orange-200">

                  <Link
                    to="/careers"
                    onClick={closeMenu}
                    className="block px-3 py-3 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-md"
                  >
                    Career Paths
                  </Link>

                  <Link
                    to="/employer"
                    onClick={closeMenu}
                    className="block px-3 py-3 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-md"
                  >
                    For Hotels
                  </Link>

                  <Link
                    to="/events"
                    onClick={closeMenu}
                    className="flex items-center gap-2 px-3 py-3 text-orange-600 hover:bg-orange-50 rounded-md"
                  >
                    <FiCalendar />
                    Events
                  </Link>

                  <Link
                    to="/protection"
                    onClick={closeMenu}
                    className="flex items-center gap-2 px-3 py-3 text-orange-600 hover:bg-orange-50 rounded-md"
                  >
                    <FiShield />
                    Chef Protect
                  </Link>

                  <Link
                    to="/interview-prep"
                    onClick={closeMenu}
                    className="block px-3 py-3 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-md"
                  >
                    Interview Prep
                  </Link>

                </div>
              )}

            </div>

            {/* JOB SEEKERS */}
            <Link
              to="/job-seekers"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Job Seekers
            </Link>

            {/* INDUSTRIAL TRAINING */}
            <Link
              to="/industrial-training"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Industrial Training
            </Link>

            {/* APPLY NOW */}
            <button
              type="button"
              onClick={() => {
                openApplyModal();
                closeMenu();
              }}
              className="w-full mt-4 bg-orange-500 text-white px-3 py-3 rounded-md font-bold shadow-md hover:bg-orange-600 transition-colors"
            >
              Apply Now
            </button>

          </div>
        </div>
      )}

    </nav>
  );
};

export default Navbar;
