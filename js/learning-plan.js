// IELTS PRO — Personalized Learning Plan Engine
import { store } from './storage.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import { LISTENING_SECTIONS } from '../data/listening-tests.js';
import { WRITING_PROMPTS } from '../data/writing-prompts.js';
import { SPEAKING_CUE_CARDS, SPEAKING_PART1_TOPICS } from '../data/speaking-topics.js';
import { GRAMMAR_LESSONS, GRAMMAR_QUIZZES } from '../data/grammar-data.js';
import { INITIAL_VOCABULARY, VOCABULARY_CATEGORIES } from '../data/vocabulary-data.js';
import { escapeHtml, roundToHalfBand, todayKey, daysAgoKey } from './utils.js';
import { iconSvg } from './icons.js';

const MODULE_IDS = ['reading', 'listening', 'writing', 'speaking', 'grammar', 'vocabulary'];

const MODULE_META = {
  reading: { name: 'Reading', icon: 'book-open', color: '#2563EB', route: '/reading' },
  listening: { name: 'Listening', icon: 'headphones', color: '#14B8A6', route: '/listening' },
  writing: { name: 'Writing', icon: 'pen-tool', color: '#6366F1', route: '/writing' },
  speaking: { name: 'Speaking', icon: 'mic', color: '#F59E0B', route: '/speaking' },
  grammar: { name: 'Grammar', icon: 'graduation-cap', color: '#EC4899', route: '/grammar' },
  vocabulary: { name: 'Vocabulary', icon: 'sparkles', color: '#10B981', route: '/vocabulary' }
};

