# IELTS PRO - Architecture Audit & Feature Gap Analysis

## Current Architecture Overview

### Technology Stack
- **Frontend**: Vanilla ES6+ JavaScript modules, semantic HTML5, modern CSS3 (CSS Variables for theming)
- **State Management**: LocalStorage (primary) + IndexedDB (audio blobs) via `StateStore` class
- **Routing**: Hash-based client-side router (`Router` class)
- **Backend**: Netlify Functions (Node.js) for AI evaluation, news RSS aggregation, health checks
- **Build/Dev**: Custom Node.js dev server (`scripts/dev-server.mjs`), no bundler
- **Testing**: Native Node.js test runner (`node --test`)
- **Deployment**: Netlify (static + functions)

### Key Modules (13 views)
| Module | File | Purpose |
|--------|------|---------|
| Dashboard | `js/dashboard.js` | Personalized overview, stats, daily tasks, skill breakdown |
| Daily Challenge | `js/challenge.js` | 6-skill daily tasks, streaks |
| Study Planner | `js/planner.js` | Weekly schedule, smart recommendations |
| Newsroom | `js/newsroom.js` | RSS news reader with vocab capture |
| Vocabulary | `js/vocabulary.js` | SRS flashcards, collections, custom words |
| Grammar | `js/grammar.js` | 14 lessons, 6 quizzes |
| Reading | `js/reading.js` | Split-screen exam, 12 question types |
| Listening | `js/listening.js` | 4 sections, audio + TTS demo mode |
| Writing | `js/writing.js` | Task 1/2 editor, AI/local feedback |
| Speaking | `js/speaking.js` | Parts 1-3, timers, recording, AI feedback |
| Mock Tests | `js/mock-tests.js` | Multi-module timed simulations |
| Library | `js/library.js` | Saved articles, notes, drafts, recordings |
| Settings | `js/settings.js` | Profile, preferences, backups, Supabase config |

### Data Layer
- **LocalStorage Key**: `ielts_pro_state_v1`
- **Schema**: Versioned (v1), comprehensive state object with 16 sections
- **IndexedDB**: `ielts_pro_audio_db` for speaking recordings
- **Backup/Restore**: JSON export/import with schema validation

### Netlify Functions
| Function | Purpose |
|----------|---------|
| `news.js` | RSS/Atom feed aggregation, health checks, NYT/Guardian API fallback |
| `evaluate-writing.js` | AI writing evaluation (Gemini/OpenAI) |
| `evaluate-speaking.js` | AI speaking evaluation with optional audio |
| `health.js` | System health check |

---

## Feature Gap Analysis (Against 12-Part Specification)

### PART 1: Website Design & UX ✅ **Mostly Complete**
| Feature | Status | Notes |
|---------|--------|-------|
| Modern design system | ✅ | CSS variables, dark/light themes, consistent spacing |
| Responsive (desktop/tablet/mobile) | ✅ | `responsive.css` with breakpoints |
| Dark/Light mode | ✅ | `themes.css` + `applyTheme()` in settings |
| Loading states | ⚠️ | Basic spinner only, needs skeleton screens |
| Empty states | ⚠️ | Basic empty-state component, needs contextual variants |
| Error messages | ⚠️ | Toast notifications only, needs inline/form errors |
| Interactive feedback | ⚠️ | Basic hover/focus, needs micro-animations |
| Mobile navigation | ✅ | Slide-in sidebar with backdrop |
| Accessibility | ⚠️ | Focus visible, ARIA on modals/toasts, needs audit |

**Missing**: Skeleton loaders, contextual empty states, inline validation, reduced motion (partial), keyboard shortcuts help

