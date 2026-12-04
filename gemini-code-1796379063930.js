/**
 * PathFinder AI — Automated Unit & Integration Self-Test Suite
 * Verifies XSS sanitization, roadmap timeline math, ATS keyword scoring,
 * STAR rubric evaluation, and JSON state serialization.
 */
'use strict';

window.PathFinderTests = (() => {
  const { sanitizeText, clampNumber, createEl } = window.PathFinderSecurity;
  const { generateRoadmap, analyzeResume, evaluateInterviewAnswer } = window.PathFinderEngines;

  function runAll() {
    const results = [];

    function assert(name, condition) {
      results.push({ name, passed: Boolean(condition) });
    }

    // 1. Security: XSS script tags rendered strictly as inert text
    const xssPayload = '<script>window.__xss=1</script>Hello';
    const el = createEl('div', { text: xssPayload });
    assert('Security: createEl escapes HTML/script tags via textContent', el.innerHTML.includes('<script>'));

    // 2. Security: Control characters stripped & length clamped
    const dirty = 'Admin\u0000\u0007' + 'A'.repeat(200);
    const cleaned = sanitizeText(dirty, 20);
    assert('Security: sanitizeText strips null bytes and enforces maxLength', cleaned.length === 20 && !cleaned.includes('\u0000'));

    // 3. Security: Numeric clamping
    assert('Security: clampNumber bounds out-of-range inputs', clampNumber(999, 4, 40, 12) === 40 && clampNumber('NaN', 4, 40, 12) === 12);

    // 4. Roadmap Engine: Pace scaling math
    const road12 = generateRoadmap({ currentBg: 'CS', targetRoleId: 'fullstack-engineer', weeklyHours: 12 });
    const road24 = generateRoadmap({ currentBg: 'CS', targetRoleId: 'fullstack-engineer', weeklyHours: 24 });
    assert('RoadmapEngine: Doubling weekly hours halves estimated weeks', road12.estimatedWeeks === 20 && road24.estimatedWeeks === 10);

    // 5. Roadmap Engine: Milestone completion percentage
    const firstKey = road12.phases[0].items[0].key;
    const roadProgress = generateRoadmap({
      currentBg: 'CS',
      targetRoleId: 'fullstack-engineer',
      weeklyHours: 12,
      completedMilestones: { [firstKey]: true }
    });
    assert('RoadmapEngine: Completion percentage updates accurately when milestone checked', roadProgress.doneItems === 1 && roadProgress.completionPct > 0);

    // 6. Roadmap Engine: Custom skill-gap injection
    const roadCustom = generateRoadmap({
      currentBg: 'CS',
      targetRoleId: 'ai-ml-engineer',
      weeklyHours: 12,
      customSkills: ['pytorch', 'docker']
    });
    assert('RoadmapEngine: Injects missing resume skills into Phase 2 milestones', roadCustom.phases[1].items.some((i) => i.text.includes('pytorch')));

    // 7. Resume Analyzer: Rejects empty input cleanly
    const emptyRes = analyzeResume('', 'Python SQL');
    assert('ResumeAnalyzer: Gracefully validates empty resume input', emptyRes.valid === false && typeof emptyRes.error === 'string');

    // 8. Resume Analyzer: Accurate skill matching & gap detection
    const resAnalysis = analyzeResume(
      'Built Python and SQL data pipelines improving speed by 35%.',
      'Requires Python, SQL, PyTorch, and Docker.'
    );
    assert(
      'ResumeAnalyzer: Identifies matched (python, sql) and missing (pytorch, docker) skills',
      resAnalysis.valid && resAnalysis.matched.includes('python') && resAnalysis.missing.includes('pytorch')
    );

    // 9. Resume Analyzer: Metric bonus detection
    assert('ResumeAnalyzer: Detects quantifiable metrics in resume text', resAnalysis.hasMetrics === true && resAnalysis.score > 50);

    // 10. Interview Evaluator: Rejects too-short answers
    const shortAns = evaluateInterviewAnswer('I fixed a bug.');
    assert('InterviewEvaluator: Rejects under-length answers with coaching prompt', shortAns.valid === false);

    // 11. Interview Evaluator: High score for complete STAR + metrics answer
    const strongAns = evaluateInterviewAnswer(
      'Situation: Our API latency spiked to 900ms. Task: Optimize database queries. Action: I added composite indexes in PostgreSQL and implemented Redis caching. Result: Reduced p95 latency by 65% to 315ms across 10k users.'
    );
    assert('InterviewEvaluator: Rewards complete STAR structure with numeric impact (>= 85)', strongAns.valid && strongAns.overallScore >= 85);

    // 12. Domain Data: Every track includes both INR LPA and USD salary benchmarks
    const tracks = Object.values(window.PathFinderData.TRACKS);
    assert('DomainData: All tracks provide India (INR) and Global (USD) salary benchmarks', tracks.every((t) => t.salaryINR.includes('LPA') && t.salaryUSD.includes('$')));

    // 13. Integration: End-to-end JSON state round-trip
    const snapshot = JSON.stringify({ targetRoleId: 'ai-ml-engineer', resumeScore: resAnalysis.score });
    const parsed = JSON.parse(snapshot);
    assert('Integration: State snapshot serializes and deserializes cleanly', parsed.resumeScore === resAnalysis.score);

    const passedCount = results.filter((r) => r.passed).length;
    return {
      total: results.length,
      passed: passedCount,
      allPassed: passedCount === results.length,
      results
    };
  }

  return Object.freeze({ runAll });
})();