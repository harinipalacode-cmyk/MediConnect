import { initializeDatabase } from '../services/graphService.js';
import { closeNeo4j } from '../config/neo4j.js';

async function main() {
  const status = await initializeDatabase();
  console.log('Seed completed. Status:', status);
  await closeNeo4j();
}

main();
