const router=require('express').Router(),db=require('../config/db'),{authenticate}=require('../middleware/auth'),asyncHandler=require('../utils/asyncHandler');
router.use(authenticate);
router.get('/summary',asyncHandler(async(req,res)=>{
 const [[sites]]=await db.query('SELECT COUNT(*) total FROM sites');
 const [[devices]]=await db.query("SELECT COUNT(*) total, SUM(status='active') active FROM devices");
 const [[alerts]]=await db.query("SELECT COUNT(*) total, SUM(status='open') open_count, SUM(severity IN ('high','critical') AND status<>'resolved') high_count FROM alerts");
 const [[usage]]=await db.query("SELECT COALESCE(SUM(device_litres),0) litres_today FROM (SELECT GREATEST(MAX(total_litres)-MIN(total_litres),0) device_litres FROM readings WHERE DATE(recorded_at)=CURDATE() AND total_litres IS NOT NULL GROUP BY device_id) daily_devices");
 const [recent]=await db.query(`SELECT r.id,r.flow_rate,r.pressure,r.total_litres,r.recorded_at,d.name device_name,s.name site_name FROM readings r JOIN devices d ON d.id=r.device_id JOIN sites s ON s.id=d.site_id ORDER BY r.recorded_at DESC LIMIT 8`);
 const [trend]=await db.query(`SELECT DATE_FORMAT(day,'%Y-%m-%d') day,ROUND(SUM(device_litres),2) litres FROM (SELECT DATE(recorded_at) day,device_id,GREATEST(MAX(total_litres)-MIN(total_litres),0) device_litres FROM readings WHERE recorded_at>=DATE_SUB(CURDATE(),INTERVAL 6 DAY) AND total_litres IS NOT NULL GROUP BY DATE(recorded_at),device_id) daily_devices GROUP BY day ORDER BY day`);
 res.json({summary:{sites:Number(sites.total),devices:Number(devices.total),activeDevices:Number(devices.active||0),openAlerts:Number(alerts.open_count||0),highAlerts:Number(alerts.high_count||0),todayLitres:Number(usage.litres_today||0)},recent,trend});
}));
router.get('/readings',asyncHandler(async(req,res)=>{
 const {from,to,deviceId,page=1,limit=20}=req.query;const p=[],w=[];
 if(from){w.push('r.recorded_at>=?');p.push(from);}
 if(to){w.push('r.recorded_at<DATE_ADD(?, INTERVAL 1 DAY)');p.push(to);}
 if(deviceId){w.push('r.device_id=?');p.push(deviceId);}
 const clause=w.length?'WHERE '+w.join(' AND '):'', lim=Math.min(100,Math.max(1,Number(limit)||20)), off=(Math.max(1,Number(page)||1)-1)*lim;
 const [[count]]=await db.query(`SELECT COUNT(*) total FROM readings r ${clause}`,p);
 const [rows]=await db.query(`SELECT r.*,d.name device_name,s.name site_name FROM readings r JOIN devices d ON d.id=r.device_id JOIN sites s ON s.id=d.site_id ${clause} ORDER BY r.recorded_at DESC LIMIT ? OFFSET ?`,[...p,lim,off]);
 res.json({readings:rows,total:Number(count.total),page:Number(page),pages:Math.ceil(Number(count.total)/lim)});
}));
module.exports=router;
