import neo4j from 'neo4j-driver';
import { env } from './env.js';

let driver = null;
let neo4jConnected = false;
let connectionMessage = 'Neo4j credentials not configured. Running in Demo Graph Mode.';

export async function initNeo4j() {
  if (!env.neo4j.uri || !env.neo4j.password) {
    neo4jConnected = false;
    connectionMessage =
      'NEO4J_URI or NEO4J_PASSWORD not provided. Running in clearly labelled Demo Graph Mode.';
    return { connected: false, message: connectionMessage };
  }

  try {
    driver = neo4j.driver(
      env.neo4j.uri,
      neo4j.auth.basic(env.neo4j.user, env.neo4j.password),
      {
        maxConnectionPoolSize: 25,
        connectionAcquisitionTimeout: 5000,
      }
    );

    const serverInfo = await driver.getServerInfo();
    neo4jConnected = true;
    connectionMessage = `Connected to Neo4j (${serverInfo.address || env.neo4j.uri})`;
    return { connected: true, message: connectionMessage, serverInfo };
  } catch (error) {
    neo4jConnected = false;
    connectionMessage = `Neo4j connection unavailable (${error.message}). Falling back to Demo Graph Mode.`;
    if (driver) {
      try {
        await driver.close();
      } catch {
        // ignore close failure
      }
      driver = null;
    }
    return { connected: false, message: connectionMessage };
  }
}

export function getDriver() {
  return driver;
}

export function isNeo4jConnected() {
  return neo4jConnected && driver !== null;
}

export function getNeo4jStatus() {
  return {
    connected: isNeo4jConnected(),
    mode: isNeo4jConnected() ? 'neo4j' : 'demo-graph',
    database: env.neo4j.database,
    message: connectionMessage,
  };
}

export async function runCypher(cypher, params = {}, mode = 'READ') {
  if (!isNeo4jConnected()) {
    throw new Error('Neo4j driver is not connected');
  }

  const session = driver.session({
    database: env.neo4j.database,
    defaultAccessMode: mode === 'WRITE' ? neo4j.session.WRITE : neo4j.session.READ,
  });

  try {
    const result = await session.run(cypher, params);
    return result.records;
  } finally {
    await session.close();
  }
}

export function toNative(val) {
  if (neo4j.isInt(val)) {
    return val.toNumber();
  }
  if (Array.isArray(val)) {
    return val.map(toNative);
  }
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = toNative(v);
    }
    return out;
  }
  return val;
}

export async function closeNeo4j() {
  if (driver) {
    await driver.close();
    driver = null;
    neo4jConnected = false;
  }
}
