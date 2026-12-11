import { processHealthcareQuery } from '../services/aiService.js';
import { recordDiscoverySearch } from '../services/graphService.js';

const SUGGESTED_QUERIES = [
  'Find cardiologists in Coimbatore.',
  'Which hospitals have dermatologists?',
  'Show doctors associated with Apollo Hospital.',
  'I want to find a neurologist with more than 10 years of experience.',
  'Which specialists relate to chronic migraine?',
];

export async function askAssistant(req, res, next) {
  try {
    const { query } = req.body;
    const result = await processHealthcareQuery(query);

    await recordDiscoverySearch({
      userId: req.user?.patientId || req.user?.id || 'guest',
      query,
      source: 'ai-assistant',
      resultCount: result.doctors.length + result.hospitals.length,
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export function getAssistantSuggestions(_req, res) {
  return res.json({ suggestions: SUGGESTED_QUERIES });
}
