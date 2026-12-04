/**
 * PathFinder AI — Application Controller, State Persistence & Accessible UI Renderer
 */
'use strict';

(() => {
  const STORAGE_KEY = 'pathfinder_ai_state_v2';
  const { TRACKS, SAMPLE_RESUME } = window.PathFinderData;
  const { createEl, clearNode, sanitizeText } = window.PathFinderSecurity;
  const { generateRoadmap, analyzeResume, evaluateInterviewAnswer } = window.PathFinderEngines;
  const { runAll } = window.PathFinderTests;

  const defaultState = {
    currentBg: '1st Year B.Tech CSE Student',
    targetRoleId: 'ai-ml-engineer',
    weeklyHours: 12,
    completedMilestones: {},
    customSkills: [],
    resumeText: '',
    jdText: '',
    lastResumeResult: null,
    interviewRoleId: 'ai-ml-engineer',
    questionIndex: 0,
    lastInterviewResult: null,
    activeFilter: 'all'
  };

  let state = loadState();
  let timerSeconds = 0;
  let timerInterval = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return { ...defaultState, ...parsed };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function announce(message) {
    const live = document.getElementById('sr-announcer');
    if (live) live.textContent = message;
  }

  // Populate Track Select Dropdowns
  function populateRoleSelects() {
    const roadmapSelect = document.getElementById('select-target-role');
    const interviewSelect = document.getElementById('select-interview-role');
    [roadmapSelect, interviewSelect].forEach((sel) => {
      clearNode(sel);
      Object.values(TRACKS).forEach((track) => {
        const opt = createEl('option', {
          text: track.title,
          attrs: { value: track.id }
        });
        sel.appendChild(opt);
      });
    });
    roadmapSelect.value = state.targetRoleId;
    interviewSelect.value = state.interviewRoleId;
  }

  // Render Overall Career Readiness Index
  function renderReadiness(roadmapData) {
    const roadmapPct = roadmapData.completionPct;
    const resumePct = state.lastResumeResult ? state.lastResumeResult.score : 0;
    const interviewPct = state.lastInterviewResult ? state.lastInterviewResult.overallScore : 0;

    const overall = Math.round(roadmapPct * 0.4 + resumePct * 0.35 + interviewPct * 0.25);

    document.getElementById('overall-readiness-score').textContent = `${overall}%`;
    document.getElementById('overall-progress-fill').style.width = `${overall}%`;
    document.getElementById('overall-progress-bar').setAttribute('aria-valuenow', String(overall));

    let label = 'Getting Started';
    if (overall >= 80) label = 'Interview Ready';
    else if (overall >= 50) label = 'Strong Momentum';
    else if (overall >= 20) label = 'Building Foundation';
    document.getElementById('overall-readiness-label').textContent = label;

    document.getElementById('metric-roadmap').textContent = `${roadmapData.doneItems} / ${roadmapData.totalItems} Done (${roadmapPct}%)`;
    document.getElementById('metric-resume').textContent = state.lastResumeResult ? `${resumePct}% Match` : 'Not Evaluated';
    document.getElementById('metric-interview').textContent = state.lastInterviewResult ? `${interviewPct}% STAR Score` : 'Not Evaluated';
  }

  // Render Roadmap Panel
  function renderRoadmap() {
    const roadmap = generateRoadmap({
      currentBg: state.currentBg,
      targetRoleId: state.targetRoleId,
      weeklyHours: state.weeklyHours,
      completedMilestones: state.completedMilestones,
      customSkills: state.customSkills
    });

    const banner = document.getElementById('roadmap-summary-banner');
    clearNode(banner);
    banner.appendChild(
      createEl('strong', { text: `${roadmap.trackTitle} • Est. ${roadmap.estimatedWeeks} Weeks (${roadmap.weeklyHours} hrs/wk)` })
    );
    banner.appendChild(
      createEl('div', {
        text: `Tailored from "${roadmap.currentBg}" | Benchmarks: ${roadmap.salaryINR} (India) • ${roadmap.salaryUSD} (Global)`
      })
    );

    const container = document.getElementById('roadmap-phases-container');
    clearNode(container);

    roadmap.phases.forEach((phase) => {
      const card = createEl('article', { className: 'phase-card' });
      const header = createEl('div', { className: 'phase-card-header' });
      header.appendChild(createEl('h3', { text: phase.title }));
      const doneInPhase = phase.items.filter((i) => i.done).length;
      header.appendChild(createEl('span', { className: 'tag', text: `${doneInPhase}/${phase.items.length} Done` }));
      card.appendChild(header);

      const list = createEl('ul', { className: 'milestone-list' });
      phase.items.forEach((item) => {
        const li = createEl('li', { className: 'milestone-item' });
        const lbl = createEl('label');
        const cb = createEl('input', {
          attrs: {
            type: 'checkbox',
            'data-milestone-key': item.key,
            ...(item.done ? { checked: 'checked' } : {})
          }
        });
        const span = createEl('span', {
          text: item.text,
          className: item.done ? 'milestone-done' : ''
        });
        lbl.appendChild(cb);
        lbl.appendChild(span);
        li.appendChild(lbl);
        list.appendChild(li);
      });

      card.appendChild(list);
      card.appendChild(createEl('p', { className: 'capstone-note', text: `Capstone Build: ${phase.capstone}` }));
      container.appendChild(card);
    });

    renderReadiness(roadmap);
  }

  // Render Resume Analysis Results
  function renderResumeResults(result) {
    const box = document.getElementById('resume-results-container');
    clearNode(box);
    if (!result) return;

    const card = createEl('div', { className: 'analysis-card' });
    if (!result.valid) {
      card.appendChild(createEl('p', { text: result.error }));
      box.appendChild(card);
      return;
    }

    card.appendChild(createEl('h3', { text: `ATS Skill Match Score: ${result.score}%` }));

    card.appendChild(createEl('strong', { text: 'Matched Keywords:' }));
    const matchedGroup = createEl('div', { className: 'pill-group' });
    if (result.matched.length === 0) {
      matchedGroup.appendChild(createEl('span', { text: 'None detected yet' }));
    } else {
      result.matched.forEach((kw) => matchedGroup.appendChild(createEl('span', { className: 'kw-pill kw-matched', text: kw })));
    }
    card.appendChild(matchedGroup);

    card.appendChild(createEl('strong', { text: 'Missing Keywords (Skill Gaps):' }));
    const missingGroup = createEl('div', { className: 'pill-group' });
    if (result.missing.length === 0) {
      missingGroup.appendChild(createEl('span', { className: 'kw-pill kw-matched', text: 'Zero critical gaps detected!' }));
    } else {
      result.missing.forEach((kw) => missingGroup.appendChild(createEl('span', { className: 'kw-pill kw-missing', text: kw })));
    }
    card.appendChild(missingGroup);

    if (result.missing.length > 0) {
      const addBtn = createEl('button', {
        className: 'btn btn-outline btn-sm',
        text: '+ Add Missing Skills to My Roadmap',
        attrs: { type: 'button', id: 'btn-sync-missing-skills' }
      });
      card.appendChild(addBtn);
    }

    const recList = createEl('ul');
    result.recommendations.forEach((rec) => recList.appendChild(createEl('li', { text: rec })));
    card.appendChild(recList);

    box.appendChild(card);
  }

  // Render Interview Question & Feedback
  function renderInterviewQuestion() {
    const track = TRACKS[state.interviewRoleId] || TRACKS['ai-ml-engineer'];
    const qList = track.questions;
    const idx = state.questionIndex % qList.length;
    const currentQ = qList[idx];

    document.getElementById('interview-q-category').textContent = `${track.title} • ${currentQ.category}`;
    document.getElementById('interview-q-title').textContent = currentQ.prompt;
  }

  function renderInterviewFeedback(result) {
    const box = document.getElementById('interview-feedback-container');
    clearNode(box);
    if (!result) return;

    const card = createEl('div', { className: 'analysis-card' });
    if (!result.valid) {
      card.appendChild(createEl('p', { text: result.error }));
      box.appendChild(card);
      return;
    }

    card.appendChild(createEl('h3', { text: `STAR Interview Score: ${result.overallScore}%` }));

    const grid = createEl('div', { className: 'rubric-grid' });
    [
      ['STAR Structure', `${result.starScore}%`],
      ['Quantifiable Impact', `${result.impactScore}%`],
      ['Clarity & Conciseness', `${result.clarityScore}%`]
    ].forEach(([label, val]) => {
      const item = createEl('div', { className: 'rubric-item' });
      item.appendChild(createEl('div', { text: label }));
      item.appendChild(createEl('strong', { text: val }));
      grid.appendChild(item);
    });
    card.appendChild(grid);

    const tipList = createEl('ul');
    result.tips.forEach((t) => tipList.appendChild(createEl('li', { text: t })));
    card.appendChild(tipList);

    const track = TRACKS[state.interviewRoleId] || TRACKS['ai-ml-engineer'];
    const modelAns = track.questions[state.questionIndex % track.questions.length].sampleAnswer;
    card.appendChild(createEl('p', { className: 'capstone-note', text: `High-Scoring STAR Reference: ${modelAns}` }));

    box.appendChild(card);
  }

  // Render Role & Salary Explorer
  function renderExplorer() {
    const grid = document.getElementById('roles-grid');
    clearNode(grid);

    Object.values(TRACKS)
      .filter((t) => state.activeFilter === 'all' || t.category === state.activeFilter)
      .forEach((track) => {
        const card = createEl('article', { className: 'role-card' });

        const top = createEl('div');
        top.appendChild(createEl('span', { className: 'tag', text: track.demand }));
        top.appendChild(createEl('h3', { text: track.title }));

        const salaries = createEl('div', { className: 'salary-row' });
        salaries.appendChild(createEl('span', { className: 'salary-badge', text: `India: ${track.salaryINR}` }));
        salaries.appendChild(createEl('span', { className: 'salary-badge', text: `Global: ${track.salaryUSD}` }));
        top.appendChild(salaries);

        const skills = createEl('p', {
          text: `Core Stack: ${track.coreSkills.slice(0, 6).join(', ')}`
        });
        top.appendChild(skills);
        card.appendChild(top);

        const btn = createEl('button', {
          className: 'btn btn-primary btn-sm',
          text: 'Load Track in Roadmap',
          attrs: { type: 'button', 'data-load-track': track.id }
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
  }

  // ARIA Tab Switching + Keyboard Arrow Navigation
  function activateTab(tabId) {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    tabs.forEach((tab) => {
      const isSelected = tab.id === tabId;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      tab.classList.toggle('active', isSelected);
      const panelId = tab.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);
      if (panel) panel.hidden = !isSelected;
    });
  }

  // Execute & Render Self-Tests
  function executeSelfTests(revealSection = false) {
    const summary = runAll();
    const badge = document.getElementById('test-badge-status');
    badge.textContent = `${summary.passed}/${summary.total} Passing`;

    const list = document.getElementById('test-results-list');
    clearNode(list);
    summary.results.forEach((r) => {
      const row = createEl('div', { className: 'test-row' });
      row.appendChild(createEl('span', { text: r.name }));
      row.appendChild(createEl('strong', { text: r.passed ? 'PASS' : 'FAIL' }));
      list.appendChild(row);
    });

    if (revealSection) {
      const sec = document.getElementById('test-suite-section');
      sec.hidden = false;
      sec.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Bind All Event Listeners
  function bindEvents() {
    // Tab click & arrow key navigation
    const tablist = document.querySelector('[role="tablist"]');
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    tablist.addEventListener('click', (e) => {
      const btn = e.target.closest('[role="tab"]');
      if (btn) activateTab(btn.id);
    });
    tablist.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        activateTab(tabs[nextIdx].id);
      }
    });

    // Roadmap form submit
    document.getElementById('roadmap-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.currentBg = sanitizeText(document.getElementById('input-current-bg').value, 100);
      state.targetRoleId = document.getElementById('select-target-role').value;
      state.weeklyHours = Number(document.getElementById('select-hours').value);
      saveState();
      renderRoadmap();
      announce('Career roadmap updated.');
    });

    // Milestone checkbox delegation
    document.getElementById('roadmap-phases-container').addEventListener('change', (e) => {
      const cb = e.target.closest('input[type="checkbox"]');
      if (!cb) return;
      const key = cb.getAttribute('data-milestone-key');
      if (key) {
        state.completedMilestones[key] = cb.checked;
        saveState();
        renderRoadmap();
        announce(cb.checked ? 'Milestone marked complete.' : 'Milestone unchecked.');
      }
    });

    // Resume Analyzer
    document.getElementById('btn-load-sample-resume').addEventListener('click', () => {
      document.getElementById('textarea-resume').value = SAMPLE_RESUME.resumeText;
      document.getElementById('textarea-jd').value = SAMPLE_RESUME.jdText;
      announce('Sample resume and job description loaded.');
    });

    document.getElementById('resume-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.resumeText = document.getElementById('textarea-resume').value;
      state.jdText = document.getElementById('textarea-jd').value;
      const res = analyzeResume(state.resumeText, state.jdText);
      if (res.valid) state.lastResumeResult = res;
      saveState();
      renderResumeResults(res);
      renderRoadmap();
      announce(res.valid ? `Resume analyzed. Match score ${res.score} percent.` : res.error);
    });

    // Sync missing skills from Resume Analyzer into Roadmap
    document.getElementById('resume-results-container').addEventListener('click', (e) => {
      if (e.target && e.target.id === 'btn-sync-missing-skills' && state.lastResumeResult) {
        const merged = new Set([...state.customSkills, ...state.lastResumeResult.missing.slice(0, 4)]);
        state.customSkills = Array.from(merged);
        saveState();
        renderRoadmap();
        activateTab('tab-roadmap');
        announce('Missing skills added to Phase 2 of your roadmap.');
      }
    });

    // Mock Interview Simulator
    document.getElementById('select-interview-role').addEventListener('change', (e) => {
      state.interviewRoleId = e.target.value;
      state.questionIndex = 0;
      saveState();
      renderInterviewQuestion();
    });

    document.getElementById('btn-next-question').addEventListener('click', () => {
      state.questionIndex += 1;
      saveState();
      renderInterviewQuestion();
      announce('Loaded next interview question.');
    });

    document.getElementById('btn-insert-star-template').addEventListener('click', () => {
      const area = document.getElementById('textarea-interview-answer');
      if (!area.value.trim()) {
        area.value = 'Situation: \nTask: \nAction: \nResult (with metrics): ';
      }
      area.focus();
    });

    document.getElementById('interview-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const ans = document.getElementById('textarea-interview-answer').value;
      const res = evaluateInterviewAnswer(ans);
      if (res.valid) state.lastInterviewResult = res;
      saveState();
      renderInterviewFeedback(res);
      renderRoadmap();
      announce(res.valid ? `Answer evaluated. STAR score ${res.overallScore} percent.` : res.error);
    });

    // Interview Timer
    document.getElementById('btn-toggle-timer').addEventListener('click', (e) => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        e.target.textContent = 'Resume Timer';
      } else {
        e.target.textContent = 'Pause Timer';
        timerInterval = setInterval(() => {
          timerSeconds += 1;
          const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
          const secs = String(timerSeconds % 60).padStart(2, '0');
          document.getElementById('interview-timer').textContent = `${mins}:${secs}`;
        }, 1000);
      }
    });

    // Explorer Filters & One-Click Load
    document.querySelector('.filter-bar').addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFilter = btn.getAttribute('data-filter');
      renderExplorer();
    });

    document.getElementById('roles-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-load-track]');
      if (!btn) return;
      state.targetRoleId = btn.getAttribute('data-load-track');
      document.getElementById('select-target-role').value = state.targetRoleId;
      saveState();
      renderRoadmap();
      activateTab('tab-roadmap');
      document.getElementById('workspace').scrollIntoView({ behavior: 'smooth' });
      announce('Loaded selected career track into roadmap.');
    });

    // Export JSON Report
    document.getElementById('btn-export-report').addEventListener('click', () => {
      const report = {
        exportedAt: new Date().toISOString(),
        profile: { currentBg: state.currentBg, targetRoleId: state.targetRoleId, weeklyHours: state.weeklyHours },
        completedMilestones: state.completedMilestones,
        resumeAnalysis: state.lastResumeResult,
        interviewEvaluation: state.lastInterviewResult
      };
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = createEl('a', { attrs: { href: url, download: 'pathfinder-ai-career-report.json' } });
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      announce('Career report exported as JSON.');
    });

    // Reset Progress & Self-Test Button
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = { ...defaultState };
      populateRoleSelects();
      document.getElementById('input-current-bg').value = state.currentBg;
      document.getElementById('select-hours').value = String(state.weeklyHours);
      document.getElementById('textarea-resume').value = '';
      document.getElementById('textarea-jd').value = '';
      document.getElementById('textarea-interview-answer').value = '';
      renderRoadmap();
      renderResumeResults(null);
      renderInterviewFeedback(null);
      announce('All saved career progress has been reset.');
    });

    document.getElementById('btn-run-tests').addEventListener('click', () => executeSelfTests(true));
  }

  // Initialize App
  function init() {
    populateRoleSelects();
    document.getElementById('input-current-bg').value = state.currentBg;
    document.getElementById('select-hours').value = String(state.weeklyHours);
    if (state.resumeText) document.getElementById('textarea-resume').value = state.resumeText;
    if (state.jdText) document.getElementById('textarea-jd').value = state.jdText;

    renderRoadmap();
    renderResumeResults(state.lastResumeResult);
    renderInterviewQuestion();
    renderInterviewFeedback(state.lastInterviewResult);
    renderExplorer();
    bindEvents();

    const openTests = new URLSearchParams(window.location.search).get('test') === '1';
    executeSelfTests(openTests);
  }

  document.addEventListener('DOMContentLoaded', init);
})();