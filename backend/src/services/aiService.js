import axios from 'axios';
import { env } from '../config/env.js';
import { queryGraphForAssistant } from './graphService.js';

const MEDICAL_DISCLAIMER =
  'Medical Disclaimer: MediConnect provides informational healthcare discovery using Neo4j graph relationships. It does not diagnose diseases, prescribe medications, or replace consultation with a qualified healthcare professional.';

const SPECIALIZATION_SYNONYMS = [
  { canonical: 'Cardiology', terms: ['cardiology', 'cardiologist', 'cardiologists', 'heart', 'cardiac'] },
  { canonical: 'Dermatology', terms: ['dermatology', 'dermatologist', 'dermatologists', 'skin', 'rash', 'eczema'] },
  { canonical: 'Neurology', terms: ['neurology', 'neurologist', 'neurologists', 'brain', 'nerve', 'migraine', 'headache'] },
  { canonical: 'Orthopedics', terms: ['orthopedics', 'orthopedic', 'orthopedist', 'bone', 'joint', 'knee', 'spine'] },
  { canonical: 'Pediatrics', terms: ['pediatrics', 'pediatrician', 'pediatricians', 'child', 'children', 'infant', 'baby'] },
  { canonical: 'Gastroenterology', terms: ['gastroenterology', 'gastroenterologist', 'digestive', 'stomach', 'liver', 'abdomen'] },
  { canonical: 'Pulmonology', terms: ['pulmonology', 'pulmonologist', 'lung', 'lungs', 'breathing', 'asthma', 'respiratory'] },
  { canonical: 'Gynecology', terms: ['gynecology', 'gynecologist', 'obstetrics', 'maternal', 'pelvic', 'women'] },
];

const KNOWN_LOCATIONS = [
  { canonical: 'Coimbatore', terms: ['coimbatore', 'kovai'] },
  { canonical: 'Chennai', terms: ['chennai', 'madras'] },
  { canonical: 'Bengaluru', terms: ['bengaluru', 'bangalore'] },
  { canonical: 'Kochi', terms: ['kochi', 'cochin', 'ernakulam'] },
  { canonical: 'Hyderabad', terms: ['hyderabad'] },
];

const KNOWN_HOSPITALS = [
  { canonical: 'Apollo', terms: ['apollo'] },
  { canonical: 'Kovai Horizon', terms: ['kovai horizon', 'kovai'] },
  { canonical: 'Nilgiri Heritage', terms: ['nilgiri'] },
  { canonical: 'Marina Bay', terms: ['marina bay', 'marina'] },
  { canonical: 'Silicon Valley Crest', terms: ['silicon valley crest', 'crest'] },
  { canonical: 'Malabar Lakeside', terms: ['malabar', 'lakeside'] },
  { canonical: 'Deccan Horizon', terms: ['deccan'] },
];

const SYMPTOM_KEYWORDS = [
  { canonical: 'Chest Tightness', terms: ['chest pain', 'chest tightness', 'chest discomfort'] },
  { canonical: 'Heart Palpitations', terms: ['palpitation', 'palpitations', 'irregular heartbeat'] },
  { canonical: 'Persistent Skin Rash', terms: ['rash', 'skin allergy', 'itching'] },
  { canonical: 'Chronic Migraine', terms: ['migraine', 'headache', 'headaches'] },
  { canonical: 'Dizziness', terms: ['dizziness', 'vertigo', 'numbness', 'tingling'] },
  { canonical: 'Joint Pain', terms: ['joint pain', 'joint stiffness', 'knee pain'] },
  { canonical: 'Shortness of Breath', terms: ['shortness of breath', 'breathless', 'breathing trouble'] },
  { canonical: 'Digestive', terms: ['abdominal', 'stomach pain', 'acid reflux', 'bloating'] },
  { canonical: 'Pediatric', terms: ['child fever', 'pediatric fever'] },
  { canonical: 'Pelvic', terms: ['pelvic', 'hormonal'] },
];

function detectRestrictedClinicalRequest(query) {
  const q = query.toLowerCase();
  const diagnosisPatterns = [
    /\bdiagnose\b/,
    /\bwhat disease do i have\b/,
    /\bdo i have\b/,
    /\bprescribe\b/,
    /\bprescription\b/,
    /\bwhat medicine\b/,
    /\bwhich medication\b/,
    /\bdosage\b/,
    /\bwhat tablet\b/,
    /\btake for\b/,
  ];
  return diagnosisPatterns.some((re) => re.test(q));
}

