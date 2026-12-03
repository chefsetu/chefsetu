import { useState } from 'react';
import {
  FiMenu,
  FiX,
  FiShield,
  FiCalendar,
  FiUser,
  FiLogOut,
  FiChevronDown,
} from 'react-icons/fi';

import { Link } from 'react-router-dom';
import { openApplyModal, openAuthModal } from '../config';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import logo from '../assets/logo1.png';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAuthenticated, isEmployer, isAdmin, isJobseeker, logout } = useAuth();

  const closeMenu = () => {
    setIsOpen(false);
    setUserMenuOpen(false);
  };

  const handleLogout = async () => {
    closeMenu();
    await logout(false);
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Account';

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

            {/* Home */}
            <Link
              to="/"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Home
            </Link>

            {/* About */}
            <Link
              to="/about"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              About
            </Link>

            {/* Find Jobs */}
            <Link
              to="/jobs"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Find Jobs
            </Link>

            {/* Career Paths */}
            <Link
              to="/careers"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Career Paths
            </Link>

            {/* For Hotels */}
            <Link
              to="/employer"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              For Hotels
            </Link>

            {/* Events */}
            <Link
              to="/events"
              className="flex items-center gap-1.5 text-orange-600 hover:text-orange-700 font-bold transition-colors whitespace-nowrap"
            >
              <FiCalendar className="w-4 h-4" />
              Events
            </Link>

            {/* Chef Protect */}
            <Link
              to="/protection"
              className="flex items-center text-orange-600 hover:text-orange-700 font-bold transition-colors whitespace-nowrap"
            >
              <FiShield className="mr-1.5" />
              Chef Protect
            </Link>

            {/* Job Seekers */}
            <Link
              to="/job-seekers"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Job Seekers
            </Link>

            {/* Interview Prep */}
            <Link
              to="/interview-prep"
              className="text-slate-600 hover:text-orange-500 font-medium transition-colors whitespace-nowrap"
            >
              Interview Prep
            </Link>

          </div>

          {/* DESKTOP APPLY, NOTIFICATIONS & AUTH CONTROLS */}
          <div className="hidden lg:flex items-center gap-2.5 ml-4">

            {!isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={openApplyModal}
                  className="bg-slate-900 hover:bg-orange-500 text-white px-5 py-2.5 rounded-md font-semibold transition-all duration-200 shadow-md whitespace-nowrap"
                >
                  Apply Now
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: 'login' })}
                  className="border border-slate-300 hover:border-orange-500 text-slate-700 hover:text-orange-600 px-4 py-2.5 rounded-md font-semibold transition-all duration-200 whitespace-nowrap"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                {isEmployer && (
                  <Link
                    to="/employer/dashboard"
                    onClick={closeMenu}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-md font-semibold text-sm transition-colors whitespace-nowrap shadow-sm"
                  >
                    Employer Dashboard
                  </Link>
                )}

                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    onClick={closeMenu}
                    className="bg-slate-900 hover:bg-orange-500 text-white px-4 py-2.5 rounded-md font-semibold text-sm transition-colors whitespace-nowrap shadow-sm"
                  >
                    Admin Dashboard
                  </Link>
                )}

                {isJobseeker && (
                  <button
                    type="button"
                    onClick={openApplyModal}
                    className="bg-slate-900 hover:bg-orange-500 text-white px-4 py-2.5 rounded-md font-semibold text-sm transition-all duration-200 shadow-sm whitespace-nowrap"
                  >
                    Apply Now
                  </button>
                )}

                <NotificationBell />

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 border border-slate-200 hover:border-orange-500 bg-slate-50 text-slate-800 px-3.5 py-2.5 rounded-md font-semibold text-sm transition-colors whitespace-nowrap"
                  >
                    <FiUser className="text-orange-500" />
                    <span>{firstName}</span>
                    <FiChevronDown size={14} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-bold text-slate-900 truncate">{user?.fullName}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-50 text-orange-600">
                          {user?.role}
                        </span>
                      </div>

                      {isJobseeker && (
                        <Link
                          to="/job-seekers"
                          onClick={closeMenu}
                          className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-orange-600"
                        >
                          My Profile &amp; Applications
                        </Link>
                      )}

                      {isEmployer && (
                        <Link
                          to="/employer/dashboard"
                          onClick={closeMenu}
                          className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-orange-600"
                        >
                          Employer Dashboard
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={closeMenu}
                          className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-orange-600"
                        >
                          Admin Dashboard
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1"
                      >
                        <FiLogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

          </div>

          {/* MOBILE MENU BUTTON */}
          <div className="lg:hidden flex items-center gap-2">
            {isAuthenticated && <NotificationBell />}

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

            {/* Home */}
            <Link
              to="/"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Home
            </Link>

            {/* About */}
            <Link
              to="/about"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              About
            </Link>

            {/* Find Jobs */}
            <Link
              to="/jobs"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Find Jobs
            </Link>

            {/* Career Paths */}
            <Link
              to="/careers"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Career Paths
            </Link>

            {/* For Hotels */}
            <Link
              to="/employer"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              For Hotels
            </Link>

            {/* Job Seekers */}
            <Link
              to="/job-seekers"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Job Seekers
            </Link>

            {/* Interview Prep */}
            <Link
              to="/interview-prep"
              onClick={closeMenu}
              className="block px-3 py-3 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
            >
              Interview Prep
            </Link>

            {/* Events */}
            <Link
              to="/events"
              onClick={closeMenu}
              className="flex items-center px-3 py-3 text-orange-600 font-bold hover:bg-orange-50 rounded-md"
            >
              <FiCalendar className="mr-2" />
              Events
            </Link>

            {/* Chef Protect */}
            <Link
              to="/protection"
              onClick={closeMenu}
              className="flex items-center px-3 py-3 text-orange-600 font-bold hover:bg-orange-50 rounded-md"
            >
              <FiShield className="mr-2" />
              Chef Protect &amp; Rights
            </Link>

            {/* Role-specific Mobile Dashboard CTA */}
            {isEmployer && (
              <Link
                to="/employer/dashboard"
                onClick={closeMenu}
                className="block w-full text-center mt-3 bg-orange-500 text-white px-3 py-3 rounded-md font-bold shadow-md hover:bg-orange-600 transition-colors"
              >
                Employer Dashboard
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={closeMenu}
                className="block w-full text-center mt-3 bg-slate-900 text-white px-3 py-3 rounded-md font-bold shadow-md hover:bg-orange-500 transition-colors"
              >
                Admin Dashboard
              </Link>
            )}

            {/* Apply Now */}
            {(!isAuthenticated || isJobseeker) && (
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
            )}

            {/* Mobile Auth Controls */}
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  openAuthModal({ mode: 'login' });
                  closeMenu();
                }}
                className="w-full mt-2 border border-slate-300 text-slate-800 px-3 py-3 rounded-md font-bold hover:border-orange-500 hover:text-orange-600 transition-colors"
              >
                Sign In / Register
              </button>
            ) : (
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between px-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{user?.fullName}</p>
                  <p className="text-xs text-orange-600 font-semibold">{user?.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-semibold text-red-600 hover:text-red-700 flex items-center gap-1.5 px-3 py-2 rounded-md hover:bg-red-50"
                >
                  <FiLogOut size={15} />
                  Sign Out
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </nav>
  );
};

export default Navbar;