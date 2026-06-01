export const QUESTION_PATTERNS = [
  /\?\s*$/,
  /\b(tell me about|walk me through|describe|explain|how would you|how do you|what is|what are|why should|give me an example|can you)\b/i,
];

export const QUESTION_TYPES = [
  {
    type: 'behavioral',
    label: 'Behavioral',
    patterns: [/strength|weakness|conflict|challenge|failure|leadership|team|example|time when/i],
  },
  {
    type: 'technical',
    label: 'Technical',
    patterns: [/technical|architecture|debug|api|database|react|node|python|sql|system|code|algorithm/i],
  },
  {
    type: 'situational',
    label: 'Situational',
    patterns: [/would you|difficult client|scenario|handle|prioritize|deadline|pressure/i],
  },
  {
    type: 'marketing',
    label: 'Marketing',
    patterns: [/campaign|seo|brand|funnel|conversion|analytics|content|market|customer acquisition/i],
  },
];

export function isQuestion(text = '') {
  return QUESTION_PATTERNS.some((pattern) => pattern.test(text.trim()));
}

export function classifyQuestion(text = '') {
  const match = QUESTION_TYPES.find((questionType) =>
    questionType.patterns.some((pattern) => pattern.test(text)),
  );
  return match ?? { type: 'general', label: 'General' };
}

export function extractKeywords(text = '') {
  const stopWords = new Set([
    'the', 'and', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'you', 'for', 'are',
    'our', 'their', 'about', 'into', 'work', 'role', 'job', 'company', 'experience', 'skills',
  ]);

  return [...new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s-]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word)),
  )].slice(0, 10);
}

export function buildCandidateProfile({ resume = '', coverLetter = '', portfolio = '', linkedin = '' }) {
  const combined = [resume, coverLetter, portfolio, linkedin].filter(Boolean).join('\n');
  const keywords = extractKeywords(combined);
  const lines = combined.split(/\n+/).map((line) => line.trim()).filter(Boolean);

  return {
    summary: lines.slice(0, 3).join(' ') || 'Upload resume materials to build a profile.',
    strengths: keywords.slice(0, 6),
    evidence: lines.filter((line) => /led|built|launched|improved|managed|created|increased|reduced|designed/i.test(line)).slice(0, 5),
  };
}

export function analyzeJobDescription(jobDescription = '', companyInfo = '') {
  const combined = `${jobDescription}\n${companyInfo}`;
  const keywords = extractKeywords(combined);
  return {
    requiredSkills: keywords.slice(0, 8),
    companySignals: extractKeywords(companyInfo).slice(0, 5),
    roleThemes: keywords.slice(0, 5),
  };
}

function pickEvidence(profile) {
  return profile.evidence?.[0] || profile.summary || 'my background and project experience';
}

export function generateInterviewResponse({ question, profile, jobAnalysis }) {
  const questionType = classifyQuestion(question);
  const evidence = pickEvidence(profile);
  const skills = [...(profile.strengths || []), ...(jobAnalysis.requiredSkills || [])].slice(0, 5);
  const skillsText = skills.length ? skills.join(', ') : 'the core requirements of the role';
  const confidence = Math.min(96, 72 + (profile.evidence?.length || 0) * 4 + (jobAnalysis.requiredSkills?.length || 0));

  const fullAnswer = questionType.type === 'behavioral'
    ? `Situation: In a previous role, ${evidence}. Task: I needed to create a reliable outcome while balancing stakeholder needs. Action: I used ${skillsText} to clarify the goal, break the work into milestones, and communicate progress. Result: The work created measurable business value and taught me to stay calm, structured, and collaborative. I would bring the same approach to this role.`
    : questionType.type === 'technical'
      ? `I would start by clarifying requirements, constraints, and success metrics. Based on my experience with ${skillsText}, I would design the solution in small testable pieces, validate assumptions early, and document tradeoffs. If something failed, I would isolate the issue with logs, tests, and reproducible steps before optimizing the implementation.`
      : questionType.type === 'marketing'
        ? `I would connect the work to audience, positioning, channel strategy, and conversion metrics. My background includes ${evidence}. For this company, I would use ${skillsText} to define the customer insight, create a focused campaign, measure performance, and iterate based on data.`
        : `My strongest answer is grounded in ${evidence}. I would approach this by aligning my experience in ${skillsText} with the specific business goal, then explaining the actions I took, the outcome, and what I learned. That keeps the answer concrete, relevant, and easy for the interviewer to follow.`;

  return {
    type: questionType.label,
    confidence,
    fullAnswer,
    shortAnswer: fullAnswer.split('. ').slice(0, 2).join('. ') + '.',
    bullets: [
      `Lead with a direct answer to: “${question.replace(/\s+/g, ' ').trim()}”`,
      `Anchor the answer in: ${evidence}`,
      `Mention role-fit keywords: ${skillsText}`,
      'Close with the result, lesson learned, and why it matters for this role.',
    ],
    followUps: [
      'Would you like me to go deeper into the implementation details?',
      'What outcomes would be most important for this role in the first 90 days?',
      'How does your team currently measure success for this responsibility?',
    ],
  };
}

export function scoreTranscript(transcript = '') {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const fillerMatches = transcript.match(/\b(um|uh|like|you know|basically|actually)\b/gi) || [];
  const clarity = Math.max(45, 100 - fillerMatches.length * 7);
  return {
    words: words.length,
    fillerWords: fillerMatches.length,
    clarity,
    pace: words.length > 130 ? 'Fast' : words.length < 40 ? 'Measured' : 'Conversational',
  };
}
