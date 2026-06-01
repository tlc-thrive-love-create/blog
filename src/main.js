import {
  analyzeJobDescription,
  buildCandidateProfile,
  generateInterviewResponse,
  isQuestion,
  scoreTranscript,
} from './copilotEngine.js';

const sampleResume = `Senior Product Marketing Manager with 7 years of experience launching B2B SaaS campaigns.
Led a lifecycle campaign that increased trial-to-paid conversion by 24% in two quarters.
Built dashboards with SQL, HubSpot, and Google Analytics to measure pipeline influence.
Managed cross-functional launches with sales, product, design, and customer success.`;

const sampleJob = `Growth Marketing Lead needed for an AI productivity company. Required skills include lifecycle marketing, conversion optimization, SEO, analytics, customer research, and executive communication. The role partners with product and sales to launch new AI collaboration features.`;

const state = {
  listening: false,
  recognition: null,
};

const elements = {
  resume: document.querySelector('#resumeInput'),
  job: document.querySelector('#jobInput'),
  company: document.querySelector('#companyInput'),
  transcript: document.querySelector('#transcriptInput'),
  profileSkills: document.querySelector('#profileSkills'),
  jobMatches: document.querySelector('#jobMatches'),
  fillerWords: document.querySelector('#fillerWords'),
  clarityScore: document.querySelector('#clarityScore'),
  mainResponse: document.querySelector('#mainResponse'),
  overlayResponse: document.querySelector('#overlayResponse'),
  analyzeHero: document.querySelector('#analyzeHero'),
  listenButton: document.querySelector('#listenButton'),
};

elements.resume.value = sampleResume;
elements.job.value = sampleJob;
elements.company.value = 'Mission: help teams work faster with responsible AI. Recent focus: enterprise copilots and workflow automation.';
elements.transcript.value = 'Tell me about a campaign you led that had measurable business impact?';

function getProfile() {
  return buildCandidateProfile({ resume: elements.resume.value });
}

function getJobAnalysis() {
  return analyzeJobDescription(elements.job.value, elements.company.value);
}

function renderResponse(container, response) {
  container.className = 'response';
  container.innerHTML = `
    <div class="response-header">
      <div>
        <span class="eyebrow">${response.type} answer</span>
        <h2>Suggested response</h2>
      </div>
      <div class="confidence">${response.confidence}% confidence</div>
    </div>
    <div class="answer-grid">
      <article><h3>Full Answer</h3><p>${response.fullAnswer}</p></article>
      <article><h3>Short Answer</h3><p>${response.shortAnswer}</p></article>
      <article><h3>Bullet Point Version</h3><ul>${response.bullets.map((item) => `<li>${item}</li>`).join('')}</ul></article>
      <article><h3>Suggested Follow-Up Questions</h3><ul>${response.followUps.map((item) => `<li>${item}</li>`).join('')}</ul></article>
    </div>
  `;
}

function updateInsights() {
  const profile = getProfile();
  const jobAnalysis = getJobAnalysis();
  const coaching = scoreTranscript(elements.transcript.value);

  elements.profileSkills.textContent = profile.strengths.length;
  elements.jobMatches.textContent = jobAnalysis.requiredSkills.length;
  elements.fillerWords.textContent = coaching.fillerWords;
  elements.clarityScore.textContent = `${coaching.clarity}%`;
}

function analyzeCurrentQuestion() {
  const profile = getProfile();
  const jobAnalysis = getJobAnalysis();
  const question = isQuestion(elements.transcript.value) ? elements.transcript.value : `${elements.transcript.value}?`;
  const response = generateInterviewResponse({ question, profile, jobAnalysis });

  renderResponse(elements.mainResponse, response);
  renderResponse(elements.overlayResponse, response);
  updateInsights();
}

function toggleListening() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    elements.transcript.value += '\nLive dictation is not supported in this browser, but pasted transcripts work.';
    updateInsights();
    return;
  }

  if (state.listening && state.recognition) {
    state.recognition.stop();
    state.listening = false;
    elements.listenButton.textContent = '🎙 Start live dictation';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.onresult = (event) => {
    const latest = Array.from(event.results).map((result) => result[0].transcript).join(' ');
    elements.transcript.value = latest;
    updateInsights();
    if (isQuestion(latest)) {
      analyzeCurrentQuestion();
    }
  };
  recognition.onend = () => {
    state.listening = false;
    elements.listenButton.textContent = '🎙 Start live dictation';
  };
  state.recognition = recognition;
  recognition.start();
  state.listening = true;
  elements.listenButton.textContent = '■ Stop listening';
}

[elements.resume, elements.job, elements.company, elements.transcript].forEach((element) => {
  element.addEventListener('input', updateInsights);
});
elements.analyzeHero.addEventListener('click', analyzeCurrentQuestion);
elements.listenButton.addEventListener('click', toggleListening);

updateInsights();
