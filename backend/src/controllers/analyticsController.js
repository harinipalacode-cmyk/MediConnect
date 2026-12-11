import { getAnalyticsData } from '../services/graphService.js';

export async function fetchAnalytics(_req, res, next) {
  try {
    const analytics = await getAnalyticsData();
    return res.json(analytics);
  } catch (err) {
    return next(err);
  }
}
