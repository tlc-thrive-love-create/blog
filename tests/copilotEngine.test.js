import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeJobDescription,
  buildCandidateProfile,
  classifyQuestion,
  generateInterviewResponse,
  isQuestion,
  scoreTranscript,
} from '../src/copilotEngine.js';

test('detects and classifies interview questions', () => {
  assert.equal(isQuestion('Tell me about a difficult client'), true);
  assert.equal(isQuestion('I managed lifecycle marketing.'), false);
  assert.equal(classifyQuestion('Tell me about a time you handled conflict').type, 'behavioral');
  assert.equal(classifyQuestion('How would you debug a React API issue?').type, 'technical');
});

test('builds a profile and generates a grounded response', () => {
  const profile = buildCandidateProfile({
    resume: 'Led an SEO program that increased qualified pipeline by 31%. Built dashboards in SQL and Looker.',
  });
  const jobAnalysis = analyzeJobDescription('Need SEO, SQL, lifecycle marketing, analytics, executive communication.');
  const response = generateInterviewResponse({
    question: 'What is your greatest strength?',
    profile,
    jobAnalysis,
  });

  assert.ok(profile.strengths.includes('seo'));
  assert.equal(response.type, 'Behavioral');
  assert.match(response.fullAnswer, /Situation:/);
  assert.ok(response.confidence >= 80);
  assert.equal(response.followUps.length, 3);
});

test('scores transcript coaching signals', () => {
  const score = scoreTranscript('Um I basically led the project and you know delivered results');
  assert.equal(score.fillerWords, 3);
  assert.ok(score.clarity < 100);
});