export function computeWeaknessAnalysis(state) {
  const analysis = {};

  // Reading weakness
  const readingHist = state.reading.history || [];
  if (readingHist.length > 0) {
    const weakTypes = {};
    readingHist.forEach((h) => {
      (h.weakTypes || []).forEach((wt) => {
        weakTypes[wt.type] = (weakTypes[wt.type] || 0) + 1;
      });
    });
    const topWeak = Object.entries(weakTypes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([type, count]) => ({ type, count }));
    analysis.reading = {
      avgBand: roundToHalfBand(readingHist.reduce((s, h) => s + (h.estimatedBand || 0), 0) / readingHist.length),
      testsCompleted: readingHist.length,
      weakTypes: topWeak,
      lastTest: readingHist[0]?.completedAt
    };
  } else {
    analysis.reading = { avgBand: null, testsCompleted: 0, weakTypes: [], lastTest: null };
  }

  // Listening weakness
  const listeningHist = state.listening.history || [];
  if (listeningHist.length > 0) {
    analysis.listening = {
      avgBand: roundToHalfBand(listeningHist.reduce((s, h) => s + (h.estimatedBand || 0), 0) / listeningHist.length),
      testsCompleted: listeningHist.length,
      lastTest: listeningHist[0]?.completedAt
    };
  } else {
    analysis.listening = { avgBand: null, testsCompleted: 0, lastTest: null };
  }

  // Writing weakness
  const writingSubs = state.writing.submissions || [];
  const evaluatedWriting = writingSubs.filter((w) => w.aiFeedback?.overallEstimatedBand);
  if (evaluatedWriting.length > 0) {
    const criteriaWeakness = {};
    evaluatedWriting.forEach((w) => {
      const fb = w.aiFeedback;
      ['taskResponseBand', 'coherenceCohesionBand', 'lexicalResourceBand', 'grammaticalRangeBand'].forEach((c) => {
        const band = Number(fb[c]) || 0;
        if (band < 6.5) criteriaWeakness[c] = (criteriaWeakness[c] || 0) + 1;
      });
    });
    analysis.writing = {
      avgBand: roundToHalfBand(evaluatedWriting.reduce((s, w) => s + Number(w.aiFeedback.overallEstimatedBand), 0) / evaluatedWriting.length),
      submissionsCount: writingSubs.length,
      evaluatedCount: evaluatedWriting.length,
      weakCriteria: Object.entries(criteriaWeakness).sort((a, b) => b[1] - a[1]).slice(0, 2),
      lastSubmission: writingSubs[0]?.submittedAt
    };
  } else {
    analysis.writing = { avgBand: null, submissionsCount: writingSubs.length, evaluatedCount: 0, weakCriteria: [], lastSubmission: null };
  }

  // Speaking weakness
  const speakingSessions = state.speaking.recordingsMeta || [];
  const evaluatedSpeaking = speakingSessions.filter((sp) => sp.aiFeedback?.overallEstimatedBand);
  if (evaluatedSpeaking.length > 0) {
    const criteriaWeakness = {};
    evaluatedSpeaking.forEach((sp) => {
      const fb = sp.aiFeedback.feedback;
      if (fb) {
        ['fluencyCoherence', 'lexicalResource', 'grammaticalRange', 'pronunciation'].forEach((c) => {
          const band = Number(fb[c]?.estimatedBand) || 0;
          if (band < 6.5) criteriaWeakness[c] = (criteriaWeakness[c] || 0) + 1;
        });
      }
    });
    analysis.speaking = {
      avgBand: roundToHalfBand(evaluatedSpeaking.reduce((s, sp) => s + Number(sp.aiFeedback.overallEstimatedBand), 0) / evaluatedSpeaking.length),
      recordingsCount: speakingSessions.length,
      evaluatedCount: evaluatedSpeaking.length,
      weakCriteria: Object.entries(criteriaWeakness).sort((a, b) => b[1] - a[1]).slice(0, 2),
      lastRecording: speakingSessions[0]?.createdAt
    };
  } else {
    analysis.speaking = { avgBand: null, recordingsCount: speakingSessions.length, evaluatedCount: 0, weakCriteria: [], lastRecording: null };
  }

  // Grammar weakness
  const grammarHist = state.grammar.quizHistory || [];
  if (grammarHist.length > 0) {
    const lessonWeakness = {};
    grammarHist.forEach((h) => {
      const pct = (h.score / h.total) * 100;
      if (pct < 70) {
        lessonWeakness[h.quizId] = (lessonWeakness[h.quizId] || 0) + 1;
      }
    });
    analysis.grammar = {
      avgScore: roundToHalfBand(grammarHist.reduce((s, h) => s + (h.score / h.total) * 9, 0) / grammarHist.length),
      quizzesCompleted: grammarHist.length,
      weakLessons: Object.entries(lessonWeakness).sort((a, b) => b[1] - a[1]).slice(0, 3),
      lastQuiz: grammarHist[0]?.completedAt
    };
  } else {
    analysis.grammar = { avgScore: null, quizzesCompleted: 0, weakLessons: [], lastQuiz: null };
  }

  // Vocabulary weakness
  const vocabProg = state.vocabulary.progressById || {};
  const revisionCount = Object.values(vocabProg).filter((p) => p.status === 'revision').length;
  const masteredCount = Object.values(vocabProg).filter((p) => p.status === 'mastered').length;
  const totalReviewed = Object.values(vocabProg).filter((p) => (p.reviews || 0) > 0).length;
  analysis.vocabulary = {
    totalWords: INITIAL_VOCABULARY.length + (state.vocabulary.customWords?.length || 0),
    masteredCount,
    revisionCount,
    reviewedCount: totalReviewed,
    masteryRate: totalReviewed > 0 ? Math.round((masteredCount / totalReviewed) * 100) : 0
  };

  return analysis;
}

