// Example 6: your own candidate fields. List what your account has defined, then read and write a candidate's values.
// Run with: HB_API_KEY=hbk_test_... HB_BASE_URL=https://dev.hbcompliance.co.uk/sandbox node custom-fields.mjs
// It writes to a candidate, so it only runs with a sandbox key. `hb.request` is used so it works with any SDK version;
// from SDK 0.4.8 the same calls are typed (`hb.hub.customFields.list()`, `custom_fields` on `hb.hub.candidates`).
import { HealthierBusiness, ValidationError } from '@healthier-business/hub-sdk';

const hb = new HealthierBusiness(); // reads HB_API_KEY and HB_BASE_URL

if (hb.environment !== 'sandbox') {
  console.error('Use a sandbox key: this example changes a candidate.');
  process.exit(1);
}

// 1. The definitions: the key to use, the type of the value and, for a choice field, the allowed values.
const { data: fields } = await hb.request({ method: 'GET', path: '/api/v2/hub/custom-fields' });
for (const field of fields) {
  const choices = field.options.map((option) => option.value).join(', ');
  console.log(`${field.key} (${field.type}${field.required ? ', required in the Hub' : ''})${choices ? `: ${choices}` : ''}`);
}

// 2. Every candidate carries every field; one without a value is null (an empty list for a multi select).
const { data: people } = await hb.request({ method: 'GET', path: '/api/v2/hub/candidates', query: { per_page: 1 } });
const [candidate] = people;
console.log(candidate.name, candidate.custom_fields);

// 3. Only the keys you send are checked and written; null clears a value. These keys are the sandbox's sample fields.
const path = `/api/v2/hub/candidates/${candidate.candidate_ref}`;
const { data: updated } = await hb.request({ method: 'PATCH', path, body: { custom_fields: { cost_code: 'CC200', weekly_hours: null } } });
console.log(updated.custom_fields);

// 4. A required field sent empty, an unknown key or a value that does not fit is refused, and nothing changes.
try {
  await hb.request({ method: 'PATCH', path, body: { custom_fields: { brand: null } } });
} catch (e) {
  if (e instanceof ValidationError) console.warn(e.fields, e.requestId);
  else throw e;
}