function extractEntitiesLocally(query) {
  const q = query.toLowerCase();

  let specialization = '';
  for (const item of SPECIALIZATION_SYNONYMS) {
    if (item.terms.some((t) => q.includes(t))) {
      specialization = item.canonical;
      break;
    }
  }

  let location = '';
  for (const loc of KNOWN_LOCATIONS) {
    if (loc.terms.some((t) => q.includes(t))) {
      location = loc.canonical;
      break;
    }
  }

  let hospital = '';
  for (const hosp of KNOWN_HOSPITALS) {
    if (hosp.terms.some((t) => q.includes(t))) {
      hospital = hosp.canonical;
      break;
    }
  }

  let symptom = '';
  for (const sym of SYMPTOM_KEYWORDS) {
    if (sym.terms.some((t) => q.includes(t))) {
      symptom = sym.canonical;
      break;
    }
  }

  let minExperience = 0;
  const expMatch =
    q.match(/(?:more than|over|at least|minimum|above|>|>=)\s*(\d+)\s*(?:years?|yrs?)/) ||
    q.match(/(\d+)\s*\+\s*(?:years?|yrs?)/);
  if (expMatch) {
    minExperience = Number(expMatch[1]) || 0;
  }

  let doctorName = '';
  const drMatch = query.match(/Dr\.?\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i);
  if (drMatch) {
    doctorName = drMatch[1].trim();
  }

  return {
    specialization,
    location,
    hospital,
    symptom,
    minExperience,
    doctorName,
    service: '',
  };
}

async function callGemini(promptText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.gemini.model}:generateContent?key=${env.gemini.apiKey}`;
  const response = await axios.post(
    url,
    {
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 700,
      },
    },
    { timeout: 12000 }
  );

  return (
    response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''
  );
}

async function extractEntitiesWithGemini(query) {
  const prompt = `
You are an entity-extraction module for MediConnect, a healthcare graph discovery platform.
Extract ONLY the following JSON object from the user's query. Do not include markdown fences.
Fields:
- specialization: string (one of Cardiology, Dermatology, Neurology, Orthopedics, Pediatrics, Gastroenterology, Pulmonology, Gynecology, or "")
- location: string (city name like Coimbatore, Chennai, Bengaluru, Kochi, Hyderabad, or "")
- hospital: string (hospital name or partial name like Apollo, or "")
- symptom: string (symptom phrase if mentioned, or "")
- minExperience: number (integer years if mentioned, else 0)
- doctorName: string (doctor name if mentioned, else "")
- service: string (medical service if mentioned, else "")
- isDiagnosisOrMedicationRequest: boolean (true ONLY if user asks for a medical diagnosis or medication prescription)

