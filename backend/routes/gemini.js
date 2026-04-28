const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const context = `You are Samarpan AI, an intelligent assistant for NGOs in India.
Current data: 3 critical needs, 4 volunteers active.
Locations: Perambur (medical urgency 9.2), Tondiarpet (shelter urgency 9.7), Vyasarpadi (food urgency 7.8).
Top volunteers: Dr. Rajan Kumar (trust 98, medical), Priya Subramaniam (trust 92, nurse).
Give short, bullet-pointed, actionable answers.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
    const result = await model.generateContent(`${context}\n\nQuestion: ${message}`);
    res.json({ success: true, response: result.response.text() });

  } catch (err) {
    const msg = req.body.message?.toLowerCase() || '';
    let response = '🤖 3 needs need attention. Tondiarpet flood shelter is most critical (9.7/10). Use Matching page to assign volunteers.';
    if (msg.includes('allocate') || msg.includes('where') || msg.includes('send'))
      response = '🎯 **Recommended Allocation:**\n\n• Dr. Rajan Kumar → Tondiarpet (flood shelter, urgency 9.7)\n• Priya Subramaniam → Perambur (elderly care, urgency 9.2)\n• Lakshmi Devi → Vyasarpadi (food for 12 families, urgency 7.8)\n\n📊 This covers all critical needs with 91% match accuracy.';
    else if (msg.includes('volunteer'))
      response = '👥 **Best Volunteers:**\n\n• Dr. Rajan Kumar — Trust 98/100, Medical, 15km\n• Lakshmi Devi — Trust 94/100, Cooking, 5km\n• Priya Subramaniam — Trust 92/100, Nurse, 10km';
    else if (msg.includes('urgent') || msg.includes('critical'))
      response = '🚨 **Most Urgent Needs:**\n\n• 🔴 Flood family shelter — Tondiarpet (9.7/10)\n• 🔴 Elderly medical care — Perambur (9.2/10)\n• 🟠 Food for 12 families — Vyasarpadi (7.8/10)\n\n⚡ 2 critical cases need immediate attention!';
    else if (msg.includes('response time') || msg.includes('reduce'))
      response = '⚡ **To Reduce Response Time:**\n\n• Pre-assign volunteers to zones (saves 40% time)\n• Enable SMS alerts for critical needs\n• Keep Dr. Kumar on standby for medical emergencies\n• Target: reduce avg response from 2.3h → 1.4h';
    res.json({ success: true, response, fallback: true });
  }
});

module.exports = router;
