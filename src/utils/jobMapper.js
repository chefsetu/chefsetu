import defaultJobImage from '../assets/dam.jpeg';

const CATEGORY_LABELS = {
  CULINARY: 'Culinary',
  BAKERY_PASTRY: 'Bakery & Pastry',
  FOOD_AND_BEVERAGE: 'Food & Beverage',
  BAR_AND_BEVERAGE: 'Bar & Beverage',
  FRONT_OFFICE: 'Front Office',
  HOUSEKEEPING: 'Housekeeping',
  HOTEL_MANAGEMENT: 'Hotel Management',
  CATERING: 'Catering',
  KITCHEN_STEWARDING: 'Kitchen Stewarding',
  OTHER: 'Hospitality',
};

const EMPLOYMENT_TYPE_LABELS = {
  FULL_TIME: 'Full-Time',
  PART_TIME: 'Part-Time',
  CONTRACT: 'Contract',
  SEASONAL: 'Seasonal',
  INTERNSHIP: 'Internship',
  EVENT_GIG: 'Event Gig',
};

const EXPERIENCE_LEVEL_LABELS = {
  FRESHER: 'Fresher',
  JUNIOR_1_3_YRS: '1–3 Years',
  MID_3_5_YRS: '3–5 Years',
  SENIOR_5_10_YRS: '5–10 Years',
  EXECUTIVE_10_PLUS_YRS: '10+ Years',
};

const SHIFT_TYPE_LABELS = {
  DAY_SHIFT: 'Day Shift',
  NIGHT_SHIFT: 'Night Shift',
  SPLIT_SHIFT: 'Split Shift',
  ROTATIONAL: 'Rotational Shift',
  FLEXIBLE: 'Flexible Shift',
};

const EXPERIENCE_FILTER_TO_ENUM = {
  fresher: 'FRESHER',
  '1-3': 'JUNIOR_1_3_YRS',
  '3-5': 'MID_3_5_YRS',
  '5-10+': 'SENIOR_5_10_YRS',
  executive: 'EXECUTIVE_10_PLUS_YRS',
};

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED ',
};

export const formatMonthlySalary = ({
  minSalaryMonthly,
  maxSalaryMonthly,
  currency = 'INR',
  salaryDisclosed,
}) => {
  if (salaryDisclosed === false || (!minSalaryMonthly && !maxSalaryMonthly)) {
    return 'Not Disclosed';
  }
  const symbol = CURRENCY_SYMBOLS[currency] || `${currency} `;
  const fmt = (val) => Number(val).toLocaleString('en-IN');

  if (minSalaryMonthly && maxSalaryMonthly && minSalaryMonthly !== maxSalaryMonthly) {
    return `${symbol}${fmt(minSalaryMonthly)} – ${symbol}${fmt(maxSalaryMonthly)} / Mo`;
  }
  const single = minSalaryMonthly || maxSalaryMonthly;
  return `${symbol}${fmt(single)} / Month`;
};

const formatExperience = ({ experienceLevel, minExperienceYears, maxExperienceYears }) => {
  if (minExperienceYears != null && maxExperienceYears != null) {
    return `${minExperienceYears}–${maxExperienceYears} Years`;
  }
  if (minExperienceYears != null && minExperienceYears > 0) {
    return `${minExperienceYears}+ Years`;
  }
  return EXPERIENCE_LEVEL_LABELS[experienceLevel] || 'Not Specified';
};

const splitLinesToArray = (text) => {
  if (!text) return [];
  if (Array.isArray(text)) return text;
  return String(text)
    .split(/\r?\n|•/)
    .map((line) => line.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
};

// Maps JobSummaryResponse (from GET /api/v1/jobs) -> JobCard props
export const mapJobSummaryToUi = (dto) => {
  const perks = [];
  if (dto.accommodationProvided) perks.push('Accommodation Provided');
  if (dto.mealsProvided) perks.push('Duty Meals');
  if (dto.shiftType && SHIFT_TYPE_LABELS[dto.shiftType]) {
    perks.push(SHIFT_TYPE_LABELS[dto.shiftType]);
  }

  return {
    id: dto.id,
    slug: dto.slug,
    title: dto.title,
    category: CATEGORY_LABELS[dto.jobCategory] || dto.jobCategory || 'Hospitality',
    rawCategory: dto.jobCategory,
    company: dto.company?.name || 'Verified Hospitality Partner',
    companyVerified: dto.company?.verificationStatus === 'VERIFIED',
    location: [dto.city, dto.state].filter(Boolean).join(', ') || 'India',
    salary: formatMonthlySalary(dto),
    experience: formatExperience(dto),
    openings: dto.openingsCount ?? 1,
    employmentType: EMPLOYMENT_TYPE_LABELS[dto.employmentType] || dto.employmentType || 'Full-Time',
    urgent: Boolean(dto.featured),
    description:
      dto.cuisineTags?.length > 0
        ? `Cuisines: ${dto.cuisineTags.join(', ')}${
            dto.requiredSkills?.length ? ` • Skills: ${dto.requiredSkills.slice(0, 3).join(', ')}` : ''
          }`
        : perks.length > 0
          ? perks.join(' • ')
          : `${CATEGORY_LABELS[dto.jobCategory] || 'Hospitality'} opening in ${dto.city || 'India'}.`,
    cuisineTags: dto.cuisineTags || [],
    requiredSkills: dto.requiredSkills || [],
    perks,
    image: dto.company?.logoUrl || defaultJobImage,
    raw: dto,
  };
};

// Maps JobResponse (from GET /api/v1/jobs/{jobId}) -> JobDetailsModal props
export const mapJobDetailToUi = (dto) => {
  const base = mapJobSummaryToUi(dto);
  const combinedBenefits = [...(dto.benefits || [])];
  if (dto.accommodationProvided && !combinedBenefits.includes('Accommodation Provided')) {
    combinedBenefits.unshift('Accommodation Provided');
  }
  if (dto.mealsProvided && !combinedBenefits.includes('Duty Meals')) {
    combinedBenefits.unshift('Duty Meals');
  }

  return {
    ...base,
    description: dto.description || base.description,
    responsibilities: splitLinesToArray(dto.responsibilities),
    requirements: splitLinesToArray(dto.requirements),
    benefits: combinedBenefits,
    workAddress: dto.workAddress || '',
    applicationDeadline: dto.applicationDeadline || '',
    shiftType: SHIFT_TYPE_LABELS[dto.shiftType] || '',
    raw: dto,
  };
};

// Maps JobSearch UI filter state -> GET /api/v1/jobs query parameters
export const mapFiltersToJobQuery = (filters, page = 0, size = 9) => {
  const normalizedCity = filters.location
    ? filters.location.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : undefined;

  return {
    keyword: filters.keyword?.trim() || undefined,
    city: normalizedCity,
    category: filters.category || undefined,
    experienceLevel: EXPERIENCE_FILTER_TO_ENUM[filters.experience] || undefined,
    sortBy: 'newest',
    page,
    size,
  };
};