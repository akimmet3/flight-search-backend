// Amadeus Flight Search API Proxy Server
// This server handles API requests to Amadeus and bypasses CORS restrictions

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all origins (you can restrict this to your domain later)
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'Amadeus Proxy Server Running', version: '1.0' });
});

// Authenticate with Amadeus and get access token
app.post('/api/auth', async (req, res) => {
  try {
    const { apiKey, apiSecret } = req.body;

    if (!apiKey || !apiSecret) {
      return res.status(400).json({ error: 'API key and secret are required' });
    }

    const response = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=client_credentials&client_id=${apiKey}&client_secret=${apiSecret}`,
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: 'Authentication failed', 
        details: data 
      });
    }

    res.json(data);
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Server error during authentication' });
  }
});

// Search for flight offers
app.post('/api/flights/search', async (req, res) => {
  try {
    const { token, params } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Access token is required' });
    }

    const queryString = new URLSearchParams(params).toString();
    const url = `https://test.api.amadeus.com/v2/shopping/flight-offers?${queryString}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: 'Flight search failed', 
        details: data 
      });
    }

    res.json(data);
  } catch (error) {
    console.error('Flight search error:', error);
    res.status(500).json({ error: 'Server error during flight search' });
  }
});

app.listen(PORT, () => {
  console.log(`✈️  Amadeus Proxy Server running on port ${PORT}`);
  console.log(`🌍 Ready to handle flight search requests`);
});
