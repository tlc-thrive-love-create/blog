const panel = document.createElement('aside');
panel.id = 'interview-copilot-overlay';
panel.innerHTML = `
  <strong>Interview Copilot</strong>
  <p>Open the dashboard to generate tailored answers from your transcript.</p>
`;
Object.assign(panel.style, {
  position: 'fixed',
  right: '18px',
  bottom: '18px',
  width: '280px',
  zIndex: '2147483647',
  padding: '16px',
  color: '#0f172a',
  background: 'rgba(255,255,255,0.94)',
  border: '1px solid #bfdbfe',
  borderRadius: '18px',
  boxShadow: '0 24px 80px rgba(15,23,42,.22)',
  fontFamily: 'Inter, system-ui, sans-serif',
});
document.documentElement.appendChild(panel);
