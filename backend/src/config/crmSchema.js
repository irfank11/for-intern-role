// Single source of truth for the GrowEasy CRM field schema.
// Keep this in sync with frontend/lib/types.ts

const CRM_FIELDS = [
  { key: "created_at", description: "Lead creation date/time. Must be parseable by JS `new Date(value)`. Prefer ISO-like 'YYYY-MM-DD HH:mm:ss'. If only a date is available (no time), still output a valid date string." },
  { key: "name", description: "Full name of the lead/person." },
  { key: "email", description: "Primary email address of the lead." },
  { key: "country_code", description: "Phone country code, including the leading '+' (e.g. '+91'). Infer from the number/locale if possible; default to '+91' only if there is strong contextual evidence (e.g. Indian city/state), otherwise leave blank." },
  { key: "mobile_without_country_code", description: "Primary mobile number WITHOUT the country code and without spaces/dashes." },
  { key: "company", description: "Company / organization name of the lead." },
  { key: "city", description: "City of the lead." },
  { key: "state", description: "State/province of the lead." },
  { key: "country", description: "Country of the lead." },
  { key: "lead_owner", description: "The person/agent/email responsible for this lead internally." },
  { key: "crm_status", description: "One of the allowed CRM status enum values. Leave blank if nothing confidently matches." },
  { key: "crm_note", description: "Free text: remarks, follow-up notes, extra comments, EXTRA phone numbers, EXTRA email addresses, or any useful info that doesn't map to another field." },
  { key: "data_source", description: "One of the allowed data source enum values. Leave blank if nothing confidently matches." },
  { key: "possession_time", description: "Property possession time/date, if this is a real-estate style lead." },
  { key: "description", description: "Any additional descriptive text about the lead that isn't a note/remark." },
];

const CRM_FIELD_KEYS = CRM_FIELDS.map((f) => f.key);

const ALLOWED_STATUS = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
];

const ALLOWED_SOURCE = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
];

module.exports = {
  CRM_FIELDS,
  CRM_FIELD_KEYS,
  ALLOWED_STATUS,
  ALLOWED_SOURCE,
};
