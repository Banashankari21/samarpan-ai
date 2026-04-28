const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { db } = require('../firebase');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// GET all needs from Firebase
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('needs').orderBy('createdAt', 'desc').get();

    // If no data in Firebase yet, return sample data
    if (snapshot.empty) {
      return res.json({
        needs: [
          {
            id: '1',
            title: 'Medical help for elderly woman',
            description: '78yr, needs physiotherapy after surgery',
            category: 'Medical',
            urgencyScore: 9.2,
            skillsRequired: ['Nurse', 'First Aid', 'Elder Care'],
            location: { lat: 13.1067, lng: 80.2206, zone: 'Perambur' },
            status: 'open',
            createdAt: new Date().toISOString()
          },
          {
            id: '2',
            title: 'Daily meals for 12 migrant families',
            description: 'Displaced families need food support',
            category: 'Food',
            urgencyScore: 7.8,
            skillsRequired: ['Cooking', 'Nutrition', 'Logistics'],
            location: { lat: 13.1200, lng: 80.2400, zone: 'Vyasarpadi' },
            status: 'open',
            createdAt: new Date().toISOString()
          },
          {
            id: '3',
            title: 'Emergency shelter for flood family',
            description: 'Family of 5 displaced by floods',
            category: 'Shelter',
            urgencyScore: 9.7,
            skillsRequired: ['Logistics', 'Construction'],
            location: { lat: 13.0900, lng: 80.2800, zone: 'Tondiarpet' },
            status: 'open',
            createdAt: new Date().toISOString()
          }
        ],
        count: 3,
        source: 'sample'
      });
    }

    const needs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ needs, count: needs.length, source: 'firebase' });

  } catch (err) {
    console.error('Firebase error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST a new need - Gemini AI + save to Firebase
router.post('/', async (req, res) => {
  try {
    const { title, description, zone, category } = req.body;

    let urgencyScore = 7;
    let skillsRequired = ['General Support'];
    let summary = description;
    let aiCategory = category;
    let aiClassified = false;

    // Step 1: Gemini AI Classification
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
      const prompt = `You are an AI for a community resource platform in India.
Analyze this community need and respond ONLY with valid JSON, no extra text.

Title: "${title}"
Description: "${description}"

Return this exact JSON:
{
  "category": "Medical or Food or Shelter or Education or MentalHealth or Legal",
  "urgencyScore": a number from 1 to 10,
  "skillsRequired": ["skill1", "skill2", "skill3"],
  "summary": "one sentence summary"
}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().replace(/```json|```/g, '').trim();
      const aiResult = JSON.parse(text);

      urgencyScore = aiResult.urgencyScore;
      skillsRequired = aiResult.skillsRequired;
      summary = aiResult.summary;
      aiCategory = aiResult.category;
      aiClassified = true;

    } catch (aiError) {
      console.log('Gemini error, using defaults:', aiError.message);
    }

    // Step 2: Save to Firebase
    const newNeed = {
      title,
      description,
      category: aiCategory,
      urgencyScore,
      skillsRequired,
      summary,
      location: { zone: zone, lat: 13.09, lng: 80.27 },
      status: 'open',
      aiClassified,
      createdAt: new Date().toISOString()
    };

    const docRef = await db.collection('needs').add(newNeed);

    res.status(201).json({
      success: true,
      need: { id: docRef.id, ...newNeed },
      message: aiClassified
        ? '✅ Classified by Gemini AI and saved to Firebase!'
        : '✅ Saved to Firebase (AI unavailable)'
    });

  } catch (err) {
    console.error('Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;