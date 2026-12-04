/**
 * PathFinder AI — Deterministic Analysis & Scoring Engines
 * 1. RoadmapEngine: Calculates pace-adjusted timelines & completion readiness.
 * 2. ResumeAnalyzerEngine: Extracts skill keywords, computes match score & gaps.
 * 3. InterviewEvaluatorEngine: Scores STAR structure, clarity & quantitative impact.
 */
'use strict';

window.PathFinderEngines = (() => {
  const { TRACKS } = window.PathFinderData;
  const { sanitizeText, clampNumber } = window.PathFinderSecurity;

  // 1. ROADMAP ENGINE
  function generateRoadmap({ currentBg, targetRoleId, weeklyHours, completedMilestones = {}, customSkills = [] }) {
    const track = TRACKS[targetRoleId] || TRACKS['ai-ml-engineer'];
    const safeBg = sanitizeText(currentBg, 100) || 'Motivated Learner';
    const hours = clampNumber(weeklyHours, 4, 40, 12);

    // Baseline assumes 12 hrs/week; scale weeks inversely with commitment
    const paceFactor = 12 / hours;
    const estimatedWeeks = Math.max(6, Math.round(track.baseWeeks * paceFactor));

    const phases = track.phases.map((phase) => {
      const milestones = [...phase.milestones];
      // Append custom skill-gap milestones to Phase 2 if imported from Resume Analyzer
      if (phase.id === 'p2' && Array.isArray(customSkills) && customSkills.length > 0) {
        customSkills.forEach((skill) => {
          const cleanSkill = sanitizeText(skill, 40);
          if (cleanSkill) {
            milestones.push(`Skill-Gap Bridge: Build a practical mini-project using ${cleanSkill}`);
          }
        });
      }

      const items = milestones.map((text, idx) => {
        const key = `${track.id}:${phase.id}:${idx}`;
        return {
          key,
          text,
          done: Boolean(completedMilestones[key])
        };
      });

      return {
        ...phase,
        items
      };
    });

    const totalItems = phases.reduce((acc, p) => acc + p.items.length, 0);
    const doneItems = phases.reduce((acc, p) => acc + p.items.filter((i) => i.done).length, 0);
    const completionPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

    return {
      trackId: track.id,
      trackTitle: track.title,
      currentBg: safeBg,
      weeklyHours: hours,
      estimatedWeeks,
      salaryINR: track.salaryINR,
      salaryUSD: track.salaryUSD,
      phases,
      totalItems,
      doneItems,
      completionPct
    };
  }

  // 2. ATS RESUME & SKILL GAP ENGINE
  const SKILL_LEXICON = [
    'python', 'java', 'c++', 'c', 'javascript', 'typescript', 'react', 'node.js',
    'sql', 'postgresql', 'mongodb', 'pytorch', 'tensorflow', 'transformers', 'rag',
    'llm', 'fastapi', 'docker', 'kubernetes', 'aws', 'terraform', 'git', 'github actions',
    'ci/cd', 'linux', 'excel', 'power bi', 'tableau', 'statistics', 'a/b testing',
    'rest api', 'html5', 'css3', 'evaluation', 'monitoring', 'redis'
  ];

  function extractSkills(text) {
    const lower = ` ${sanitizeText(text, 5000).toLowerCase()} `;
    return SKILL_LEXICON.filter((skill) => {
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, 'i');
      return regex.test(lower);
    });
  }

  function analyzeResume(resumeText, jdText) {
    const cleanResume = sanitizeText(resumeText, 5000);
    const cleanJd = sanitizeText(jdText, 5000);

    if (!cleanResume || !cleanJd) {
      return {
        valid: false,
        error: 'Please provide both your resume text and a target job description.'
      };
    }

    const resumeSkills = extractSkills(cleanResume);
    const jdSkills = extractSkills(cleanJd);

    // Fallback keyword tokens if JD uses non-lexicon terms
    const targetKeywords = jdSkills.length > 0 ? jdSkills : ['python', 'sql', 'git', 'api', 'testing'];
    const resumeSet = new Set(resumeSkills);

    const matched = targetKeywords.filter((kw) => resumeSet.has(kw));
    const missing = targetKeywords.filter((kw) => !resumeSet.has(kw));

    const hasMetrics = /\b\d+(\.\d+)?\s*(%|ms|x|users|k|lpa|hours|days)\b/i.test(cleanResume);
    const baseRatio = targetKeywords.length > 0 ? matched.length / targetKeywords.length : 0;
    const metricBonus = hasMetrics ? 8 : 0;
    const score = Math.min(100, Math.round(baseRatio * 92 + metricBonus));

    const recommendations = [];
    if (missing.length > 0) {
      recommendations.push(`Add hands-on project evidence for missing keywords: ${missing.slice(0, 5).join(', ')}.`);
    }
    if (!hasMetrics) {
      recommendations.push('Include measurable outcomes (e.g., "reduced load time by 40%" or "tested on 500+ records").');
    }
    if (cleanResume.split(/\s+/).length < 40) {
      recommendations.push('Expand project bullet points with action verbs (Built, Designed, Evaluated, Deployed).');
    }
    if (recommendations.length === 0) {
      recommendations.push('Strong ATS keyword alignment and quantifiable evidence. Ready for targeted applications.');
    }

    return {
      valid: true,
      score,
      matched,
      missing,
      hasMetrics,
      recommendations
    };
  }

  // 3. STAR INTERVIEW EVALUATOR ENGINE
  function evaluateInterviewAnswer(answerText) {
    const clean = sanitizeText(answerText, 4000);
    if (clean.split(/\s+/).filter(Boolean).length < 12) {
      return {
        valid: false,
        error: 'Please write at least 12 words describing the situation, your actions, and the result.'
      };
    }

    const lower = clean.toLowerCase();
    const wordCount = clean.split(/\s+/).filter(Boolean).length;

    // STAR component detection
    const hasSituationTask = /(situation|context|when i|while working|our team|project|task|goal|problem|challenge)/i.test(lower);
    const hasAction = /(action|i built|i implemented|i designed|i wrote|i refactored|i analyzed|i tested|i created)/i.test(lower);
    const hasResult = /(result|outcome|impact|reduced|increased|improved|saved|achieved|delivered)/i.test(lower);
    const hasNumbers = /\b\d+(\.\d+)?\s*(%|ms|s|seconds|minutes|x|users|queries|records|hours)?\b/.test(lower);

    const starScore =
      (hasSituationTask ? 34 : 10) +
      (hasAction ? 33 : 10) +
      (hasResult ? 33 : 10);

    const impactScore = hasNumbers ? 92 : hasResult ? 62 : 35;
    const clarityScore = wordCount >= 35 && wordCount <= 220 ? 94 : wordCount >= 20 ? 75 : 55;

    const overallScore = Math.round(starScore * 0.4 + impactScore * 0.35 + clarityScore * 0.25);

    const tips = [];
    if (!hasSituationTask) tips.push('Set clear context first (Situation/Task): what was broken or needed?');
    if (!hasAction) tips.push('Use first-person ownership ("I designed...", "I implemented...") to highlight your direct contribution.');
    if (!hasResult || !hasNumbers) tips.push('Quantify the Result with numbers (latency saved, accuracy %, users impacted, or hours reduced).');
    if (tips.length === 0) tips.push('Well-structured STAR response with clear ownership and measurable impact.');

    return {
      valid: true,
      overallScore,
      starScore,
      impactScore,
      clarityScore,
      tips
    };
  }

  return Object.freeze({
    generateRoadmap,
    analyzeResume,
    evaluateInterviewAnswer
  });
})();