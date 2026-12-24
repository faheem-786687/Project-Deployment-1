const router=require('express').Router(),db=require('../config/db'),{authenticate,authorize}=require('../middleware/auth'),asyncHandler=require('../utils/asyncHandler');
router.use(authenticate);
router.get('/',asyncHandler(async(req,res)=>{
 const status=req.query.status, params=[]; let where='';
 if(status&&['open','acknowledged','resolved'].includes(status)){where='WHERE a.status=?';params.push(status);}
 const [rows]=await db.query(`SELECT a.*,d.name device_name,s.name site_name FROM alerts a JOIN devices d ON d.id=a.device_id JOIN sites s ON s.id=d.site_id ${where} ORDER BY a.created_at DESC LIMIT 250`,params);
 res.json({alerts:rows});
}));
router.patch('/:id/status',authorize('admin','operator'),asyncHandler(async(req,res)=>{
 const {status}=req.body;if(!['acknowledged','resolved','open'].includes(status))return res.status(400).json({message:'Invalid alert status.'});
 const [existing]=await db.query('SELECT id FROM alerts WHERE id=?',[req.params.id]);
 if(!existing.length)return res.status(404).json({message:'Alert not found.'});
 await db.query("UPDATE alerts SET status=?,acknowledged_at=IF(?='acknowledged',NOW(),acknowledged_at),resolved_at=IF(?='resolved',NOW(),resolved_at) WHERE id=?",[status,status,status,req.params.id]);
 res.json({message:`Alert ${status}.`});
}));
router.post('/',authorize('admin','operator'),asyncHandler(async(req,res)=>{
 const {deviceId,severity='medium',message}=req.body;
 if(!deviceId||!message?.trim())return res.status(400).json({message:'Device and message are required.'});
 if(!['low','medium','high','critical'].includes(severity))return res.status(400).json({message:'Invalid alert severity.'});
 const [r]=await db.query("INSERT INTO alerts(device_id,severity,alert_type,message) VALUES(?,?,'manual',?)",[deviceId,severity,message.trim()]);
 res.status(201).json({message:'Manual alert created.',id:r.insertId});
}));
module.exports=router;
