// Replace these with your actual Google Form URLs
export const GOOGLE_FORM_URL = "https://forms.gle/gez6Kmzi6WSHSmBU8";
export const EMPLOYER_FORM_URL = "https://forms.gle/kUJzJCj4VFv6Qcb49"; 
export const COMPLAINT_FORM_URL = "https://forms.gle/gez6Kmzi6WSHSmBU8"; 
export const EVENT_FORM_URL = "https://forms.gle/svKgJoPaAwTy9Cqt7"; // <-- Add your Event Registration form link here

// 1. Direct Job Seeker Link
export const openApplicationForm = () => {
  window.open(GOOGLE_FORM_URL, "_blank");
};

// 2. Direct Employer Link
export const openEmployerForm = () => {
  window.open(EMPLOYER_FORM_URL, "_blank");
};

// 3. Modal Popup Trigger (Used ONLY in the Navbar)
export const openApplyModal = () => {
  window.dispatchEvent(new Event('open-apply-modal'));
};

// 4. Chef Protect / Complaint Link
export const openComplaintForm = () => {
  window.open(COMPLAINT_FORM_URL, "_blank");
};

// 5. Event Registration Link
export const openEventForm = () => {
  window.open(EVENT_FORM_URL, "_blank");
};

export const INDUSTRIAL_TRAINING_FORM_URL = "https://forms.gle/DvS4jotQB8rA9doN6"; // Replace with your Industrial Training Google Form URL

export const openIndustrialTrainingForm = () => {
  window.open(INDUSTRIAL_TRAINING_FORM_URL, "_blank");
};