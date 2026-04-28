const express = require('express');
const router = express.Router();

// Calculate distance between two coordinates (km)
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// All volunteers data
const volunteers = [
  {
    id: 'v1',
    name: 'Priya Subramaniam',
    role: 'Nurse · 6yr exp',
    skills: ['First Aid', 'Nurse', 'Elder Care', 'Medication'],
    location: { lat: 13.1112, lng: 80.2180, zone: 'Perambur' },
    trustScore: 92,
    travelRadiusKm: 10,
    availability: 'Mon, Wed, Sat',
    completionRate: 0.95
  },
  {
    id: 'v2',
    name: 'Lakshmi Devi',
    role: 'Community Cook',
    skills: ['Cooking', 'Nutrition', 'Logistics', 'Food Prep'],
    location: { lat: 13.1190, lng: 80.2390, zone: 'Vyasarpadi' },
    trustScore: 94,
    travelRadiusKm: 5,
    availability: 'Daily 8am-2pm',
    completionRate: 0.98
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
    completionRate: 0.97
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
    completionRate: 0.90
  },
  {
    id: 'v5',
    name: 'Arjun Pandey',
    role: 'Social Worker',
    skills: ['Counselling', 'Trauma', 'Support', 'Mental Health'],
    location: { lat: 13.0100, lng: 80.2570, zone: 'Adyar' },
    trustScore: 88,
    travelRadiusKm: 12,
    availability: 'Flexible',
    completionRate: 0.88
  }
];

// POST /api/matching/find
router.post('/find', (req, res) => {
  const { needLocation, requiredSkills, urgencyScore } = req.body;

  const scored = volunteers.map(vol => {
    // 1. Skill score (40%)
    const matchedSkills = requiredSkills.filter(s =>
      vol.skills.map(sk => sk.toLowerCase()).includes(s.toLowerCase())
    );
    const skillScore = matchedSkills.length / Math.max(requiredSkills.length, 1);

    // 2. Geo score (25%)
    const dist = haversineDistance(
      needLocation.lat, needLocation.lng,
      vol.location.lat, vol.location.lng
    );
    const geoScore = dist > vol.travelRadiusKm ? 0 : Math.exp(-0.035 * dist);

    // 3. Trust score (20%)
    const trustScore = vol.trustScore / 100;

    // 4. Performance score (15%)
    const perfScore = vol.completionRate;

    // Weighted total
    const total = (
      skillScore   * 0.40 +
      geoScore     * 0.25 +
      trustScore   * 0.20 +
      perfScore    * 0.15
    );

    return {
      ...vol,
      matchScore: Math.round(total * 100),
      distanceKm: Math.round(dist * 10) / 10,
      matchedSkills,
      scoreBreakdown: {
        skill:   Math.round(skillScore * 100),
        geo:     Math.round(geoScore * 100),
        trust:   Math.round(trustScore * 100),
        perf:    Math.round(perfScore * 100)
      }
    };
  });

  // Sort by score, return top matches
  const matches = scored
    .filter(v => v.matchScore > 20)
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json({
    matches,
    count: matches.length,
    algorithm: 'weighted-multi-factor-v1'
  });
});

module.exports = router;
