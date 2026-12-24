const router=require('express').Router(), db=require('../config/db'), {authenticate,authorize}=require('../middleware/auth'), asyncHandler=require('../utils/asyncHandler'), {v4:uuid}=require('uuid');
router.use(authenticate);
router.get('/',asyncHandler(async(req,res)=>{
 const [rows]=await db.query(`SELECT d.id,d.site_id,d.name,d.device_type,d.flow_threshold,d.min_pressure,d.status,d.last_seen,d.created_at,s.name site_name FROM devices d JOIN sites s ON s.id=d.site_id ORDER BY d.created_at DESC`);
 res.json({devices:rows});
}));
router.post('/',authorize('admin','operator'),asyncHandler(async(req,res)=>{
 const {siteId,name,deviceType='combined',flowThreshold=30,minPressure=0.5}=req.body;
 if(!siteId||!name?.trim())return res.status(400).json({message:'Select a site and enter a device name.'});
 if(!['flow_meter','pressure_sensor','smart_meter','combined'].includes(deviceType))return res.status(400).json({message:'Invalid device type.'});
 if(!Number.isFinite(Number(flowThreshold))||Number(flowThreshold)<0||!Number.isFinite(Number(minPressure))||Number(minPressure)<0)return res.status(400).json({message:'Alert thresholds must be non-negative numbers.'});
 const [siteRows]=await db.query('SELECT id FROM sites WHERE id=?',[siteId]);
 if(!siteRows.length)return res.status(404).json({message:'Monitoring site not found.'});
 const key=uuid();
 const [r]=await db.query('INSERT INTO devices(site_id,name,device_key,device_type,flow_threshold,min_pressure) VALUES(?,?,?,?,?,?)',[siteId,name.trim(),key,deviceType,flowThreshold,minPressure]);
 res.status(201).json({message:'Device registered. Copy its API key now; it is shown only in this response.',device:{id:r.insertId,deviceKey:key}});
}));
router.put('/:id',authorize('admin','operator'),asyncHandler(async(req,res)=>{
 const {name,status,flowThreshold,minPressure,siteId,deviceType}=req.body;
 if(!name?.trim()||!['active','maintenance','inactive'].includes(status)||!['flow_meter','pressure_sensor','smart_meter','combined'].includes(deviceType)||!Number.isFinite(Number(flowThreshold))||Number(flowThreshold)<0||!Number.isFinite(Number(minPressure))||Number(minPressure)<0) return res.status(400).json({message:'Enter a valid name, device type, status and non-negative alert thresholds.'});
 const [existing]=await db.query('SELECT id FROM devices WHERE id=?',[req.params.id]);
 if(!existing.length)return res.status(404).json({message:'Device not found.'});
 if(siteId){const [siteRows]=await db.query('SELECT id FROM sites WHERE id=?',[siteId]);if(!siteRows.length)return res.status(404).json({message:'Monitoring site not found.'});}
 await db.query('UPDATE devices SET site_id=COALESCE(?,site_id),name=?,device_type=?,status=?,flow_threshold=?,min_pressure=? WHERE id=?',[siteId||null,name.trim(),deviceType,status,Number(flowThreshold),Number(minPressure),req.params.id]);
 res.json({message:'Device updated.'});
}));
router.delete('/:id',authorize('admin'),asyncHandler(async(req,res)=>{
 const [r]=await db.query('DELETE FROM devices WHERE id=?',[req.params.id]);
 if(!r.affectedRows)return res.status(404).json({message:'Device not found.'});
 res.json({message:'Device and associated readings were deleted.'});
}));
module.exports=router;
