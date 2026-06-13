import express from 'express';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import cors from 'cors';
import { appRouter } from './routers';
import { initializeDatabase } from './db';
import { initializeAIServices } from './services/aiConfig';
import {
  securityHeadersMiddleware,
  requestLoggingMiddleware,
  errorHandlingMiddleware,
  apiRateLimitMiddleware,
} from './middleware/auth';

export class EmbeddedServer {
  private app: express.Application;
  private server: any;
  private port: number;

  constructor(port: number = 3000) {
    this.port = port;
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(securityHeadersMiddleware);
    this.app.use(requestLoggingMiddleware);
    this.app.use(apiRateLimitMiddleware);
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // tRPC API
    this.app.use(
      '/api/trpc',
      createExpressMiddleware({
        router: appRouter,
        createContext: () => ({}),
      })
    );

    // Error handling
    this.app.use(errorHandlingMiddleware);
  }

  public async start(): Promise<void> {
    try {
      // Initialize database
      await initializeDatabase();
      console.log('✅ Database initialized');

      // Initialize AI services
      try {
        await initializeAIServices();
        console.log('✅ AI services initialized');
      } catch (error) {
        console.warn('⚠️ AI services initialization warning:', error);
      }

      // Start server
      this.server = this.app.listen(this.port, () => {
        console.log(`✅ Embedded server running on http://localhost:${this.port}/`);
      });

      // Handle graceful shutdown
      process.on('SIGTERM', () => this.stop());
      process.on('SIGINT', () => this.stop());
    } catch (error) {
      console.error('❌ Failed to start embedded server:', error);
      throw error;
    }
  }

  public async stop(): Promise<void> {
    if (this.server) {
      this.server.close(() => {
        console.log('✅ Embedded server stopped');
      });
    }
  }

  public getApp(): express.Application {
    return this.app;
  }

  public getPort(): number {
    return this.port;
  }
}

// Export singleton instance
export const embeddedServer = new EmbeddedServer(3000);
