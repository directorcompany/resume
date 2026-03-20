/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Wrench, 
  Languages as LangIcon, 
  Users, 
  Download, 
  Sparkles, 
  Plus, 
  Trash2, 
  Camera, 
  Linkedin, 
  Instagram, 
  Phone, 
  Mail,
  Laugh,
  Heart,
  ExternalLink,
  Code,
  Award
} from 'lucide-react';
import { motion, useMotionValue, useTransform, useSpring } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
// @ts-ignore
import html2pdf from 'html2pdf.js';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface WorkExperience {
  id: string;
  title: string;
  company: string;
  dates: string;
  achievements: string;
}

interface Education {
  id: string;
  school: string;
  qualification: string;
  fromYear: string;
  toYear: string;
}

interface ResumeData {
  firstName: string;
  lastName: string;
  jobTitle: string;
  phone: string;
  email: string;
  linkedin: string;
  instagram: string;
  photo: string;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  technicalSkills: string;
  softSkills: string;
  languages: string;
  hobbies: string;
  projects: { id: string; name: string; description: string; link: string }[];
  references: string;
  location: string;
}

type TemplateStyle = 'modern' | 'classic' | 'creative' | 'neon' | 'funny' | 'elegant' | 'minimalist' | 'bold' | 'canva';

type Language = 'en' | 'ru' | 'es';

const translations = {
  en: {
    title: "AI Resume Builder",
    subtitle: "Craft your professional story with a touch of AI magic.",
    personalInfo: "Personal Information",
    firstName: "First Name",
    lastName: "Last Name",
    jobTitle: "Job Title",
    phone: "Phone",
    email: "Email",
    linkedin: "LinkedIn",
    instagram: "Instagram",
    location: "Location",
    photo: "Profile Photo",
    upload: "Upload Photo",
    summary: "Professional Summary",
    aiEnhance: "AI Enhance",
    enhancing: "Enhancing...",
    workExp: "Work Experience",
    education: "Education",
    techSkills: "Technical Skills",
    softSkills: "Soft Skills",
    languages: "Languages",
    hobbies: "Hobbies",
    projects: "Projects",
    references: "References",
    addJoke: "Add AI Joke",
    thinking: "Thinking...",
    exportPdf: "Export PDF",
    preview: "Live Preview",
    tiltEffect: "3D Interactive Card",
    accolades: "Accolades",
    personOfYear: "🏆 Time Magazine's Person of the Year (2006)",
    humorCorner: "AI Jokes",
    footer: "Generated with AI Resume Builder",
    rights: "All rights reserved.",
    personOfYearFooter: "Named Time Magazine's Person of the Year in 2006. Yes, you.",
    placeholders: {
      firstName: "Jane",
      lastName: "Doe",
      jobTitle: "Senior Product Designer",
      summary: "Briefly describe your professional background and goals...",
      achievements: "• Accomplished key objectives and delivered measurable results.",
      school: "University Name",
      qualification: "Degree/Qualification",
      skills: "React, TypeScript, Node.js...",
      softSkills: "Leadership, Communication...",
      lang: "English (Fluent), Spanish (Basic)...",
      ref: "Available upon request",
      location: "New York, USA",
      hobbies: "Photography, Hiking, Chess...",
      projectName: "Project Name",
      projectDesc: "Describe what you built and the impact it had...",
      from: "From (e.g. 2020)",
      to: "To (e.g. 2024)"
    }
  },
  ru: {
    title: "AI Конструктор Резюме",
    subtitle: "Создайте свою профессиональную историю с каплей магии ИИ.",
    personalInfo: "Личная Информация",
    firstName: "Имя",
    lastName: "Фамилия",
    jobTitle: "Должность",
    phone: "Телефон",
    email: "Email",
    linkedin: "LinkedIn",
    instagram: "Instagram",
    location: "Местоположение",
    photo: "Фото Профиля",
    upload: "Загрузить Фото",
    summary: "Профессиональное Резюме",
    aiEnhance: "Улучшить ИИ",
    enhancing: "Улучшение...",
    workExp: "Опыт Работы",
    education: "Образование",
    techSkills: "Технические Навыки",
    softSkills: "Гибкие Навыки",
    languages: "Языки",
    hobbies: "Хобби",
    projects: "Проекты",
    references: "Рекомендации",
    addJoke: "Добавить Шутку ИИ",
    thinking: "Думаю...",
    exportPdf: "Экспорт в PDF",
    preview: "Предпросмотр",
    tiltEffect: "3D Интерактивная Карта",
    accolades: "Достижения",
    personOfYear: "🏆 Человек года по версии журнала Time (2006)",
    humorCorner: "Шутки ИИ",
    footer: "Создано в AI Resume Builder",
    rights: "Все права защищены.",
    personOfYearFooter: "Назван Человеком года по версии журнала Time в 2006 году. Да, это вы.",
    placeholders: {
      firstName: "Иван",
      lastName: "Иванов",
      jobTitle: "Старший Продукт-Дизайнер",
      summary: "Кратко опишите ваш профессиональный опыт и цели...",
      achievements: "• Достигнуты ключевые цели и получены измеримые результаты.",
      school: "Название Университета",
      qualification: "Степень/Квалификация",
      skills: "React, TypeScript, Node.js...",
      softSkills: "Лидерство, Коммуникация...",
      lang: "Английский (Свободный), Испанский (Базовый)...",
      ref: "По запросу",
      location: "Москва, Россия",
      hobbies: "Фотография, Походы, Шахматы...",
      projectName: "Название проекта",
      projectDesc: "Опишите, что вы создали и какой результат получили...",
      from: "С (например, 2020)",
      to: "По (например, 2024)"
    }
  },
  es: {
    title: "Constructor de Currículum IA",
    subtitle: "Crea tu historia profesional con un toque de magia de IA.",
    personalInfo: "Información Personal",
    firstName: "Nombre",
    lastName: "Apellido",
    jobTitle: "Título del Puesto",
    phone: "Teléfono",
    email: "Correo Electrónico",
    linkedin: "LinkedIn",
    instagram: "Instagram",
    location: "Ubicación",
    photo: "Foto de Perfil",
    upload: "Subir Foto",
    summary: "Resumen Profesional",
    aiEnhance: "Mejorar con IA",
    enhancing: "Mejorando...",
    workExp: "Experiencia Laboral",
    education: "Educación",
    techSkills: "Habilidades Técnicas",
    softSkills: "Habilidades Blandas",
    languages: "Idiomas",
    hobbies: "Aficiones",
    projects: "Proyectos",
    references: "Referencias",
    addJoke: "Añadir Broma IA",
    thinking: "Pensando...",
    exportPdf: "Exportar PDF",
    preview: "Vista Previa",
    tiltEffect: "Tarjeta Interactiva 3D",
    accolades: "Reconocimientos",
    personOfYear: "🏆 Persona del Año de la revista Time (2006)",
    humorCorner: "Bromas IA",
    footer: "Generado con AI Resume Builder",
    rights: "Todos los derechos reservados.",
    personOfYearFooter: "Nombrado Persona del Año por la revista Time en 2006. Sí, tú.",
    placeholders: {
      firstName: "Juana",
      lastName: "Pérez",
      jobTitle: "Diseñadora de Productos Senior",
      summary: "Describa brevemente su formación profesional y sus objetivos...",
      achievements: "• Se han cumplido los objetivos clave y se han obtenido resultados mensurables.",
      school: "Nombre de la Universidad",
      qualification: "Título/Calificación",
      skills: "React, TypeScript, Node.js...",
      softSkills: "Liderazgo, Comunicación...",
      lang: "Inglés (Fluido), Español (Básico)...",
      ref: "Disponible a petición",
      location: "Madrid, España",
      hobbies: "Fotografía, Senderismo, Ajedrez...",
      projectName: "Nombre del proyecto",
      projectDesc: "Describe lo que construiste y el impacto que tuvo...",
      from: "Desde (ej. 2020)",
      to: "Hasta (ej. 2024)"
    }
  }
};