### PART 2: Personalized Learning Dashboard ⚠️ **Partial**
| Feature | Status | Notes |
|---------|--------|-------|
| Welcome message | ✅ | Time-based greeting |
| Daily learning goal | ✅ | Progress ring on dashboard |
| Daily study streak | ✅ | Flame icon + count |
| Total learning time | ✅ | Formatted in stats |
| Weekly activity chart | ✅ | Bar chart in dashboard |
| Completed lessons | ✅ | Grammar lesson tracking |
| Practice history | ✅ | Reading/Listening/Writing/Speaking history |
| Performance by module | ✅ | Skill breakdown bars |
| Saved vocabulary | ✅ | Count on dashboard |
| Recent tests | ⚠️ | Only in module history, not dashboard |
| Weakness analysis | ⚠️ | Reading shows weak types, others don't |
| Recommended activities | ⚠️ | Planner has basic, not personalized |
| **Onboarding flow** | ❌ | **MISSING - Critical gap** |
| Learning plan engine | ❌ | **MISSING** |
| Proficiency/target/date selection | ❌ | **MISSING** |
| Weakest module detection | ❌ | **MISSING** |
| Skip/change preferences later | ❌ | **MISSING** |

### PART 3: Reading Module ✅ **Strong Foundation**
| Feature | Status | Notes |
|---------|--------|-------|
| IELTS-style passages | ✅ | 6 passages (4 Academic, 2 GT) |
| All 12 question types | ✅ | Implemented |
| Practice mode | ✅ | Current mode allows review |
| Exam simulation mode | ❌ | **MISSING - No timed lock, no hidden answers until submit** |
| Results with explanations | ✅ | Full breakdown |
| Time taken tracking | ✅ | Timer implemented |
| Performance percentage | ✅ | Band conversion |
| Weak type diagnostics | ✅ | Shown in results |
| Original/licensed passages | ✅ | Original content |

**Missing**: Exam Simulation Mode (strict timing, no review until submit), more passages

### PART 4: Vocabulary & Grammar ⚠️ **Good Foundation, Needs Enhancement**
| Feature | Status | Notes |
|---------|--------|-------|
| Daily vocabulary | ✅ | SRS queue prioritizes due words |
| Academic vocabulary | ✅ | 36 words across 11 categories |
| Definitions/synonyms/antonyms | ✅ | Full entry structure |
| Example sentences | ✅ | Yes |
| Collocations | ✅ | Yes |
| Pronunciation support | ⚠️ | Web Speech API only, no audio files |
| Save to collection | ✅ | Custom collections |
| Flashcards | ✅ | 3D flip SRS cards |
| Revision quizzes | ❌ | **MISSING - Only flashcards, no quiz mode** |
| Spaced repetition | ✅ | SM-2 inspired algorithm |
| Grammar by difficulty | ✅ | Band-targeted lessons |
| Explanations/examples | ✅ | Comprehensive |
| Interactive exercises | ✅ | Quick check per lesson |
| Error explanations | ✅ | In quizzes |
| Mistake tracking | ⚠️ | Quiz history only, no pattern analysis |
| **Personal learning notebook** | ❌ | **MISSING - Critical gap** |

