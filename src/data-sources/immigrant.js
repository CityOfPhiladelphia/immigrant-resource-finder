// databridge stores these list columns as JSON text, e.g. '["Russian", "Spanish"]'
const listColumns = [
  'services_offered',
  'services',
  'tags',
  'legal_services',
  'citizenship_help',
  'victim_support',
  'en_synonyms',
  'ar_synonyms',
  'ch_synonyms',
  'es_synonyms',
  'fr_synonyms',
  'ht_synonyms',
  'pt_synonyms',
  'ru_synonyms',
  'sq_synonyms',
  'sw_synonyms',
  'vi_synonyms',
];
const parseList = (value) => typeof value === 'string' ? JSON.parse(value) : value;

export default {
  id: 'immigrant',
  type: 'http-get',
  dependent: 'none',
  resettable: false,
  url: 'https://api-prod.phila.gov/databridge-api/v1/get',
  options: {
    params: {
      table: 'immigrant_services',
      // the table has an empty row with no organization name
      where: 'organization_name is not null',
      // set from .env.local for local dev and from a GitHub secret in the deploy workflows
      client_id: import.meta.env.VITE_GATEWAY_CLIENT_ID,
    },
    // moves the gateway's features to where pinboard reads them, with list columns as arrays
    success: function(data) {
      data.features = data.data.features;
      for (let feature of data.features) {
        // the gateway leaves out geometry for rows with no location; pinboard expects null
        feature.geometry = feature.geometry || null;
        for (let column of listColumns) {
          feature.properties[column] = parseList(feature.properties[column]);
        }
      }
    },
  },
};
