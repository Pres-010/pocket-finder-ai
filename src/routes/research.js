import {Router} from 'express';
import {z} from 'zod';
import {discover} from '../services/research.js';
import {validateResearchInput} from '../services/inputGuard.js';
import {store} from '../services/store.js';

const router=Router();
const schema=z.object({
  market:z.string().min(3).max(200),
  location:z.string().max(100).optional(),
  targetCustomer:z.string().max(150).optional(),
  skills:z.string().max(300).optional(),
  budget:z.string().max(100).optional(),
  productType:z.string().max(100).optional(),
  priceRange:z.string().max(100).optional()
});

router.post('/',async(req,res,next)=>{
  try{
    const input=schema.parse(req.body);
    const guard=validateResearchInput(input);
    if(guard.status!=='ok') return res.status(guard.status==='out_of_scope'?422:400).json(guard);
    const {opportunities,researchMeta}=await discover(input);
    opportunities.forEach(o=>store.opportunities.set(o.id,o));
    res.json({
      researchId:`research-${Date.now()}`,
      opportunities,
      researchMeta,
      evidenceStatus:researchMeta.provider==='mock'?'Demo mode':'Live research'
    });
  }catch(e){next(e)}
});

export default router;