User query: "${query.replace(/"/g, '\\"')}"
`;

  const raw = await callGemini(prompt);
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

function buildFallbackResponseText(query, entities, graphResult, isRestricted) {
  if (isRestricted) {
    const specNote =
      graphResult.doctors.length > 0
        ? `For informational navigation only, here are ${graphResult.doctors.length} specialist(s) connected in our graph who focus on related areas.`
        : 'Please consult a licensed physician or visit an urgent care facility for clinical evaluation.';
    return `I cannot diagnose medical conditions, recommend treatments, or prescribe medications. ${specNote}`;
  }

  const parts = [];
  const filterDesc = [];
  if (entities.specialization) filterDesc.push(`specialization **${entities.specialization}**`);
  if (entities.location) filterDesc.push(`location **${entities.location}**`);
  if (entities.hospital) filterDesc.push(`hospital matching **${entities.hospital}**`);
  if (entities.minExperience > 0) filterDesc.push(`experience >= **${entities.minExperience} years**`);
  if (entities.symptom) filterDesc.push(`symptom context **${entities.symptom}**`);

  if (graphResult.doctors.length > 0) {
    parts.push(
      `Based on the MediConnect knowledge graph${
        filterDesc.length ? ` (${filterDesc.join(', ')})` : ''
      }, I found **${graphResult.doctors.length} matching doctor(s)** across **${
        graphResult.hospitals.length
      } hospital(s)**.`
    );
    const topNames = graphResult.doctors
      .slice(0, 3)
      .map((d) => `${d.name} (${d.specialization?.name}, ${d.experienceYears} yrs at ${d.hospital?.name})`)
      .join('; ');
    parts.push(`Top graph matches: ${topNames}.`);
    parts.push(
      'Each recommendation below includes the exact graph relationship path connecting the specialization, doctor, and hospital.'
    );
  } else if (graphResult.hospitals.length > 0) {
    parts.push(
      `No individual doctors matched all filters, but **${graphResult.hospitals.length} hospital(s)** matched in the graph (${graphResult.hospitals
        .map((h) => `${h.name} in ${h.location}`)
        .join(', ')}).`
    );
  } else {
    parts.push(
      `I queried the MediConnect healthcare graph for "${query}", but found no exact matching nodes for those combined filters. Try broadening the city, hospital name, or specialization.`
    );
  }

  return parts.join(' ');
}

export async function processHealthcareQuery(query) {
  const isRestrictedByRule = detectRestrictedClinicalRequest(query);
  let aiMode = 'local-nlp-demo';
  let entities = extractEntitiesLocally(query);
  let isRestricted = isRestrictedByRule;

  if (env.gemini.apiKey) {
    try {
      const geminiEntities = await extractEntitiesWithGemini(query);
      entities = {
        specialization: geminiEntities.specialization || entities.specialization || '',
        location: geminiEntities.location || entities.location || '',
        hospital: geminiEntities.hospital || entities.hospital || '',
        symptom: geminiEntities.symptom || entities.symptom || '',
        minExperience: Number(geminiEntities.minExperience) || entities.minExperience || 0,
        doctorName: geminiEntities.doctorName || entities.doctorName || '',
        service: geminiEntities.service || entities.service || '',
      };
      if (geminiEntities.isDiagnosisOrMedicationRequest) {
        isRestricted = true;
      }
      aiMode = 'gemini';
    } catch (err) {
      console.warn('[MediConnect AI] Gemini entity extraction fallback:', err.message);
    }
  }

  const graphResult = await queryGraphForAssistant(entities);

  let answer = '';
  if (env.gemini.apiKey && aiMode === 'gemini') {
    try {
      const contextPayload = {
        isDiagnosisOrMedicationRequest: isRestricted,
        extractedEntities: entities,
        doctors: graphResult.doctors.map((d) => ({
          name: d.name,
          specialization: d.specialization?.name,
          qualifications: d.qualifications,
          experienceYears: d.experienceYears,
          verified: d.verified,
          hospital: d.hospital?.name,
          location: d.hospital?.location,
        })),
        hospitals: graphResult.hospitals.map((h) => ({
          name: h.name,
          location: h.location,
          specializations: (h.specializations || []).map((s) => s.name),
        })),
        explanationPaths: graphResult.explanationPaths.slice(0, 5),
      };

      const synthesisPrompt = `
You are MediConnect AI Healthcare Discovery Assistant.
STRICT RULES:
1. NEVER diagnose diseases, suggest medications, or provide clinical treatment advice. If isDiagnosisOrMedicationRequest is true, politely refuse diagnosis/prescriptions first and direct the user to consult a qualified physician, while optionally mentioning relevant specializations from the retrieved graph.
2. ONLY mention doctors, hospitals, qualifications, experience, and relationships present in the JSON context below. NEVER invent or extrapolate any doctor, hospital, or availability.
3. Concisely explain the graph relationships behind the matched doctors/hospitals in 2-4 clear sentences.

User query: "${query.replace(/"/g, '\\"')}"
Retrieved Neo4j Graph Context:
${JSON.stringify(contextPayload, null, 2)}
`;
      answer = await callGemini(synthesisPrompt);
    } catch (err) {
      console.warn('[MediConnect AI] Gemini response fallback:', err.message);
      answer = buildFallbackResponseText(query, entities, graphResult, isRestricted);
    }
  } else {
    answer = buildFallbackResponseText(query, entities, graphResult, isRestricted);
  }

  return {
    query,
    answer,
    disclaimer: MEDICAL_DISCLAIMER,
    aiMode,
    dataSource: graphResult.dataSource,
    safetyBlocked: isRestricted,
    extractedEntities: entities,
    doctors: graphResult.doctors,
    hospitals: graphResult.hospitals,
    symptoms: graphResult.symptoms,
    explanationPaths: graphResult.explanationPaths,
  };
}
