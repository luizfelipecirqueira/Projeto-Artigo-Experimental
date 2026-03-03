// Metrics Collector Service
// Servidor Node.js simples para agregar métricas do experimento
// Porta: 5000

import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

// Configuração
const DATA_DIR = path.join(__dirname, '../data');
const CURRENT_DAY = process.env.DAY || '1';

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Logger middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Garante que o diretório de dados existe
async function ensureDataDir() {
  const dayDir = path.join(DATA_DIR, `day${CURRENT_DAY}`);
  try {
    await fs.mkdir(dayDir, { recursive: true });
    console.log(`✓ Data directory ready: ${dayDir}`);
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
}

// Salva dados em arquivo JSON
async function saveToFile(filename, data) {
  const dayDir = path.join(DATA_DIR, `day${CURRENT_DAY}`);
  const filepath = path.join(dayDir, filename);
  
  try {
    // Se o arquivo já existe, faz append ao array
    let existingData = [];
    try {
      const content = await fs.readFile(filepath, 'utf-8');
      existingData = JSON.parse(content);
      if (!Array.isArray(existingData)) {
        existingData = [existingData];
      }
    } catch (error) {
      // Arquivo não existe ainda, ok
    }

    // Adiciona novo dado
    existingData.push(data);

    // Salva
    await fs.writeFile(
      filepath,
      JSON.stringify(existingData, null, 2),
      'utf-8'
    );

    console.log(`✓ Saved to ${filename}`);
    return true;
  } catch (error) {
    console.error(`Error saving to ${filename}:`, error);
    return false;
  }
}

// Rotas

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    day: CURRENT_DAY,
    timestamp: new Date().toISOString()
  });
});

// Recebe métricas de performance
app.post('/metrics', async (req, res) => {
  const data = req.body;
  
  console.log(`📊 Performance metrics from: ${data.frontend}`);
  console.log(`   - FCP: ${data.metrics.fcp?.toFixed(2) || 'N/A'}ms`);
  console.log(`   - LCP: ${data.metrics.lcp?.toFixed(2) || 'N/A'}ms`);
  console.log(`   - CLS: ${data.metrics.cls?.toFixed(4) || 'N/A'}`);

  const filename = `performance-${data.frontend}.json`;
  const success = await saveToFile(filename, data);

  if (success) {
    res.json({ success: true, message: 'Metrics saved' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save metrics' });
  }
});

// Recebe métricas de eventos
app.post('/events', async (req, res) => {
  const data = req.body;
  
  console.log(`📡 Event metrics from: ${data.frontend}`);
  console.log(`   - Total events: ${data.statistics.totalEvents}`);
  console.log(`   - Avg latency: ${data.statistics.averageLatency.toFixed(2)}ms`);
  console.log(`   - Lost events: ${data.statistics.lostEvents}`);

  const filename = `events-${data.frontend}.json`;
  const success = await saveToFile(filename, data);

  if (success) {
    res.json({ success: true, message: 'Events saved' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save events' });
  }
});

// Recebe dados de build (opcional, via POST do PowerShell)
app.post('/build', async (req, res) => {
  const data = req.body;
  
  console.log(`🔨 Build metrics from: ${data.frontend}`);
  console.log(`   - Duration: ${data.build.duration_seconds}s`);
  console.log(`   - Bundle size: ${data.bundle.total_size_mb} MB`);

  const success = await saveToFile('build-metrics-http.json', data);

  if (success) {
    res.json({ success: true, message: 'Build metrics saved' });
  } else {
    res.status(500).json({ success: false, message: 'Failed to save build metrics' });
  }
});

// Lista todos os dados coletados do dia atual
app.get('/data', async (req, res) => {
  const dayDir = path.join(DATA_DIR, `day${CURRENT_DAY}`);
  
  try {
    const files = await fs.readdir(dayDir);
    const data = {};

    for (const file of files) {
      if (file.endsWith('.json')) {
        const content = await fs.readFile(path.join(dayDir, file), 'utf-8');
        data[file] = JSON.parse(content);
      }
    }

    res.json({
      day: CURRENT_DAY,
      files: files.length,
      data
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to read data', 
      message: error.message 
    });
  }
});

// Lista todos os dias disponíveis
app.get('/days', async (req, res) => {
  try {
    const dirs = await fs.readdir(DATA_DIR);
    const days = dirs.filter(dir => dir.startsWith('day'));
    
    const summary = [];
    for (const day of days) {
      const dayPath = path.join(DATA_DIR, day);
      const files = await fs.readdir(dayPath);
      summary.push({
        day,
        fileCount: files.length,
        files: files.filter(f => f.endsWith('.json'))
      });
    }

    res.json({ days: summary });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to list days', 
      message: error.message 
    });
  }
});

// Limpa dados do dia atual (usar com cuidado!)
app.delete('/data', async (req, res) => {
  const dayDir = path.join(DATA_DIR, `day${CURRENT_DAY}`);
  
  try {
    await fs.rm(dayDir, { recursive: true, force: true });
    await ensureDataDir();
    
    console.log(`🗑️  Cleared data for day ${CURRENT_DAY}`);
    res.json({ success: true, message: `Data for day ${CURRENT_DAY} cleared` });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to clear data', 
      message: error.message 
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Inicialização
async function start() {
  await ensureDataDir();
  
  app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('🚀 Metrics Collector Service');
    console.log('========================================');
    console.log(`Port: ${PORT}`);
    console.log(`Day: ${CURRENT_DAY}`);
    console.log(`Data dir: ${DATA_DIR}`);
    console.log('\nEndpoints:');
    console.log(`  GET  http://localhost:${PORT}/health`);
    console.log(`  POST http://localhost:${PORT}/metrics`);
    console.log(`  POST http://localhost:${PORT}/events`);
    console.log(`  POST http://localhost:${PORT}/build`);
    console.log(`  GET  http://localhost:${PORT}/data`);
    console.log(`  GET  http://localhost:${PORT}/days`);
    console.log('========================================\n');
  });
}

start().catch(console.error);
