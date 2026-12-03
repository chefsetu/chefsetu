import { useEffect, useState } from 'react';
import { FiMail, FiBell, FiSend } from 'react-icons/fi';
import { adminApi } from '../api/adminApi';
import { sharedExtrasApi } from '../api/sharedExtrasApi';
import { extractApiError } from '../utils/errorHandler';

const EMAIL_CATEGORIES = [
  'DIRECT_RECRUITMENT_MESSAGE',
  'SYSTEM_ANNOUNCEMENT',
  'APPLICATION_RECEIVED',
  'APPLICATION_STATUS_UPDATED',
  'INTERVIEW_SCHEDULED',
  'COMPANY_VERIFICATION_UPDATED',
];

const AdminCommunicationsPanel = () => {
  const [statusMsg, setStatusMsg] = useState('');
  const [platformReport, setPlatformReport] = useState(null);

  const [emailForm, setEmailForm] = useState({
    recipientEmail: '',
    recipientName: '',
    category: 'DIRECT_RECRUITMENT_MESSAGE',
    subject: '',
    messageBody: '',
    actionUrl: 'https://chefsetu.com/#/jobs',
    actionLabel: 'Open ChefSetu',
  });

  const [bulkForm, setBulkForm] = useState({
    userIdsInput: '',
    title: '',
    message: '',
    actionUrl: '/jobs',
    sendEmail: false,
  });

  useEffect(() => {
    adminApi
      .getPlatformSummaryReport()
      .then((data) => setPlatformReport(data))
      .catch(() => {});
  }, []);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      await sharedExtrasApi.sendDirectEmail({
        recipientEmail: emailForm.recipientEmail.trim(),
        recipientName: emailForm.recipientName.trim() || undefined,
        category: emailForm.category,
        subject: emailForm.subject.trim(),
        messageBody: emailForm.messageBody.trim(),
        actionUrl: emailForm.actionUrl.trim() || undefined,
        actionLabel: emailForm.actionLabel.trim() || undefined,
      });
      setStatusMsg(`Email dispatched to ${emailForm.recipientEmail} via ChefSetu Gmail SMTP.`);
      setEmailForm({ ...emailForm, subject: '', messageBody: '' });
    } catch (err) {
      setStatusMsg(extractApiError(err, 'Failed to send email.'));
    }
  };

  const handleSendBulkNotification = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const recipientUserIds = bulkForm.userIdsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (recipientUserIds.length === 0) {
      setStatusMsg('Enter at least one valid user UUID.');
      return;
    }

    try {
      await adminApi.sendBulkNotifications({
        recipientUserIds,
        notificationType: 'SYSTEM_ANNOUNCEMENT',
        title: bulkForm.title.trim(),
        message: bulkForm.message.trim(),
        actionUrl: bulkForm.actionUrl.trim() || undefined,
        sendEmail: Boolean(bulkForm.sendEmail),
      });
      setStatusMsg(`Bulk notification sent to ${recipientUserIds.length} user(s).`);
      setBulkForm({ ...bulkForm, title: '', message: '' });
    } catch (err) {
      setStatusMsg(extractApiError(err, 'Failed to send bulk notification.'));
    }
  };

  return (
    <div className="space-y-6 mt-6">
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm font-medium">
          {statusMsg}
        </div>
      )}

      {platformReport && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-extrabold text-slate-900 mb-3">
            30-Day Executive Recruitment Funnel
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">New Registrations</span>
              <strong className="text-lg text-slate-900">
                {platformReport.newUsersRegistered}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">Jobs Posted</span>
              <strong className="text-lg text-slate-900">{platformReport.newJobsPosted}</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">Applications Submitted</span>
              <strong className="text-lg text-slate-900">
                {platformReport.applicationsSubmitted}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-400 block">Application-to-Hire Rate</span>
              <strong className="text-lg text-emerald-600">
                {Number(platformReport.applicationToHireRatePercent || 0).toFixed(1)}%
              </strong>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gmail SMTP Direct Dispatch */}
        <form
          onSubmit={handleSendEmail}
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3.5"
        >
          <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
            <FiMail className="text-orange-500" /> Send Branded Email (Gmail SMTP)
          </h3>
          <input
            type="email"
            required
            placeholder="Recipient Email"
            value={emailForm.recipientEmail}
            onChange={(e) => setEmailForm({ ...emailForm, recipientEmail: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Recipient Name"
              value={emailForm.recipientName}
              onChange={(e) => setEmailForm({ ...emailForm, recipientName: e.target.value })}
              className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
            />
            <select
              value={emailForm.category}
              onChange={(e) => setEmailForm({ ...emailForm, category: e.target.value })}
              className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {EMAIL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Email Subject"
            value={emailForm.subject}
            onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
          />
          <textarea
            rows={3}
            required
            placeholder="HTML / plain message body..."
            value={emailForm.messageBody}
            onChange={(e) => setEmailForm({ ...emailForm, messageBody: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl"
          >
            <FiSend /> Dispatch Email
          </button>
        </form>

        {/* Bulk In-App Announcement */}
        <form
          onSubmit={handleSendBulkNotification}
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3.5"
        >
          <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
            <FiBell className="text-orange-500" /> Bulk In-App Notification (Up to 100 UUIDs)
          </h3>
          <input
            type="text"
            required
            placeholder="Comma-separated User UUIDs"
            value={bulkForm.userIdsInput}
            onChange={(e) => setBulkForm({ ...bulkForm, userIdsInput: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            placeholder="Announcement Title"
            value={bulkForm.title}
            onChange={(e) => setBulkForm({ ...bulkForm, title: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
          />
          <textarea
            rows={3}
            required
            placeholder="Announcement message..."
            value={bulkForm.message}
            onChange={(e) => setBulkForm({ ...bulkForm, message: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={bulkForm.sendEmail}
              onChange={(e) => setBulkForm({ ...bulkForm, sendEmail: e.target.checked })}
            />
            Also send email copy via Gmail SMTP
          </label>
          <div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl"
            >
              <FiSend /> Send Bulk Alert
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminCommunicationsPanel;