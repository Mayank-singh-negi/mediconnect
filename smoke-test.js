const http = require('http');

const req = http.request({ host: 'localhost', port: Number(process.env.PORT || 3000), path: '/health', method: 'GET' }, (res) => {
  res.resume();
  res.on('end', () => {
    if (res.statusCode !== 200) {
      console.error(`Health check failed (${res.statusCode}).`);
      process.exitCode = 1;
      return;
    }
    console.log('Health check passed.');
  });
});

req.on('error', (err) => {
  console.error('ERROR', err.message);
  process.exit(1);
});

req.end();
