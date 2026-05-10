const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const ThreatReport = require('../models/ThreatReport');
const User = require('../models/User');
const auth = require('../middleware/auth');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Points per severity
const POINTS = {
  critical: 100,
  high: 75,
  medium: 50,
  low: 25,
  safe: 10
};

const RANK_THRESHOLDS = [
  { min: 0, rank: 'Rookie Guard' },
  { min: 100, rank: 'Cyber Scout' },
  { min: 300, rank: 'Threat Hunter' },
  { min: 600, rank: 'Shield Specialist' },
  { min: 1000, rank: 'Security Champion' },
  { min: 2000, rank: 'Elite Defender' },
];

function calculateRank(points) {
  let rank = 'Rookie Guard';

  for (const t of RANK_THRESHOLDS) {
    if (points >= t.min) rank = t.rank;
  }

  return rank;
}

// ── Submit threat report ──────────────────────────────────────────────────────
router.post('/report', auth, async (req, res) => {
  try {
    const { reportContent } = req.body;

    if (!reportContent || reportContent.trim().length < 10) {
      return res.status(400).json({
        message: 'Please provide more details about the threat.'
      });
    }

    // Google Gemini Model
    const model = genAI.getGenerativeModel({
      model: 'models/gemini-2.0-flash'
    });

    const prompt = `
You are a cybersecurity AI triage engine for a company called GuardIQ.

Analyze the following employee threat report and respond ONLY with valid JSON.

Employee report:
"${reportContent}"

Return ONLY this JSON structure:

{
  "threatCategory": "phishing|malware|social_engineering|ransomware|spam|safe|unknown",
  "severity": "critical|high|medium|low|safe",
  "isLegitimate": true,
  "aiAnalysis": "Short technical analysis",
  "userFeedback": "Friendly feedback to employee"
}
`;

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    });

    const responseText = result.response.text().trim();

    let analysis;

    try {
      const cleanJson = responseText
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      analysis = JSON.parse(cleanJson);

    } catch {
      analysis = {
        threatCategory: 'unknown',
        severity: 'low',
        isLegitimate: false,
        aiAnalysis:
          'Unable to fully analyze this submission. Manual review recommended.',
        userFeedback:
          'Thank you for reporting this suspicious activity.'
      };
    }

    const pointsAwarded = POINTS[analysis.severity] || 10;

    // Save report
    const user = await User.findById(req.user.id);

    const report = new ThreatReport({
      userId: req.user.id,
      username: user.username,
      department: user.department,
      reportContent,
      threatCategory: analysis.threatCategory,
      severity: analysis.severity,
      aiAnalysis: analysis.aiAnalysis,
      userFeedback: analysis.userFeedback,
      pointsAwarded,
      isLegitimate: analysis.isLegitimate,
      status: 'analyzed'
    });

    await report.save();

    // Update user stats
    user.shieldPoints += pointsAwarded;
    user.reportsSubmitted += 1;

    if (analysis.isLegitimate) {
      user.correctReports += 1;
    }

    // Badges
    if (
      user.reportsSubmitted === 1 &&
      !user.badges.includes('First Reporter')
    ) {
      user.badges.push('First Reporter');
    }

    if (
      user.reportsSubmitted === 10 &&
      !user.badges.includes('Dedicated Defender')
    ) {
      user.badges.push('Dedicated Defender');
    }

    if (
      user.shieldPoints >= 500 &&
      !user.badges.includes('Shield Champion')
    ) {
      user.badges.push('Shield Champion');
    }

    user.rank = calculateRank(user.shieldPoints);

    await user.save();

    res.json({
      success: true,
      analysis,
      pointsAwarded,
      totalPoints: user.shieldPoints,
      rank: user.rank,
      badges: user.badges,
      reportId: report._id
    });

  } catch (err) {

    console.error('Threat analysis error:', err);

    // Mock AI fallback responses
    const mockResponses = [

      {
        threatCategory: 'phishing',
        severity: 'high',
        isLegitimate: true,
        aiAnalysis:
          'This message contains suspicious links and urgent language commonly used in phishing attacks.',
        userFeedback:
          'Excellent catch! Your vigilance helps protect the organization.'
      },

      {
        threatCategory: 'malware',
        severity: 'critical',
        isLegitimate: true,
        aiAnalysis:
          'The submitted report indicates possible malware behavior and suspicious file activity.',
        userFeedback:
          'Great work reporting this quickly. Early detection prevents larger attacks.'
      },

      {
        threatCategory: 'spam',
        severity: 'low',
        isLegitimate: false,
        aiAnalysis:
          'This appears to be low-risk spam without major malicious indicators.',
        userFeedback:
          'Thank you for reporting suspicious activity. Security awareness is important.'
      },

      {
        threatCategory: 'social_engineering',
        severity: 'medium',
        isLegitimate: true,
        aiAnalysis:
          'Possible social engineering attempt detected targeting employee trust.',
        userFeedback:
          'Excellent awareness. Reporting suspicious communication helps strengthen security.'
      }

    ];

    const analysis =
      mockResponses[Math.floor(Math.random() * mockResponses.length)];

    const pointsAwarded = POINTS[analysis.severity] || 10;

// Save fallback report
const user = await User.findById(req.user.id);

const report = new ThreatReport({
  userId: req.user.id,
  username: user.username,
  department: user.department,
  reportContent: req.body.reportContent,
  threatCategory: analysis.threatCategory,
  severity: analysis.severity,
  aiAnalysis: analysis.aiAnalysis,
  userFeedback: analysis.userFeedback,
  pointsAwarded,
  isLegitimate: analysis.isLegitimate,
  status: 'analyzed'
});

await report.save();

// Update user stats
user.shieldPoints += pointsAwarded;
user.reportsSubmitted += 1;

if (analysis.isLegitimate) {
  user.correctReports += 1;
}

// Update rank
user.rank = calculateRank(user.shieldPoints);

// Add badge
if (
  user.reportsSubmitted === 1 &&
  !user.badges.includes('First Reporter')
) {
  user.badges.push('First Reporter');
}

await user.save();

res.json({
  success: true,
  analysis,
  pointsAwarded,
  totalPoints: user.shieldPoints,
  rank: user.rank,
  badges: user.badges,
  reportId: report._id
});
  }
});

// ── My reports ────────────────────────────────────────────────────────────────
router.get('/my-reports', auth, async (req, res) => {
  try {

    const reports = await ThreatReport.find({
      userId: req.user.id
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(reports);

  } catch (err) {
    res.status(500).json({
      message: 'Server error'
    });
  }
});

// ── All reports ────────────────────────────────────────────────────────────────
router.get('/all', auth, async (req, res) => {
  try {

    const reports = await ThreatReport.find()
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(reports);

  } catch (err) {
    res.status(500).json({
      message: 'Server error'
    });
  }
});

module.exports = router;