import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import researchRouter from './routes/research.js';
import opportunitiesRouter from './routes/opportunities.js';
import productsRouter from './routes/products.js';
import promptsRouter from './routes/prompts.js';

const app = express();
app.set('trust proxy', 1);
const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json({ limit: '2mb' }));
app.use((req, res, next) => {
  console.log('REQUEST:', req.method, req.path);
  console.log('BODY SIZE:', JSON.stringify(req.body || {}).length);
  next();
});
app.use(rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (_req,res)=>res.json({ok:true, demoMode:process.env.DEMO_MODE==='true'}));
app.use('/api/research', researchRouter);
app.use('/api/opportunities', opportunitiesRouter);
app.use('/api/products', productsRouter);
app.use('/api/prompts', promptsRouter);
app.use((err,_req,res,_next)=>{ console.error(err); res.status(err.status||500).json({error:'Something went wrong.'}); });
const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log(`PocketFinder API running on http://localhost:${port}`));
