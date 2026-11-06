import type { Profile } from './types';

export const PROFILE: Profile = {
  name: 'Huynh Thi Hai Chau',
  title: 'AI Application Engineer',
  tagline: 'AI agents & workflow automation',
  location: 'Hanoi, Vietnam',
  summary: [
    'Computer Science graduate (UIT, VNU-HCM, 2026), selected for Cohort 3 of the VinGroup Applied AI Talent Program.',
    'I build practical AI applications (AI agents, RAG chatbots and LLM API integrations) and measure them by business outcomes such as task success rate and cost per completed booking.',
    'I worked on ad click prediction (on simulated data) during a VinUniversity research internship, and I want to apply AI and automation to performance marketing. Based in Hanoi, open to full-time roles in Hanoi, Da Nang or Ho Chi Minh City.',
  ],
  education: {
    school: 'University of Information Technology, VNU-HCM',
    degree: 'B.Sc. in Computer Science',
    period: 'Oct 2022 – Jun 2026',
    gpa: '7.65 / 10',
  },
  skills: [
    {
      group: 'AI Applications',
      items: ['AI agents', 'LLM API integration (OpenAI, Gemini, Claude)', 'RAG chatbots', 'Prompt engineering', 'Tool calling', 'LangGraph', 'LangChain'],
    },
    {
      group: 'Business & Product',
      items: ['Workflow analysis', 'User interviews', 'Prototype testing', 'Product metrics', 'Cost modeling', 'Rollout planning'],
    },
    {
      group: 'Evaluation & Reporting',
      items: ['Benchmark design', 'LLM-as-a-Judge', 'Langfuse monitoring (quality, latency, cost)', 'Data-driven reporting'],
    },
    {
      group: 'Technical Foundation',
      items: ['Python', 'SQL', 'Pandas', 'REST APIs (FastAPI)', 'PostgreSQL', 'Milvus', 'Chroma', 'Git', 'Docker', 'Streamlit'],
    },
  ],
  contacts: {
    email: 'haichauht04@gmail.com',
    phone: '+84 941 393 197',
    linkedin: 'https://www.linkedin.com/in/haichauht04/',
    github: 'https://github.com/haichauht',
  },
  cvUrl: 'Huynh-Thi-Hai-Chau-CV.pdf',
};
