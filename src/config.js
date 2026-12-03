export const GOOGLE_FORM_URL = "https://forms.gle/gez6Kmzi6WSHSmBU8";

export const EMPLOYER_FORM_URL = "https://forms.gle/kUJzJCj4VFv6Qcb49";

export const COMPLAINT_FORM_URL = "https://forms.gle/gez6Kmzi6WSHSmBU8";

export const EVENT_FORM_URL = "https://forms.gle/svKgJoPaAwTy9Cqt7";

export const openApplicationForm = () => {
  window.open(GOOGLE_FORM_URL, "_blank");
};

export const openEmployerForm = () => {
  window.open(EMPLOYER_FORM_URL, "_blank");
};

export const openApplyModal = () => {
  window.dispatchEvent(new Event('open-apply-modal'));
};

export const openAuthModal = (detail = { mode: 'login' }) => {
  window.dispatchEvent(new CustomEvent('open-auth-modal', { detail }));
};

export const openComplaintForm = () => {
  window.open(COMPLAINT_FORM_URL, "_blank");
};

export const openEventForm = () => {
  window.open(EVENT_FORM_URL, "_blank");
};