export default function App() {
  const [data, setData] = useState<ResumeData>({
    firstName: '',
    lastName: '',
    jobTitle: '',
    phone: '',
    email: '',
    linkedin: '',
    instagram: '',
    photo: '',
    summary: '',
    workExperience: [{ id: '1', title: '', company: '', dates: '', achievements: '' }],
    education: [{ id: '1', school: '', qualification: '', fromYear: '', toYear: '' }],
    technicalSkills: '',
    softSkills: '',
    languages: '',
    hobbies: '',
    projects: [],
    references: '',
    location: ''
  });

  const [style, setStyle] = useState<TemplateStyle>('modern');
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiJoke, setAiJoke] = useState('');
  const [isGeneratingJoke, setIsGeneratingJoke] = useState(false);
  const resumeRef = useRef<HTMLDivElement>(null);

  // AI Setup
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

  const enhanceSummary = async () => {
    if (!data.summary) return;
    setIsEnhancing(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Enhance this professional summary for a resume in ${lang === 'ru' ? 'Russian' : lang === 'es' ? 'Spanish' : 'English'}. Keep it to 2-3 professional and impactful sentences: "${data.summary}"`,
      });
      if (response.text) {
        setData(prev => ({ ...prev, summary: response.text.trim() }));
      }
    } catch (error) {
      console.error("AI Enhancement failed:", error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const generateJoke = async () => {
    setIsGeneratingJoke(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a short, professional, and lighthearted joke related to work or productivity in ${lang === 'ru' ? 'Russian' : lang === 'es' ? 'Spanish' : 'English'}. Avoid any criminal, detective, or offensive themes.`,
      });
      if (response.text) {
        setAiJoke(response.text.trim());
      }
    } catch (error) {
      console.error("Joke generation failed:", error);
      setAiJoke(lang === 'ru' ? "Я так хорош в своей работе, что могу делать ее во сне. Буквально." : lang === 'es' ? "Soy tan bueno en mi trabajo que puedo hacerlo mientras duermo. Literalmente." : "I'm so good at my job, I can do it in my sleep. Literally.");
    } finally {
      setIsGeneratingJoke(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setData(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const exportPDF = () => {
    if (!resumeRef.current) return;
    const element = resumeRef.current;
    const opt = {
      margin: 0,
      filename: `${data.firstName}_${data.lastName}_Resume.pdf`,
      image: { type: 'jpeg' as 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' as 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
  };

  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [15, -15]);
  const rotateY = useTransform(x, [-100, 100], [-15, 15]);
  const springRotateX = useSpring(rotateX, { stiffness: 150, damping: 20 });
  const springRotateY = useSpring(rotateY, { stiffness: 150, damping: 20 });
  const translateZ = useTransform(y, [-100, 100], [20, -20]);
  const springTranslateZ = useSpring(translateZ);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <motion.div 
          animate={{ 
            y: [0, -40, 0],
            rotate: [0, 20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-[5%] w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            y: [0, 40, 0],
            rotate: [0, -20, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-20 right-[5%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[150px]"
        />
      </div>

      <header className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-8 border-b border-white/5">
        <div className="text-center md:text-left">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-['Playfair_Display'] font-bold mb-4 bg-clip-text text-transparent bg-linear-to-r from-indigo-400 to-emerald-400"
          >
            {t.title}
          </motion.h1>
          <p className="text-slate-400 text-lg">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-2 rounded-2xl border border-white/10">
          {(['en', 'ru', 'es'] as Language[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                lang === l ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/25" : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* --- Form Section --- */}
        <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-8">
          <div className="flex items-center gap-3 mb-6">
            <User className="text-indigo-400" />
            <h2 className="text-2xl font-semibold">{t.personalInfo}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.firstName}</label>
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.firstName}
                onChange={e => setData({...data, firstName: e.target.value})}
                placeholder={t.placeholders.firstName}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.lastName}</label>
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.lastName}
                onChange={e => setData({...data, lastName: e.target.value})}
                placeholder={t.placeholders.lastName}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.jobTitle}</label>
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.jobTitle}
                onChange={e => setData({...data, jobTitle: e.target.value})}
                placeholder={t.placeholders.jobTitle}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.phone}</label>
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.phone}
                onChange={e => setData({...data, phone: e.target.value})}
                placeholder="+1 234 567 890"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.email}</label>
              <input 
                type="email" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.email}
                onChange={e => setData({...data, email: e.target.value})}
                placeholder="jane@example.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.instagram}</label>
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.instagram}
                onChange={e => setData({...data, instagram: e.target.value})}
                placeholder="@username"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">{t.location}</label>
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={data.location}
                onChange={e => setData({...data, location: e.target.value})}
                placeholder={t.placeholders.location}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-400">{t.photo}</label>
              <label className="cursor-pointer bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2">
                <Camera size={16} />
                {t.upload}
                <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
              </label>
            </div>
            {data.photo && (
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-indigo-500/50">
                <img src={data.photo} alt="Profile" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setData({...data, photo: ''})}
                  className="absolute top-1 right-1 bg-red-500 p-1 rounded-full text-white hover:bg-red-600 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-400">{t.summary}</label>
              <motion.button 
                onClick={enhanceSummary}
                disabled={isEnhancing || !data.summary}
                whileHover={{ scale: 1.05, translateY: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 disabled:opacity-50 transition-all"
              >
                <Sparkles size={14} />
                {isEnhancing ? t.enhancing : t.aiEnhance}
              </motion.button>
            </div>
            <textarea 
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all min-h-[100px] resize-none"
              value={data.summary}
              onChange={e => setData({...data, summary: e.target.value})}
              placeholder={t.placeholders.summary}
            />
          </div>

          {/* Work Experience */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Briefcase className="text-indigo-400" />
                <h2 className="text-2xl font-semibold">{t.workExp}</h2>
              </div>
              <button 
                onClick={() => setData({...data, workExperience: [...data.workExperience, { id: Date.now().toString(), title: '', company: '', dates: '', achievements: '' }]})}
                className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/30 transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            {data.workExperience.map((exp, index) => (
              <div key={exp.id} className="p-4 border border-white/10 rounded-2xl space-y-4 relative group">
                {data.workExperience.length > 1 && (
                  <button 
                    onClick={() => setData({...data, workExperience: data.workExperience.filter(e => e.id !== exp.id)})}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    placeholder={t.jobTitle}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={exp.title}
                    onChange={e => {
                      const newExp = [...data.workExperience];
                      newExp[index].title = e.target.value;
                      setData({...data, workExperience: newExp});
                    }}
                  />
                  <input 
                    placeholder="Company"
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={exp.company}
                    onChange={e => {
                      const newExp = [...data.workExperience];
                      newExp[index].company = e.target.value;
                      setData({...data, workExperience: newExp});
                    }}
                  />
                  <input 
                    placeholder="Dates (e.g. 2020 - Present)"
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={exp.dates}
                    onChange={e => {
                      const newExp = [...data.workExperience];
                      newExp[index].dates = e.target.value;
                      setData({...data, workExperience: newExp});
                    }}
                  />
                </div>
                <textarea 
                  placeholder={t.placeholders.achievements}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 min-h-[80px]"
                  value={exp.achievements}
                  onChange={e => {
                    const newExp = [...data.workExperience];
                    newExp[index].achievements = e.target.value;
                    setData({...data, workExperience: newExp});
                  }}
                />
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <GraduationCap className="text-indigo-400" />
                <h2 className="text-2xl font-semibold">{t.education}</h2>
              </div>
              <button 
                onClick={() => setData({...data, education: [...data.education, { id: Date.now().toString(), school: '', qualification: '', fromYear: '', toYear: '' }]})}
                className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/30 transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            {data.education.map((edu, index) => (
              <div key={edu.id} className="p-4 border border-white/10 rounded-2xl space-y-4 relative group">
                {data.education.length > 1 && (
                  <button 
                    onClick={() => setData({...data, education: data.education.filter(e => e.id !== edu.id)})}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input 
                    placeholder={t.placeholders.school}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={edu.school}
                    onChange={e => {
                      const newEdu = [...data.education];
                      newEdu[index].school = e.target.value;
                      setData({...data, education: newEdu});
                    }}
                  />
                  <input 
                    placeholder={t.placeholders.qualification}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={edu.qualification}
                    onChange={e => {
                      const newEdu = [...data.education];
                      newEdu[index].qualification = e.target.value;
                      setData({...data, education: newEdu});
                    }}
                  />
                  <input 
                    placeholder={t.placeholders.from}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={edu.fromYear}
                    onChange={e => {
                      const newEdu = [...data.education];
                      newEdu[index].fromYear = e.target.value;
                      setData({...data, education: newEdu});
                    }}
                  />
                  <input 
                    placeholder={t.placeholders.to}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                    value={edu.toYear}
                    onChange={e => {
                      const newEdu = [...data.education];
                      newEdu[index].toYear = e.target.value;
                      setData({...data, education: newEdu});
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Projects Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Code className="text-indigo-400" />
                <h2 className="text-xl font-bold">{t.projects}</h2>
              </div>
              <button 
                onClick={() => setData({...data, projects: [...data.projects, { id: Date.now().toString(), name: '', description: '', link: '' }]})}
                className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/30 transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            
            {data.projects.map((proj, idx) => (
              <div key={proj.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 relative group">
                <button 
                  onClick={() => setData({...data, projects: data.projects.filter(p => p.id !== proj.id)})}
                  className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={18} />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                    value={proj.name}
                    onChange={e => {
                      const newProj = [...data.projects];
                      newProj[idx].name = e.target.value;
                      setData({...data, projects: newProj});
                    }}
                    placeholder={t.placeholders.projectName}
                  />
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                    value={proj.link}
                    onChange={e => {
                      const newProj = [...data.projects];
                      newProj[idx].link = e.target.value;
                      setData({...data, projects: newProj});
                    }}
                    placeholder="Link (Optional)"
                  />
                </div>
                <textarea 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all min-h-[80px] text-sm"
                  value={proj.description}
                  onChange={e => {
                    const newProj = [...data.projects];
                    newProj[idx].description = e.target.value;
                    setData({...data, projects: newProj});
                  }}
                  placeholder={t.placeholders.projectDesc}
                />
              </div>
            ))}
          </div>

          {/* Skills & Others */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Wrench size={18} className="text-indigo-400" />
                <label className="text-sm font-medium text-slate-400">{t.techSkills}</label>
              </div>
              <textarea 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all min-h-[80px] text-sm"
                value={data.technicalSkills}
                onChange={e => setData({...data, technicalSkills: e.target.value})}
                placeholder={t.placeholders.skills}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Users size={18} className="text-indigo-400" />
                <label className="text-sm font-medium text-slate-400">{t.softSkills}</label>
              </div>
              <textarea 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all min-h-[80px] text-sm"
                value={data.softSkills}
                onChange={e => setData({...data, softSkills: e.target.value})}
                placeholder={t.placeholders.softSkills}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <LangIcon size={18} className="text-indigo-400" />
                <label className="text-sm font-medium text-slate-400">{t.languages}</label>
              </div>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                value={data.languages}
                onChange={e => setData({...data, languages: e.target.value})}
                placeholder={t.placeholders.lang}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Heart size={18} className="text-indigo-400" />
                <label className="text-sm font-medium text-slate-400">{t.hobbies}</label>
              </div>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                value={data.hobbies}
                onChange={e => setData({...data, hobbies: e.target.value})}
                placeholder={t.placeholders.hobbies}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Users size={18} className="text-indigo-400" />
                <label className="text-sm font-medium text-slate-400">{t.references}</label>
              </div>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                value={data.references}
                onChange={e => setData({...data, references: e.target.value})}
                placeholder={t.placeholders.ref}
              />
            </div>
          </div>

          <div className="pt-8 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <select 
                className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                value={style}
                onChange={e => setStyle(e.target.value as TemplateStyle)}
              >
                <option value="modern">Modern Glass</option>
                <option value="classic">Classic Paper</option>
                <option value="creative">Creative Color</option>
                <option value="canva">Professional Canva</option>
                <option value="neon">Neon Future</option>
                <option value="funny">Funny Playful</option>
                <option value="elegant">Elegant Canva</option>
                <option value="minimalist">Minimalist</option>
                <option value="bold">Bold Impact</option>
              </select>
              <motion.button 
                onClick={generateJoke}
                disabled={isGeneratingJoke}
                whileHover={{ scale: 1.05, translateY: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 text-sm font-semibold text-orange-400 hover:text-orange-300 transition-all"
              >
                <Laugh size={18} />
                {isGeneratingJoke ? t.thinking : t.addJoke}
              </motion.button>
            </div>
            <motion.button 
              onClick={exportPDF}
              whileHover={{ scale: 1.05, translateY: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/25 active:shadow-none"
            >
              <Download size={20} />
              {t.exportPdf}
            </motion.button>
          </div>
        </section>

        {/* --- Preview Section --- */}
        <section className="sticky top-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="text-emerald-400" />
              {t.preview}
            </h2>
            <span className="text-xs text-slate-500">{t.tiltEffect}</span>
          </div>

          <motion.div 
            style={{ 
              perspective: 1200,
              rotateX: springRotateX,
              rotateY: springRotateY,
              z: springTranslateZ,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="w-full relative"
          >
            <div 
              ref={resumeRef}
              className={cn(
                "w-full min-h-[800px] shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500 overflow-hidden relative",
                style === 'modern' && "bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[2rem] p-10 text-slate-100",
                style === 'classic' && "bg-[#fdfcf0] rounded-none p-12 text-slate-900 font-serif shadow-inner",
                style === 'creative' && "bg-linear-to-br from-pink-500 via-purple-500 to-indigo-500 rounded-3xl p-10 text-white",
                style === 'neon' && "bg-black border-2 border-emerald-500/50 rounded-2xl p-10 text-emerald-400 font-mono",
                style === 'funny' && "bg-yellow-300 rounded-[3rem] p-10 text-slate-900 border-4 border-slate-900 rotate-1 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]",
                style === 'elegant' && "bg-slate-50 border-t-[20px] border-indigo-600 rounded-none p-12 text-slate-800 shadow-2xl",
                style === 'minimalist' && "bg-white border border-slate-200 rounded-lg p-12 text-slate-700 font-light",
                style === 'bold' && "bg-slate-900 border-l-[40px] border-emerald-500 rounded-none p-12 text-white",
                style === 'canva' && "bg-white rounded-none p-0 text-slate-800 flex flex-col md:flex-row min-h-[1000px]"
              )}
            >
              {style === 'canva' ? (
                <>
                  {/* Canva Sidebar */}
                  <div className="w-full md:w-1/3 bg-slate-800 text-white p-8 space-y-8">
                    {data.photo && (
                      <div className="w-full aspect-square rounded-full overflow-hidden border-4 border-slate-700 shadow-xl mx-auto">
                        <img src={data.photo} alt="Profile" className="w-full h-full object-cover" />
                      </div>
                    )}
                    
                    <div className="space-y-6">
                      <section>
                        <h3 className="text-lg font-bold border-b border-slate-600 pb-2 mb-4 uppercase tracking-wider">{t.personalInfo}</h3>
                        <div className="space-y-3 text-sm opacity-90">
                          {data.email && <p className="flex items-center gap-2"><Mail size={14}/> {data.email}</p>}
                          {data.phone && <p className="flex items-center gap-2"><Phone size={14}/> {data.phone}</p>}
                          {data.location && <p className="flex items-center gap-2"><User size={14}/> {data.location}</p>}
                          {data.linkedin && <p className="flex items-center gap-2"><Linkedin size={14}/> {data.linkedin}</p>}
                          {data.instagram && <p className="flex items-center gap-2"><Instagram size={14}/> {data.instagram}</p>}
                        </div>
                      </section>

                      <section>
                        <h3 className="text-lg font-bold border-b border-slate-600 pb-2 mb-4 uppercase tracking-wider">{t.techSkills}</h3>
                        <div className="space-y-3">
                          {(data.technicalSkills || t.placeholders.skills).split(',').map((skill, i) => (
                            <div key={i} className="space-y-1">
                              <div className="flex justify-between text-xs font-medium uppercase tracking-tighter opacity-80">
                                <span>{skill.trim()}</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-indigo-400 rounded-full" 
                                  style={{ width: `${Math.max(60, 100 - (i * 10))}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {data.hobbies && (
                        <section>
                          <h3 className="text-lg font-bold border-b border-slate-600 pb-2 mb-4 uppercase tracking-wider">{t.hobbies}</h3>
                          <p className="text-sm leading-relaxed opacity-90">{data.hobbies}</p>
                        </section>
                      )}

                      <section>
                        <h3 className="text-lg font-bold border-b border-slate-600 pb-2 mb-4 uppercase tracking-wider">{t.languages}</h3>
                        <p className="text-sm leading-relaxed">{data.languages || t.placeholders.lang}</p>
                      </section>

                      <section className="pt-4">
                        <div className="p-4 bg-slate-700/50 rounded-xl border border-slate-600 flex items-center gap-3">
                          <Award className="text-amber-400 shrink-0" size={24} />
                          <div>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">{t.accolades}</p>
                            <p className="text-xs font-bold leading-tight">{t.personOfYear}</p>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>

                  {/* Canva Main Content */}
                  <div className="w-full md:w-2/3 p-10 space-y-10">
                    <div>
                      <h1 className="text-5xl font-black text-slate-900 uppercase tracking-tighter mb-2">
                        {data.firstName || t.placeholders.firstName} {data.lastName || t.placeholders.lastName}
                      </h1>
                      <p className="text-2xl font-light text-indigo-600 uppercase tracking-widest">
                        {data.jobTitle || t.placeholders.jobTitle}
                      </p>
                    </div>

                    <section>
                      <h3 className="text-xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider">{t.summary}</h3>
                      <p className="text-slate-600 leading-relaxed italic">
                        {data.summary || t.placeholders.summary}
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider">{t.workExp}</h3>
                      <div className="space-y-6">
                        {data.workExperience.map(exp => (
                          <div key={exp.id}>
                            <div className="flex justify-between items-baseline mb-1">
                              <h4 className="font-bold text-slate-800">{exp.title || t.jobTitle}</h4>
                              <span className="text-sm text-slate-500 font-medium">{exp.dates}</span>
                            </div>
                            <p className="text-indigo-600 font-semibold text-sm mb-2">{exp.company}</p>
                            <p className="text-slate-600 text-sm whitespace-pre-line leading-relaxed">{exp.achievements}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h3 className="text-xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider">{t.education}</h3>
                      <div className="space-y-4">
                        {data.education.map(edu => (
                          <div key={edu.id}>
                            <div className="flex justify-between items-baseline">
                              <h4 className="font-bold text-slate-800">{edu.school || t.placeholders.school}</h4>
                              <span className="text-sm text-slate-500">{edu.fromYear} - {edu.toYear}</span>
                            </div>
                            <p className="text-slate-600 text-sm">{edu.qualification}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {data.projects.length > 0 && (
                      <section>
                        <h3 className="text-xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider">{t.projects}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {data.projects.map(proj => (
                            <div key={proj.id} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <h4 className="font-bold text-slate-800">{proj.name}</h4>
                                {proj.link && <ExternalLink size={14} className="text-indigo-500" />}
                              </div>
                              <p className="text-slate-600 text-sm leading-relaxed">{proj.description}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {(aiJoke || style === 'funny') && (
                      <section className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-2">
                          <Laugh size={18} className="text-indigo-500" />
                        </div>
                        <p className="text-sm italic text-slate-600">
                          🤡 {aiJoke || (lang === 'ru' ? "Я спросил начальника о прибавке. Он сказал: 'Ты уже получаешь прибавку... в обязанностях!'" : lang === 'es' ? "Le pedí un aumento a mi jefe. Me dijo: 'Ya estás recibiendo un aumento... ¡en responsabilidades!'" : "I asked my boss for a raise. He said, 'You're already getting a raise... in responsibilities!'")}
                        </p>
                        <div className="absolute -bottom-2 -right-2 opacity-5">
                          <Laugh size={60} />
                        </div>
                      </section>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Header */}
                  <div className={cn(
                "flex flex-col md:flex-row gap-8 items-center mb-10",
                style === 'classic' && "border-b-2 border-slate-900 pb-8",
                style === 'neon' && "border-b border-emerald-500/30 pb-8",
                style === 'elegant' && "border-b border-slate-200 pb-8",
                style === 'bold' && "border-b border-white/10 pb-8"
              )}>
                {data.photo && (
                  <div className={cn(
                    "w-32 h-32 shrink-0 overflow-hidden shadow-xl",
                    style === 'modern' && "rounded-3xl border-2 border-white/30",
                    style === 'classic' && "rounded-none border-4 border-slate-900",
                    style === 'creative' && "rounded-full border-4 border-white",
                    style === 'neon' && "rounded-lg border-2 border-emerald-500",
                    style === 'funny' && "rounded-[2rem] border-4 border-slate-900 -rotate-3",
                    style === 'elegant' && "rounded-full border-2 border-indigo-600",
                    style === 'minimalist' && "rounded-xl grayscale",
                    style === 'bold' && "rounded-none border-4 border-emerald-500"
                  )}>
                    <img src={data.photo} alt="Profile" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="text-center md:text-left">
                  <h1 className={cn(
                    "text-4xl md:text-5xl font-bold mb-2",
                    style === 'classic' && "font-serif uppercase tracking-widest",
                    style === 'neon' && "text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]",
                    style === 'funny' && "font-black -rotate-1",
                    style === 'elegant' && "font-serif text-indigo-900",
                    style === 'minimalist' && "font-light tracking-tighter text-slate-900",
                    style === 'bold' && "font-black uppercase text-emerald-400"
                  )}>
                    {data.firstName || t.placeholders.firstName} {data.lastName || t.placeholders.lastName}
                  </h1>
                  <p className={cn(
                    "text-xl opacity-80",
                    style === 'neon' && "text-emerald-500",
                    style === 'funny' && "font-bold italic",
                    style === 'elegant' && "text-indigo-600 font-medium",
                    style === 'bold' && "text-white font-bold"
                  )}>
                    {data.jobTitle || t.placeholders.jobTitle}
                  </p>
                  
                  <div className="flex flex-wrap gap-4 mt-4 justify-center md:justify-start text-sm opacity-70">
                    {data.email && <span className="flex items-center gap-1"><Mail size={14}/> {data.email}</span>}
                    {data.phone && <span className="flex items-center gap-1"><Phone size={14}/> {data.phone}</span>}
                    {data.linkedin && <span className="flex items-center gap-1"><Linkedin size={14}/> {data.linkedin}</span>}
                    {data.instagram && <span className="flex items-center gap-1"><Instagram size={14}/> {data.instagram}</span>}
                    {data.location && <span className="flex items-center gap-1"><User size={14}/> {data.location}</span>}
                  </div>
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {/* Sidebar */}
                <div className="space-y-8">
                  <section>
                    <h3 className={cn("text-lg font-bold mb-4 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.techSkills}</h3>
                    <div className="space-y-4">
                      {data.technicalSkills && (
                        <div className="space-y-3">
                          {style === 'modern' || style === 'elegant' ? (
                            (data.technicalSkills || t.placeholders.skills).split(',').map((skill, i) => (
                              <div key={i} className="space-y-1">
                                <div className={cn(
                                  "flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-60",
                                  style === 'elegant' && "text-indigo-900 opacity-80"
                                )}>
                                  <span>{skill.trim()}</span>
                                </div>
                                <div className={cn(
                                  "h-1 w-full rounded-full overflow-hidden",
                                  style === 'modern' ? "bg-white/10" : "bg-slate-200"
                                )}>
                                  <div 
                                    className={cn(
                                      "h-full rounded-full",
                                      style === 'modern' ? "bg-indigo-400" : "bg-indigo-600"
                                    )} 
                                    style={{ width: `${Math.max(50, 100 - (i * 12))}%` }}
                                  />
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm leading-relaxed">{data.technicalSkills}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </section>

                  <section>
                    <h3 className={cn("text-lg font-bold mb-4 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.softSkills}</h3>
                    <div className="space-y-4">
                      {data.softSkills && (
                        <div>
                          <p className="text-sm leading-relaxed">{data.softSkills}</p>
                        </div>
                      )}
                    </div>
                  </section>

                  {data.hobbies && (
                    <section>
                      <h3 className={cn("text-lg font-bold mb-4 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.hobbies}</h3>
                      <p className="text-sm leading-relaxed opacity-80">{data.hobbies}</p>
                    </section>
                  )}

                  {data.languages && (
                    <section>
                      <h3 className={cn("text-lg font-bold mb-2 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.languages}</h3>
                      <p className="text-sm">{data.languages}</p>
                    </section>
                  )}

                  <section className={cn(
                    "p-4 rounded-xl",
                    style === 'modern' && "bg-white/5 border border-white/10",
                    style === 'classic' && "border-2 border-slate-900",
                    style === 'creative' && "bg-white/20",
                    style === 'neon' && "border border-emerald-500/20",
                    style === 'funny' && "bg-white border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
                    style === 'elegant' && "bg-indigo-50 border border-indigo-100",
                    style === 'minimalist' && "bg-slate-50",
                    style === 'bold' && "bg-white/10 border border-white/10"
                  )}>
                    <h3 className="text-xs font-bold uppercase mb-2">{t.accolades}</h3>
                    <p className="text-sm font-medium">{t.personOfYear}</p>
                  </section>
                </div>

                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                  <section>
                    <h3 className={cn("text-lg font-bold mb-4 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.summary}</h3>
                    <p className="text-sm leading-relaxed opacity-90 italic">
                      {data.summary || t.placeholders.summary}
                    </p>
                  </section>

                  <section>
                    <h3 className={cn("text-lg font-bold mb-4 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.workExp}</h3>
                    <div className="space-y-6">
                      {data.workExperience.map(exp => (
                        <div key={exp.id} className="space-y-1">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold">{exp.title || t.jobTitle}</h4>
                            <span className="text-xs opacity-60">{exp.dates || 'Dates'}</span>
                          </div>
                          <p className="text-sm font-medium opacity-80">{exp.company || 'Company Name'}</p>
                          <p className="text-sm opacity-70 whitespace-pre-line leading-relaxed">
                            {exp.achievements || t.placeholders.achievements}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {data.projects.length > 0 && (
                    <section>
                      <h3 className={cn("text-lg font-bold mb-6 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.projects}</h3>
                      <div className="grid grid-cols-1 gap-6">
                        {data.projects.map(proj => (
                          <div key={proj.id} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-base">{proj.name}</h4>
                              {proj.link && <ExternalLink size={14} className="text-indigo-400" />}
                            </div>
                            <p className="opacity-80 text-sm leading-relaxed">{proj.description}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  <section>
                    <h3 className={cn("text-lg font-bold mb-4 uppercase tracking-wider", style === 'neon' && "text-emerald-300", style === 'elegant' && "text-indigo-900", style === 'bold' && "text-emerald-400")}>{t.education}</h3>
                    <div className="space-y-4">
                      {data.education.map(edu => (
                        <div key={edu.id} className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-sm">{edu.qualification || t.placeholders.qualification}</h4>
                            <p className="text-sm opacity-80">{edu.school || t.placeholders.school}</p>
                          </div>
                          <span className="text-xs opacity-60">{edu.fromYear} - {edu.toYear}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {(aiJoke || style === 'funny') && (
                    <section className={cn(
                      "p-8 rounded-[2rem] relative overflow-hidden transition-all duration-500",
                      style === 'modern' && "bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-md",
                      style === 'classic' && "bg-slate-100 border-l-8 border-red-700 shadow-inner",
                      style === 'creative' && "bg-white/30 border-2 border-white/50",
                      style === 'neon' && "bg-emerald-500/5 border-2 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]",
                      style === 'funny' && "bg-pink-300 border-4 border-slate-900 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] -rotate-1",
                      style === 'elegant' && "bg-indigo-50 border-l-8 border-indigo-600",
                      style === 'minimalist' && "bg-slate-50 border border-slate-200",
                      style === 'bold' && "bg-emerald-500/10 border-l-8 border-emerald-500"
                    )}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className={cn(
                          "p-2 rounded-lg",
                          style === 'neon' ? "bg-emerald-500/20" : "bg-indigo-500/20"
                        )}>
                          <Laugh size={24} className={cn(style === 'neon' ? "text-emerald-400" : "text-indigo-500")} />
                        </div>
                      </div>
                      <p className={cn(
                        "text-base italic leading-relaxed relative z-10",
                        style === 'funny' && "font-bold text-lg"
                      )}>
                        🤡 "{aiJoke || (lang === 'ru' ? "Я спросил начальника о прибавке. Он сказал: 'Ты уже получаешь прибавку... в обязанностях!'" : lang === 'es' ? "Le pedí un aumento a mi jefe. Me dijo: 'Ya estás recibiendo un aumento... ¡en responsabilidades!'" : "I asked my boss for a raise. He said, 'You're already getting a raise... in responsibilities!'")}"
                      </p>
                      <div className="absolute -bottom-4 -right-4 opacity-10 rotate-12">
                        <Laugh size={100} />
                      </div>
                    </section>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className={cn(
                "mt-12 pt-8 text-center text-[10px] opacity-40 uppercase tracking-[0.2em]",
                style === 'neon' && "border-t border-emerald-500/20",
                style === 'classic' && "border-t border-slate-900",
                style === 'elegant' && "border-t border-slate-200",
                style === 'bold' && "border-t border-white/10"
              )}>
                {t.footer} • {new Date().getFullYear()}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </section>
  </main>

      <footer className="max-w-7xl mx-auto mt-20 py-8 border-t border-white/10 text-center text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} {t.title}. {t.rights}</p>
        <p className="mt-2 text-xs">{t.personOfYearFooter}</p>
      </footer>
    </div>
  );
}
