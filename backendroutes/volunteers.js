const express = require('express');
const router = express.Router();
const { db } = require('../firebase');

// GET all volunteers
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('volunteers').get();

    if (snapshot.empty) {
      return res.json({
        volunteers: [
          {
            id: 'v1',
            name: 'Priya Subramaniam',
            role: 'Nurse · 6yr exp',
            skills: ['First Aid', 'Nurse', 'Elder Care', 'Medication'],
            location: { lat: 13.1112, lng: 80.2180, zone: 'Perambur' },
            trustScore: 92,
            travelRadiusKm: 10,
            availability: 'Mon, Wed, Sat',
            completionRate: 0.95,
            status: 'active'
          },
          {
            id: 'v2',
            name: 'Lakshmi Devi',
            role: 'Community Cook',
            skills: ['Cooking', 'Nutrition', 'Logistics'],
            location: { lat: 13.1190, lng: 80.2390, zone: 'Vyasarpadi' },
            trustScore: 94,
            travelRadiusKm: 5,
            availability: 'Daily 8am-2pm',
            completionRate: 0.98,
            status: 'active'
          },
          {
            id: 'v3',
            name: 'Dr. Rajan Kumar',
            role: 'General Physician',
            skills: ['Medical', 'Diagnosis', 'Emergency', 'First Aid'],
            location: { lat: 13.1050, lng: 80.2350, zone: 'Vyasarpadi' },
            trustScore: 98,
            travelRadiusKm: 15,
            availability: 'Tue, Thu, Sun',
            completionRate: 0.97,
            status: 'active'
          },
          {
            id: 'v4',
            name: 'Meera Krishnan',
            role: 'Educator · B.Ed',
            skills: ['Tutoring', 'Math', 'Science', 'Mentoring'],
            location: { lat: 13.0850, lng: 80.2100, zone: 'Anna Nagar' },
            trustScore: 85,
            travelRadiusKm: 8,
            availability: 'Mon-Fri PM',
            completionRate: 0.90,
            status: 'active'
          }
        ],
        count: 4,
        source: 'sample'
      });
    }

    const volunteers = snapshot.docs.map(doc => ({
      id: doc.id, ...doc.data()
    }));
    res.json({ volunteers, count: volunteers.length, source: 'firebase' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST register volunteer - saves to Firebase
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, zone, skills, travelRadiusKm } = req.body;

    if (!name || !zone || !skills) {
      return res.status(400).json({ error: 'Name, zone and skills are required' });
    }

    // Calculate initial trust score based on profile completeness
    let trustScore = 50;
    if (email) trustScore += 10;
    if (phone) trustScore += 10;
    if (skills.length >= 3) trustScore += 15;
    if (travelRadiusKm >= 10) trustScore += 10;

    const newVolunteer = {
      name,
      email: email || '',
      phone: phone || '',
      skills: Array.isArray(skills) ? skills : skills.split(','),
      location: {
        zone: zone,
        lat: 13.09,
        lng: 80.27
      },
      travelRadiusKm: travelRadiusKm || 10,
      trustScore,
      completionRate: 0,
      totalAssignments: 0,
      status: 'active',
      joinedAt: new Date().toISOString()
    };

    const docRef = await db.collection('volunteers').add(newVolunteer);

    res.status(201).json({
      success: true,
      volunteer: { id: docRef.id, ...newVolunteer },
      message: '✅ Volunteer registered successfully!'
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;