export function generateRecommendations(state) {
  const profile = state.profile;
  const analysis = computeWeaknessAnalysis(state);
  const today = todayKey();
  const dailyTasks = state.dailyTasks?.[today] || {};

  const recommendations = [];

  // 1. Daily task completion
  const pendingDailyTasks = Object.entries({
    readNews: 'Read one international news article',
    vocab10: 'Learn or revise 10 vocabulary words',
    reading1: 'Complete one IELTS reading passage',
    listening15: 'Practise listening for 15 minutes',
    writingEssay: 'Write one Task 2 essay',
    speak2Min: 'Speak for two minutes about a cue card'
  }).filter(([key]) => !dailyTasks[key]);

  if (pendingDailyTasks.length > 0) {
    recommendations.push({
      type: 'daily',
      priority: 10,
      title: 'Complete Daily Tasks',
      description: `${pendingDailyTasks.length} of 6 daily tasks remaining`,
      action: { label: 'View Tasks', route: '/dashboard' },
      tasks: pendingDailyTasks.map(([key, label]) => ({ key, label, route: getTaskRoute(key) }))
    });
  }

  // 2. Weakest module focus (from onboarding)
  if (profile.weakestModule && analysis[profile.weakestModule]) {
    const weak = analysis[profile.weakestModule];
    let desc = '';
    let route = MODULE_META[profile.weakestModule]?.route || '/dashboard';

    if (profile.weakestModule === 'reading' && weak.weakTypes.length > 0) {
      desc = `Weak on: ${weak.weakTypes.map((w) => w.type.replace(/_/g, ' ')).join(', ')}`;
    } else if (profile.weakestModule === 'writing' && weak.weakCriteria.length > 0) {
      desc = `Focus: ${weak.weakCriteria.map(([c]) => formatCriteria(c)).join(', ')}`;
    } else if (profile.weakestModule === 'speaking' && weak.weakCriteria.length > 0) {
      desc = `Focus: ${weak.weakCriteria.map(([c]) => formatSpeakingCriteria(c)).join(', ')}`;
    } else if (profile.weakestModule === 'grammar' && weak.weakLessons.length > 0) {
      desc = `${weak.weakLessons.length} grammar topics need review`;
    } else if (profile.weakestModule === 'vocabulary' && weak.revisionCount > 0) {
      desc = `${weak.revisionCount} words need revision`;
    } else if (weak.avgBand !== null) {
      desc = `Current est. Band ${weak.avgBand || weak.avgScore}`;
    }

    recommendations.push({
      type: 'weakness',
      priority: 9,
      title: `Focus: ${MODULE_META[profile.weakestModule]?.name || profile.weakestModule}`,
      description: desc || 'Your identified weakest area',
      action: { label: 'Practice Now', route }
    });
  }

  // 3. Modules with no practice yet
  MODULE_IDS.forEach((mod) => {
    const meta = MODULE_META[mod];
    const a = analysis[mod];
    const hasPractice = (a.testsCompleted || a.submissionsCount || a.recordingsCount || a.quizzesCompleted || a.reviewedCount) > 0;

    if (!hasPractice) {
      recommendations.push({
        type: 'new_module',
        priority: 8,
        title: `Start ${meta.name} Practice`,
        description: `No ${meta.name.toLowerCase()} practice completed yet`,
        action: { label: 'Begin', route: meta.route }
      });
    }
  });

  // 4. Vocabulary SRS due words
  if (analysis.vocabulary.revisionCount > 0) {
    recommendations.push({
      type: 'vocab_srs',
      priority: 7,
      title: 'Vocabulary Revision Due',
      description: `${analysis.vocabulary.revisionCount} words need review in SRS`,
      action: { label: 'Open Flashcards', route: '/vocabulary?tab=flashcards' }
    });
  }

  // 5. Grammar lessons not completed
  const completedLessons = new Set(state.grammar.completedLessonIds || []);
  const pendingLessons = GRAMMAR_LESSONS.filter((l) => !completedLessons.has(l.id));
  if (pendingLessons.length > 0) {
    recommendations.push({
      type: 'grammar_lessons',
      priority: 6,
      title: 'Continue Grammar Lessons',
      description: `${pendingLessons.length} of ${GRAMMAR_LESSONS.length} lessons remaining`,
      action: { label: 'Next Lesson', route: `/grammar?lesson=${pendingLessons[0].id}` }
    });
  }

  // 6. Reading passages not attempted
  const attemptedPassages = new Set((state.reading.history || []).map((h) => h.passageId));
  const pendingPassages = READING_PASSAGES.filter((p) => !attemptedPassages.has(p.id));
  if (pendingPassages.length > 0) {
    recommendations.push({
      type: 'reading_passages',
      priority: 5,
      title: 'New Reading Passages',
      description: `${pendingPassages.length} passages not yet attempted`,
      action: { label: 'Browse', route: '/reading' }
    });
  }

  // 7. Listening sections not attempted
  const attemptedSections = new Set((state.listening.history || []).map((h) => h.sectionId));
  const pendingSections = LISTENING_SECTIONS.filter((s) => !attemptedSections.has(s.id));
  if (pendingSections.length > 0) {
    recommendations.push({
      type: 'listening_sections',
      priority: 5,
      title: 'New Listening Sections',
      description: `${pendingSections.length} sections not yet attempted`,
      action: { label: 'Browse', route: '/listening' }
    });
  }

  // 8. Writing prompts not attempted
  const attemptedPrompts = new Set((state.writing.submissions || []).map((s) => s.promptId));
  const pendingPrompts = WRITING_PROMPTS.filter((p) => !attemptedPrompts.has(p.id));
  if (pendingPrompts.length > 0) {
    recommendations.push({
      type: 'writing_prompts',
      priority: 5,
      title: 'New Writing Prompts',
      description: `${pendingPrompts.length} prompts not yet attempted`,
      action: { label: 'Browse', route: '/writing' }
    });
  }

  // 9. Speaking cue cards not attempted
  const attemptedCueCards = new Set((state.speaking.recordingsMeta || [])
    .filter((r) => r.part === 'part2')
    .map((r) => r.title.replace('Part 2: ', '')));
  const pendingCueCards = SPEAKING_CUE_CARDS.filter((c) => !attemptedCueCards.has(c.cueTitle));
  if (pendingCueCards.length > 0) {
    recommendations.push({
      type: 'speaking_cue_cards',
      priority: 5,
      title: 'New Cue Cards',
      description: `${pendingCueCards.length} Part 2 cue cards not yet practiced`,
      action: { label: 'Practice', route: '/speaking?part=2' }
    });
  }

  // 10. Mock test recommendation (if enough practice done)
  const totalTests = (analysis.reading.testsCompleted || 0) +
    (analysis.listening.testsCompleted || 0) +
    (analysis.writing.evaluatedCount || 0) +
    (analysis.speaking.evaluatedCount || 0) +
    (analysis.grammar.quizzesCompleted || 0);

  if (totalTests >= 5 && (state.mockTests.history || []).length === 0) {
    recommendations.push({
      type: 'mock_test',
      priority: 4,
      title: 'Take a Mock Test',
      description: 'You\'ve completed enough practice for a full simulation',
      action: { label: 'Start Mock Test', route: '/mock-tests' }
    });
  }

  // 11. Streak maintenance
  const streak = state.streak.current || 0;
  if (streak > 0 && !dailyTasks.readNews && !dailyTasks.vocab10) {
    recommendations.push({
      type: 'streak',
      priority: 3,
      title: 'Maintain Your Streak',
      description: `${streak} day streak — complete at least one task today`,
      action: { label: 'Open Dashboard', route: '/dashboard' }
    });
  }

  // 12. Exam date approaching
  if (profile.examDate) {
    const daysLeft = Math.ceil((new Date(profile.examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 14 && daysLeft > 0) {
      recommendations.push({
        type: 'exam_approaching',
        priority: 2,
        title: 'Exam Approaching!',
        description: `${daysLeft} days until your target exam date`,
        action: { label: 'Intensive Practice', route: '/planner' }
      });
    }
  }

  // Sort by priority (highest first)
  return recommendations.sort((a, b) => b.priority - a.priority);
}

function getTaskRoute(key) {
  const routes = {
    readNews: '/newsroom',
    vocab10: '/vocabulary',
    reading1: '/reading',
    listening15: '/listening',
    writingEssay: '/writing',
    speak2Min: '/speaking'
  };
  return routes[key] || '/dashboard';
}

function formatCriteria(c) {
  const map = {
    taskResponseBand: 'Task Response',
    coherenceCohesionBand: 'Coherence & Cohesion',
    lexicalResourceBand: 'Lexical Resource',
    grammaticalRangeBand: 'Grammar & Accuracy'
  };
  return map[c] || c;
}

function formatSpeakingCriteria(c) {
  const map = {
    fluencyCoherence: 'Fluency & Coherence',
    lexicalResource: 'Lexical Resource',
    grammaticalRange: 'Grammatical Range',
    pronunciation: 'Pronunciation'
  };
  return map[c] || c;
}

export function getStudyPlanSummary(state) {
  const analysis = computeWeaknessAnalysis(state);
  const recommendations = generateRecommendations(state);

  // Calculate overall readiness
  const moduleScores = MODULE_IDS.map((mod) => {
    const a = analysis[mod];
    if (mod === 'grammar') return a.avgScore || 0;
    if (mod === 'vocabulary') return (a.masteryRate / 100) * 9;
    return a.avgBand || 0;
  }).filter((s) => s > 0);

  const avgReadiness = moduleScores.length > 0
    ? roundToHalfBand(moduleScores.reduce((a, b) => a + b, 0) / moduleScores.length)
    : 0;

  const targetBand = state.profile.targetBand || 7.0;
  const gap = Math.max(0, targetBand - avgReadiness);

  return {
    avgReadiness,
    targetBand,
    gap: roundToHalfBand(gap),
    moduleBreakdown: MODULE_IDS.map((mod) => ({
      module: mod,
      name: MODULE_META[mod].name,
      score: mod === 'grammar' ? analysis[mod].avgScore : mod === 'vocabulary' ? roundToHalfBand((analysis[mod].masteryRate / 100) * 9) : analysis[mod].avgBand,
      practiceCount: analysis[mod].testsCompleted || analysis[mod].submissionsCount || analysis[mod].recordingsCount || analysis[mod].quizzesCompleted || analysis[mod].reviewedCount || 0,
      icon: MODULE_META[mod].icon,
      color: MODULE_META[mod].color
    })),
    topRecommendations: recommendations.slice(0, 5),
    streak: state.streak.current || 0,
    dailyGoalProgress: {
      current: state.streak.dailyMinutesByDate?.[todayKey()] || 0,
      target: state.profile.dailyGoalMinutes || 45
    }
  };
}

export function renderLearningPlan(container, state) {
  const summary = getStudyPlanSummary(state);
  const analysis = computeWeaknessAnalysis(state);

  container.innerHTML = `
    <div class="learning-plan">
      <!-- Readiness Overview -->
      <section class="readiness-overview mb-4">
        <div class="card" style="background:linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);color:#FFF">
          <div class="flex flex-wrap justify-between items-center gap-16">
            <div>
              <div class="text-xs" style="opacity:0.8;text-transform:uppercase;letter-spacing:0.08em">Overall Readiness</div>
              <h2 class="page-title" style="color:#FFF;margin-top:4px">${summary.avgReadiness.toFixed(1)} / 9.0</h2>
              <div class="flex items-center gap-2 mt-2">
                <span class="badge badge-accent" style="background:rgba(255,255,255,0.2);border-color:rgba(255,255,255,0.3)">Target: Band ${summary.targetBand}</span>
                ${summary.gap > 0 ? `<span class="badge badge-warning" style="background:rgba(255,255,255,0.2);border-color:rgba(255,255,255,0.3)">${summary.gap > 0 ? 'Gap: ' + summary.gap : 'On Track'}</span>` : '<span class="badge badge-success" style="background:rgba(16,185,129,0.3);border-color:rgba(16,185,129,0.4)">On Track!</span>'}
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-size:0.8rem;opacity:0.8">Daily Goal</div>
              <div style="font-size:1.5rem;font-weight:800">${summary.dailyGoalProgress.current} / ${summary.dailyGoalProgress.target} min</div>
              <div class="progress-track" style="width:160px;margin-top:4px"><div class="progress-fill" style="width:${Math.min(100, (summary.dailyGoalProgress.current / summary.dailyGoalProgress.target) * 100)}%"></div></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Module Breakdown -->
      <section class="module-breakdown mb-4">
        <div class="section-header">
          <h2 class="section-title">${iconSvg('bar-chart-2', 19)} Module Performance</h2>
        </div>
        <div class="grid grid-auto-lg">
          ${summary.moduleBreakdown.map((m) => `
            <div class="card card-interactive" data-go-route="${MODULE_META[m.module].route}">
              <div class="flex justify-between items-start">
                <div>
                  <span class="stat-icon" style="background:${m.color}20;color:${m.color}">${iconSvg(m.icon, 20)}</span>
                  <span class="text-sm text-muted" style="margin-left:8px">${m.practiceCount} practice${m.practiceCount !== 1 ? 's' : ''}</span>
                </div>
                <span class="font-bold" style="font-size:1.5rem;color:${m.color}">${m.score ? m.score.toFixed(1) : '—'}</span>
              </div>
              <div class="text-sm font-semibold mt-2">${escapeHtml(m.name)}</div>
              <div class="progress-track mt-2"><div class="progress-fill" style="width:${m.score ? (m.score / 9) * 100 : 0}%;background:${m.color}"></div></div>
              <div class="text-xs text-muted mt-1">Est. Band ${m.score ? m.score.toFixed(1) : 'No data'}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Weakness Analysis -->
      <section class="weakness-analysis mb-4">
        <div class="section-header">
          <h2 class="section-title">${iconSvg('alert-triangle', 19)} Areas Needing Attention</h2>
        </div>
        ${renderWeaknessDetails(analysis)}
      </section>

      <!-- Recommendations -->
      <section class="recommendations">
        <div class="section-header">
          <h2 class="section-title">${iconSvg('compass', 19)} Recommended Next Steps</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${summary.topRecommendations.map((rec, idx) => `
            <div class="card recommendation-card ${rec.type}" data-rec-type="${rec.type}">
              <div class="flex flex-wrap justify-between items-start gap-4">
                <div class="flex items-start gap-3">
                  <div class="rec-priority-badge">${idx + 1}</div>
                  <div>
                    <div class="font-semibold text-sm">${escapeHtml(rec.title)}</div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(rec.description)}</div>
                  </div>
                </div>
                <button type="button" class="btn btn-sm btn-primary" data-go-route="${rec.action.route}">${escapeHtml(rec.action.label)}</button>
              </div>
              ${rec.tasks ? `
                <div class="flex flex-wrap gap-2 mt-3 pt-3" style="border-top:1px solid var(--border-color)">
                  ${rec.tasks.map((t) => `<button type="button" class="btn btn-sm btn-outline" data-go-route="${t.route}">${escapeHtml(t.label)}</button>`).join('')}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  // Add click handlers for navigation
  container.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const route = btn.getAttribute('data-go-route');
      if (route) {
        // Use the router if available
        if (window.router) {
          window.router.navigate(route);
        } else {
          window.location.hash = route;
        }
      }
    });
  });
}

