import {
  getGraphData,
  findConnectionPath,
  getSymptoms,
  getMedicalServices,
} from '../services/graphService.js';

export async function fetchGraph(req, res, next) {
  try {
    const types = req.query.types
      ? String(req.query.types)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];
    const search = req.query.search ? String(req.query.search) : '';
    const data = await getGraphData({ types, search });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

export async function fetchPath(req, res, next) {
  try {
    const { sourceId, targetId } = req.query;
    if (!sourceId || !targetId) {
      return res.status(400).json({ error: 'Both sourceId and targetId are required.' });
    }
    const path = await findConnectionPath(String(sourceId), String(targetId));
    if (!path) {
      return res.status(404).json({ error: 'No relationship path found between the selected entities.' });
    }
    return res.json(path);
  } catch (err) {
    return next(err);
  }
}

export async function fetchMetadata(_req, res, next) {
  try {
    const [symptoms, services] = await Promise.all([getSymptoms(), getMedicalServices()]);
    return res.json({ symptoms, services });
  } catch (err) {
    return next(err);
  }
}
