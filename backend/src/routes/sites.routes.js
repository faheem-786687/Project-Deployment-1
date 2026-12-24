const router=require('express').Router(), db=require('../config/db'), {authenticate,authorize}=require('../middleware/auth'), asyncHandler=require('../utils/asyncHandler');
router.use(authenticate);
router.get('/',asyncHandler(async(req,res)=>{
 const [rows]=await db.query(`SELECT s.*,COUNT(DISTINCT d.id) device_count FROM sites s LEFT JOIN devices d ON d.site_id=s.id GROUP BY s.id ORDER BY s.created_at DESC`);
 res.json({sites:rows});
}));
router.post('/',authorize('admin','operator'),asyncHandler(async(req,res)=>{
 const {name,location,description=''}=req.body;
 if(!name?.trim()||!location?.trim()) return res.status(400).json({message:'Site name and location are required.'});
 const [r]=await db.query('INSERT INTO sites(name,location,description,created_by) VALUES(?,?,?,?)',[name.trim(),location.trim(),description,req.user.id]);
 res.status(201).json({message:'Site created.',id:r.insertId});
}));
router.put('/:id',authorize('admin','operator'),asyncHandler(async(req,res)=>{
 const {name,location,description=''}=req.body;
 if(!name?.trim()||!location?.trim()) return res.status(400).json({message:'Site name and location are required.'});
 const [existing]=await db.query('SELECT id FROM sites WHERE id=?',[req.params.id]);
 if(!existing.length)return res.status(404).json({message:'Site not found.'});
 await db.query('UPDATE sites SET name=?,location=?,description=? WHERE id=?',[name.trim(),location.trim(),description,req.params.id]);
 res.json({message:'Site updated.'});
}));
router.delete('/:id',authorize('admin'),asyncHandler(async(req,res)=>{
 const [r]=await db.query('DELETE FROM sites WHERE id=?',[req.params.id]);
 if(!r.affectedRows)return res.status(404).json({message:'Site not found.'});
 res.json({message:'Site and its devices/readings were deleted.'});
}));
module.exports=router;