function renderWeaknessDetails(analysis) {
  const weakModules = [];

  MODULE_IDS.forEach((mod) => {
    const a = analysis[mod];
    let issues = [];

    if (mod === 'reading' && a.weakTypes.length > 0) {
      issues = a.weakTypes.map((w) => `${w.type.replace(/_/g, ' ')} (${w.count} tests)`);
    } else if (mod === 'writing' && a.weakCriteria.length > 0) {
      issues = a.weakCriteria.map(([c]) => formatCriteria(c));
    } else if (mod === 'speaking' && a.weakCriteria.length > 0) {
      issues = a.weakCriteria.map(([c]) => formatSpeakingCriteria(c));
    } else if (mod === 'grammar' && a.weakLessons.length > 0) {
      issues = a.weakLessons.map(([lessonId]) => {
        const lesson = GRAMMAR_LESSONS.find((l) => l.id === lessonId);
        return lesson ? lesson.title : lessonId;
      });
    } else if (mod === 'vocabulary' && a.revisionCount > 0) {
      issues = [`${a.revisionCount} words need revision`];
    } else if (mod === 'listening' && a.testsCompleted === 0) {
      issues = ['No practice completed'];
    }

    if (issues.length > 0) {
      weakModules.push({
        name: MODULE_META[mod].name,
        icon: MODULE_META[mod].icon,
        color: MODULE_META[mod].color,
        issues,
        route: MODULE_META[mod].route
      });
    }
  });

  if (weakModules.length === 0) {
    return `
      <div class="alert alert-success">
        <div><strong>Great Progress!</strong> No significant weaknesses detected across all modules.</div>
      </div>
    `;
  }

  return `
    <div class="grid grid-auto-lg">
      ${weakModules.map((m) => `
        <div class="card" style="border-left:3px solid ${m.color}">
          <div class="flex items-center gap-2 mb-2">
            <span class="stat-icon" style="background:${m.color}20;color:${m.color}">${iconSvg(m.icon, 18)}</span>
            <strong>${escapeHtml(m.name)}</strong>
          </div>
          <ul class="text-sm text-secondary" style="padding-left:18px;margin:0">
            ${m.issues.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}
          </ul>
          <button type="button" class="btn btn-sm btn-outline mt-2" data-go-route="${m.route}">Practice ${m.name}</button>
        </div>
      `).join('')}
    </div>
  `;
}

// Export for use in dashboard/planner
export { computeWeaknessAnalysis };