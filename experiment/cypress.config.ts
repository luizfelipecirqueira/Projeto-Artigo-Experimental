
import { defineConfig } from 'cypress';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Suporte a __dirname em ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.ts',
    
    // Viewport padrão
    viewportWidth: 1920,
    viewportHeight: 1080,
    
    // Timeouts
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    requestTimeout: 10000,
    
    // Vídeos e screenshots
    video: false,
    screenshotOnRunFailure: true,
    
    // Retry
    retries: {
      runMode: 0,
      openMode: 0
    },
    
    setupNodeEvents(on, config) {
      // Task para salvar métricas
      on('task', {
        saveMetrics(data: {
          frontend: string;
          metrics: any;
          timestamp: number;
        }) {
          const day = process.env.DAY || '1';
          const dataDir = path.join(__dirname, '..', 'data', `day${day}`);
          
          // Garante que o diretório existe
          if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
          }
          
          const filename = `cypress-${data.frontend}-${Date.now()}.json`;
          const filepath = path.join(dataDir, filename);
          
          fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
          
          console.log(`✓ Metrics saved: ${filename}`);
          return null;
        },
        
        log(message: string) {
          console.log(message);
          return null;
        }
      });

      return config;
    },
  },
  
  // Configurações de ambiente
  env: {
    COLLECTOR_URL: 'http://localhost:5000',
    DAY: '1'
  }
});
