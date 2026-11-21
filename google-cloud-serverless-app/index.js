const express = require('express');
const app = express();

const port = parseInt(process.env.PORT) || 8080;

app.get('/', (req, res) => {
  res.json({
    message: 'Hello from Google Cloud Run!',
    status: 'running',
    deployed_via: 'Antigravity MCP Agent',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
