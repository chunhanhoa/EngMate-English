require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const mongoose = require('mongoose');
const fs = require('fs');
const passport = require('./config/passport');
const connectDB = require('./config/db');

console.log(` Server Process ID: ${process.pid}`);

const cleanup = () => {
  console.log(' Shutting down');
};

process.on('SIGINT', () => { cleanup(); process.exit(0); });
process.on('SIGTERM', () => { cleanup(); process.exit(0); });

const app = express();

app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://localhost:5000', 
    'http://127.0.0.1:5500',
    'https://engmate-english.onrender.com'
  ],
  credentials: true,
  maxAge: 86400,
  preflightContinue: false,
  optionsSuccessStatus: 204,
}));
app.use(express.json({ limit: '300kb', type: 'application/json' }));
app.use(express.urlencoded({ extended: false, limit: '300kb' }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'engmate-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000, httpOnly: true },
  name: 'engmate.sid',
}));
app.use(passport.initialize());
app.use(passport.session());

app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/json', express.static(path.join(__dirname, '../frontend/json'), {
  maxAge: '2h',
  setHeaders: (res) => { res.setHeader('Cache-Control', 'public, max-age=7200'); },
}));
app.use('/images', express.static(path.join(__dirname, '../frontend/images'), {
  maxAge: '30d',
  immutable: true,
  setHeaders: (res, p) => { res.setHeader('Cache-Control', 'public, max-age=2592000, immutable'); },
}));


const authRoutes = require('./routes/auth');
const vocabularyRoutes = require('./routes/vocabulary');
const testsRoutes = require('./routes/tests');
const grammarRoutes = require('./routes/grammar');
const uploadRoutes = require('./routes/upload');
const rolesRoutes = require('./routes/roles');
const favoritesRoutes = require('./routes/favorites');
const progressRoutes = require('./routes/progress');
const userStatisticsRoutes = require('./routes/userStatistics');
const exercisesRoutes = require('./routes/exercises');

app.use('/api/auth', authRoutes);
app.use('/api/vocabulary', vocabularyRoutes);
app.use('/api/tests', testsRoutes);
app.use('/api/grammar', grammarRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/user-statistics', userStatisticsRoutes);
app.use('/api/exercises', exercisesRoutes);

app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/images/Logo.png'));
});
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));
app.get(['/', '/home'], (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/home/index.html'));
});
app.get('/vocabulary', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/vocabulary/vocabulary.html'));
});
app.get('/test', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/test/test.html'));
});
app.use('*', (req, res) => {
  res.status(404).sendFile(path.join(__dirname, '../frontend/home/index.html'));
});
app.use((error, req, res, next) => {
  console.error('Error:', error.message);
  res.status(500).json({ message: 'Server error' });
});

const { execSync } = require('child_process');

const forceKillPort = (port) => {
  try {
    if (process.platform === 'win32') {
      try {
        const output = execSync(`netstat -ano | findstr :${port}`).toString();
        const lines = output.split('\n').filter(line => line.trim().length > 0);
        
        lines.forEach(line => {
          if (line.includes('LISTENING')) {
            const parts = line.trim().split(/\s+/);
            const pid = parts[parts.length - 1];
            if (pid && pid !== '0' && pid !== process.pid.toString()) {
              console.log(`🔫 Killing process ${pid} occupying port ${port}`);
              execSync(`taskkill /PID ${pid} /F`);
            }
          }
        });
      } catch (e) {
      }
    } else {
      try {
        execSync(`lsof -i :${port} -t | xargs kill -9`);
      } catch (e) {}
    }
  } catch (e) {
    console.error('Error freeing port:', e.message);
  }
};

const start = async () => {
  const PORT = process.env.PORT || 5000;
  
  forceKillPort(PORT);
  
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
  server.timeout = 30000;
  server.keepAliveTimeout = 5000;
  server.headersTimeout = 6000;
};

start().catch(err => {
  console.error('Failed to start server:', err);
  cleanup();
  process.exit(1);
});