### PART 5: Listening Module ⚠️ **Functional but Limited**
| Feature | Status | Notes |
|---------|--------|-------|
| 4 progressive sections | ✅ | Sections 1-4 with increasing difficulty |
| 7 question types | ✅ | form, MC, map, matching, note, sentence, short |
| Audio player | ✅ | HTML5 audio + custom controls |
| Playback speed | ✅ | 0.8x, 1x, 1.15x, 1.35x |
| Volume control | ✅ | Slider |
| Progress indicator | ✅ | Range input |
| **Multiple accents** | ❌ | **MISSING - Only en-GB TTS demo** |
| Practice mode | ✅ | Can replay |
| Exam simulation | ❌ | **MISSING - No restrictions** |
| Question navigation | ✅ | Palette pills |
| Auto-check | ✅ | On submit |
| Explanations | ✅ | Full transcript + explanations |
| **TTS integration** | ⚠️ | Browser SpeechSynthesis only |
| Admin audio upload | ❌ | **MISSING - Files must be placed in assets/audio/** |
| Fallback system | ✅ | Demo mode when audio missing |

### PART 6: Speaking Module ⚠️ **Good Core, AI Feedback Needs Work**
| Feature | Status | Notes |
|---------|--------|-------|
| Part 1 topics | ✅ | 5 topics, 4 questions each |
| Part 2 cue cards | ✅ | 12 cards with bullets |
| Part 3 discussions | ✅ | Paired with cue cards |
| Recording (MediaRecorder) | ✅ | IndexedDB storage |
| Prep/Speak timers | ✅ | 1min/2min with chimes |
| Transcript notes | ✅ | Textarea for user notes |
| **AI feedback (4 criteria)** | ⚠️ | Backend exists, frontend basic |
| Word-level pronunciation | ❌ | **MISSING** |
| Recording review/delete | ✅ | History with playback/delete |
| No default storage | ✅ | Opt-in recording |

**Missing**: Word-level pronunciation feedback, enhanced AI feedback UI, Part 1/3 recording (only Part 2 tracked for daily task)

### PART 7: AI Learning Assistant ❌ **NOT IMPLEMENTED**
| Feature | Status | Notes |
|---------|--------|-------|
| Vocabulary explanation | ❌ | **MISSING** |
| Grammar explanation | ❌ | **MISSING** |
| Practice question generation | ❌ | **MISSING** |
| Reading passage help | ❌ | **MISSING** |
| Mistake explanation | ❌ | **MISSING** |
| Sentence improvement | ❌ | **MISSING** |
| Conversational practice | ❌ | **MISSING** |
| Personalized exercises | ❌ | **MISSING** |
| IELTS-focused (not general chat) | ❌ | **MISSING** |
| Economical API strategy | ❌ | **MISSING** |
| Backend credentials | ⚠️ | Netlify functions exist for writing/speaking |
| Graceful API failure | ⚠️ | Basic error handling |

### PART 8: User Accounts & Progress ⚠️ **Guest Mode Only**
| Feature | Status | Notes |
|---------|--------|-------|
| Guest access | ✅ | Full LocalStorage functionality |
| Free registration | ❌ | **MISSING - No auth system** |
| Login/logout | ❌ | **MISSING** |
| Password reset | ❌ | **MISSING** |
| Personal history | ✅ | Local only |
| Saved vocabulary | ✅ | Local only |
| Saved notes | ✅ | Local only |
| Completed tests | ✅ | Local only |
| **Cross-device sync** | ❌ | **MISSING - Supabase config exists but no auth** |
| Account deletion | ❌ | **MISSING** |

### PART 9: Admin Dashboard ❌ **NOT IMPLEMENTED**
| Feature | Status | Notes |
|---------|--------|-------|
| Secure admin area | ❌ | **MISSING** |
| Content CMS | ❌ | **MISSING - Edit data files directly** |
| Analytics | ❌ | **MISSING** |
| API management | ❌ | **MISSING** |
| Feedback management | ❌ | **MISSING** |

### PART 10: Search & Productivity ⚠️ **Basic Global Search**
| Feature | Status | Notes |
|---------|--------|-------|
| Global search (⌘K) | ✅ | `js/search.js` exists |
| Search vocabulary | ❓ | Need to verify coverage |
| Search grammar | ❓ | Need to verify coverage |
| Search passages | ❓ | Need to verify coverage |
| Search listening | ❓ | Need to verify coverage |
| Search speaking | ❓ | Need to verify coverage |
| Search tests | ❓ | Need to verify coverage |
| Keyboard shortcuts | ⚠️ | Only ⌘K, Escape |
| Fast/intuitive | ❓ | Need to test |

### PART 11: Technical Requirements ✅ **Mostly Met**
| Requirement | Status | Notes |
|-------------|--------|-------|
| Netlify hosting | ✅ | Configured |
| Netlify Functions | ✅ | 4 functions deployed |
| Env vars in Netlify | ✅ | Documented in README |
| No secrets in frontend | ✅ | API keys only in functions |
| No credentials in Git | ✅ | .env.example only |
| Client + server validation | ⚠️ | Basic validation only |
| Rate limiting | ❌ | **MISSING** |
| Audio validation | ❌ | **MISSING** |
| Graceful fallbacks | ✅ | Demo modes, unconfigured handling |
| Database persistence | ⚠️ | LocalStorage/IndexedDB only |
| Performance optimization | ⚠️ | No bundling, no code splitting |

### PART 12: Testing & QA ⚠️ **Unit Tests Only**
| Test Type | Status | Notes |
|-----------|--------|-------|
| Build process | ✅ | No build step needed |
| Compilation errors | ✅ | ES modules work |
| Console errors | ❓ | Need to verify |
| Navigation testing | ❓ | Manual only |
| Interactive controls | ❓ | Manual only |
| Auth testing | N/A | Not implemented |
| Responsive testing | ❓ | Manual only |
| Recording testing | ❓ | Manual only |
| API error handling | ⚠️ | Basic tests exist |
| API quota handling | ❌ | **MISSING** |
| Admin access | N/A | Not implemented |
| Regression testing | ✅ | 8 unit tests pass |

---

## Priority Implementation Order

### Phase 1: Foundation & Critical Gaps (Week 1-2)
1. **Onboarding Flow** - First-run experience with proficiency/target/date selection
2. **Learning Plan Engine** - Personalized recommendations based on profile
3. **Exam Simulation Modes** - Reading & Listening strict modes
4. **Personal Learning Notebook** - Unified notes across modules
5. **AI Learning Assistant** - Chat interface with context awareness

### Phase 2: Core Module Enhancements (Week 2-3)
6. **Listening TTS Integration** - Azure/Google TTS with multiple accents
7. **Speaking AI Feedback Enhancement** - Word-level pronunciation, better UI
8. **Vocabulary Quiz Mode** - Multiple choice, fill-in-blank
9. **Grammar Mistake Pattern Analysis** - Track repeated errors

### Phase 3: Auth & Sync (Week 3-4)
10. **Supabase Auth Integration** - Email/password + OAuth
11. **Guest → Account Migration** - Seamless data transfer
12. **Cross-device Sync** - Supabase realtime/postgres

### Phase 4: Admin & Polish (Week 4-5)
13. **Admin Dashboard** - Secure area with CMS, analytics, API monitoring
14. **Enhanced Search** - Filters, keyboard shortcuts, command palette
15. **Design System Polish** - Loading skeletons, empty states, micro-interactions
16. **Rate Limiting & Security** - API protection, validation

### Phase 5: Testing & Documentation (Week 5)
17. **Comprehensive Testing** - Unit, integration, E2E, accessibility
18. **Documentation** - Env vars, API setup, deployment guide

---

## Required Environment Variables (New)

```env
# AI Services (existing)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

# News APIs (existing)
NYT_API_KEY=
GUARDIAN_API_KEY=
NEWSAPI_KEY=

# NEW: Text-to-Speech for Listening
AZURE_TTS_KEY=
AZURE_TTS_REGION=
# OR
GOOGLE_TTS_KEY=

# NEW: Supabase (for Auth + Database)
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=  # Server-side only

# NEW: AI Assistant (economical)
AI_ASSISTANT_MODEL=gpt-4o-mini  # or gemini-2.5-flash
AI_ASSISTANT_DAILY_LIMIT=50
AI_ASSISTANT_MONTHLY_LIMIT=1000
```

---

## Database Schema (Supabase - New Tables)

```sql
-- Users (Supabase Auth handles this)
-- profiles table extends auth.users
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  display_name TEXT,
  prep_type TEXT CHECK (prep_type IN ('Academic', 'General Training')),
  target_band NUMERIC(2,1),
  current_estimated_band NUMERIC(2,1),
  exam_date DATE,
  daily_goal_minutes INT DEFAULT 45,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Learning progress (synced from LocalStorage)
CREATE TABLE learning_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  module TEXT, -- 'reading', 'listening', 'writing', 'speaking', 'grammar', 'vocabulary'
  data JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, module)
);

-- Vocabulary progress (SRS)
CREATE TABLE vocabulary_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  word_id TEXT, -- references vocabulary data
  status TEXT CHECK (status IN ('new', 'revision', 'mastered')),
  reviews INT DEFAULT 0,
  ease NUMERIC(3,2) DEFAULT 1,
  next_due_at TIMESTAMPTZ,
  last_reviewed_at TIMESTAMPTZ,
  UNIQUE(user_id, word_id)
);

-- Admin content management
CREATE TABLE reading_passages (
  id TEXT PRIMARY KEY,
  track TEXT CHECK (track IN ('Academic Reading', 'General Training Reading')),
  title TEXT,
  subtitle TEXT,
  difficulty TEXT,
  recommended_minutes INT,
  paragraphs JSONB,
  groups JSONB,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Similar tables for listening_sections, writing_prompts, speaking_cue_cards, vocabulary_words, grammar_lessons

-- Analytics events (aggregated, privacy-respecting)
CREATE TABLE analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id), -- nullable for anonymous
  event_type TEXT,
  event_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feedback submissions
CREATE TABLE feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  type TEXT CHECK (type IN ('suggestion', 'bug', 'feature', 'general')),
  message TEXT,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## File Modification Plan

### New Files to Create
| File | Purpose |
|------|---------|
| `js/onboarding.js` | First-run onboarding flow |
| `js/learning-plan.js` | Personalized recommendation engine |
| `js/notebook.js` | Personal learning notebook |
| `js/ai-assistant.js` | AI chat assistant |
| `js/auth.js` | Supabase authentication |
| `js/sync.js` | Cross-device data sync |
| `js/search-enhanced.js` | Enhanced global search |
| `js/admin/dashboard.js` | Admin dashboard |
| `js/admin/content-manager.js` | Content CMS |
| `js/admin/analytics.js` | Analytics dashboard |
| `js/admin/api-monitor.js` | API usage monitoring |
| `netlify/functions/ai-assistant.js` | AI assistant backend |
| `netlify/functions/tts-proxy.js` | TTS proxy for Listening |
| `netlify/functions/admin/*` | Admin-only functions |
| `css/loading-states.css` | Skeleton loaders, spinners |
| `css/empty-states.css` | Contextual empty states |

### Files to Modify
| File | Changes |
|------|---------|
| `js/app.js` | Add onboarding check, auth state, AI assistant trigger |
| `js/storage.js` | Add sync queue, migration helpers |
| `js/dashboard.js` | Integrate learning plan, weakness analysis |
| `js/reading.js` | Add Exam Simulation Mode |
| `js/listening.js` | Integrate TTS API, add Exam Mode |
| `js/speaking.js` | Enhance AI feedback UI |
| `js/vocabulary.js` | Add quiz mode |
| `js/grammar.js` | Add mistake pattern tracking |
| `js/settings.js` | Add auth UI, sync status |
| `js/search.js` | Enhance with filters, shortcuts |
| `netlify/functions/evaluate-speaking.js` | Add pronunciation analysis |
| `netlify/functions/news.js` | Already enhanced with health check |
| `css/themes.css` | Add loading/empty state variables |
| `css/style.css` | Add skeleton components, micro-interactions |
| `index.html` | Add auth modals, AI assistant panel |

---

## Testing Strategy

### Unit Tests (Expand existing)
- Onboarding flow state machine
- Learning plan recommendation algorithm
- SRS algorithm correctness
- Band conversion accuracy
- Auth token handling

### Integration Tests
- Guest → registered user migration
- Supabase sync conflict resolution
- AI assistant context passing
- TTS audio generation pipeline

### E2E Scenarios (Playwright)
1. New user completes onboarding → gets personalized plan
2. User practices Reading in Exam Mode → gets band estimate
3. User records Speaking → gets AI feedback with pronunciation
4. Admin adds reading passage → appears in student view
5. Offline → online sync preserves data

### Accessibility Audit
- WCAG 2.1 AA compliance
- Keyboard navigation complete
- Screen reader testing
- Color contrast verification
- Reduced motion respect

---

## Success Criteria

| Metric | Target |
|--------|--------|
| All 12 specification parts addressed | 100% |
| Unit test coverage | >80% |
| E2E critical paths | 10 scenarios |
| Lighthouse Performance | >90 |
| Lighthouse Accessibility | >95 |
| Lighthouse Best Practices | >90 |
| Bundle size (JS) | <200KB gzipped |
| API response time (p95) | <2s |
| Error rate | <0.1% |