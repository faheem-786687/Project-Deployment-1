const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const config = require('../config/env');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

function tokenFor(user) {
  return jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}
router.post('/register',
  body('name').trim().isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must contain at least 8 characters.'),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { name, email, password } = req.body;
    const [existing] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });
    const [count] = await db.query('SELECT COUNT(*) AS total FROM users');
    const role = Number(count[0].total) === 0 ? 'admin' : 'operator';
    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.query('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)', [name,email,hash,role]);
    const user = { id: result.insertId, name, email, role };
    res.status(201).json({ message: 'Account created.', token: tokenFor(user), user });
  })
);
router.post('/login',
  body('email').isEmail().normalizeEmail(), body('password').notEmpty(),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Enter a valid email and password.' });
    const [rows] = await db.query('SELECT * FROM users WHERE email=?', [req.body.email]);
    if (!rows.length || !(await bcrypt.compare(req.body.password, rows[0].password_hash)))
      return res.status(401).json({ message: 'Incorrect email or password.' });
    const u = rows[0], user = { id:u.id, name:u.name, email:u.email, role:u.role };
    res.json({ message:'Signed in successfully.', token:tokenFor(user), user });
  })
);
router.get('/me', authenticate, asyncHandler(async (req,res) => {
  const [rows] = await db.query('SELECT id,name,email,role,created_at FROM users WHERE id=?',[req.user.id]);
  if (!rows.length) return res.status(404).json({message:'User not found.'});
  res.json({user:rows[0]});
}));
router.put('/profile', authenticate,
  body('name').trim().isLength({min:2,max:100}),
  asyncHandler(async(req,res)=>{
    const errors=validationResult(req); if(!errors.isEmpty()) return res.status(400).json({message:errors.array()[0].msg});
    await db.query('UPDATE users SET name=? WHERE id=?',[req.body.name,req.user.id]);
    res.json({message:'Profile updated.'});
  })
);
router.put('/password', authenticate,
  body('currentPassword').notEmpty(), body('newPassword').isLength({min:8}),
  asyncHandler(async(req,res)=>{
    const [rows]=await db.query('SELECT password_hash FROM users WHERE id=?',[req.user.id]);
    if(!await bcrypt.compare(req.body.currentPassword,rows[0].password_hash)) return res.status(400).json({message:'Current password is incorrect.'});
    await db.query('UPDATE users SET password_hash=? WHERE id=?',[await bcrypt.hash(req.body.newPassword,12),req.user.id]);
    res.json({message:'Password changed. Sign in again on other devices.'});
  })
);
module.exports = router;
