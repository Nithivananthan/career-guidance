import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiZap, FiCheck, FiCircle, FiExternalLink, FiTarget } from 'react-icons/fi';

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [careerInput, setCareerInput] = useState('');

  useEffect(() => {
    fetchMyRoadmap();
  }, []);

  const fetchMyRoadmap = async () => {
    try {
      const { data } = await axios.get('/api/roadmaps/my');
      setRoadmap(data.roadmap);
    } catch (err) { /* No active roadmap */ }
    setLoading(false);
  };

  const handleGenerate = async () => {
    if (!careerInput) return toast.error("Enter a target career domain");
    setGenerating(true);
    try {
      const { data } = await axios.post('/api/roadmaps/generate', { careerTitle: careerInput });
      setRoadmap(data.roadmap);
      toast.success("AI Roadmap Generated!");
    } catch (err) {
      toast.error("Failed to generate roadmap.");
    } finally { setGenerating(false); }
  };

  const toggleMilestone = async (month, current) => {
    try {
      const { data } = await axios.patch(`/api/roadmaps/milestone/${month}`, { isCompleted: !current });
      setRoadmap(data.roadmap);
    } catch { toast.error("Update failed"); }
  };

  if (loading) return <div className="min-h-screen bg-[#0f1115] flex items-center justify-center"><div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-black mb-2">AI Learning <span className="text-blue-500">Roadmap</span></h1>
          <p className="text-gray-400">Personalized 6-month journey to master your chosen domain.</p>
        </div>

        {/* Input Section */}
        <div className="bg-[#1c1f26] p-8 rounded-3xl border border-white/5 mb-10 shadow-xl">
          <label className="text-xs font-black text-gray-500 uppercase tracking-widest block mb-4">Target Career Domain</label>
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              className="flex-1 bg-black/20 border border-white/10 p-4 rounded-xl outline-none focus:border-blue-500 transition"
              placeholder="e.g. MERN Stack Developer, Data Analyst..."
              value={careerInput}
              onChange={(e) => setCareerInput(e.target.value)}
            />
            <button 
              onClick={handleGenerate} 
              disabled={generating}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition"
            >
              {generating ? 'AI Thinking...' : <><FiZap /> Generate</>}
            </button>
          </div>
        </div>

        {roadmap && (
          <div className="animate-in fade-in duration-700">
            {/* Progress Bar */}
            <div className="bg-[#1c1f26] p-6 rounded-2xl border border-white/5 mb-10">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-xl font-bold">{roadmap.title}</h2>
                <span className="text-blue-500 font-black">{roadmap.progressPercentage}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${roadmap.progressPercentage}%` }}></div>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-6">
              {roadmap.milestones.map((m) => (
                <div key={m.month} className={`bg-[#1c1f26] p-6 rounded-2xl border transition-all ${m.isCompleted ? 'border-emerald-500/30 opacity-60' : 'border-white/5'}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <span className="text-blue-500 text-[10px] font-black uppercase tracking-widest">Month {m.month}</span>
                      <h3 className="text-lg font-bold mt-1">{m.title}</h3>
                      <p className="text-gray-400 text-sm mt-2 leading-relaxed">{m.description}</p>
                      
                      <div className="mt-4 flex flex-wrap gap-2">
                        {m.resources?.map((res, i) => (
                          <a key={i} href={res.url} target="_blank" className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 hover:bg-white/10 transition">
                            {res.title} <FiExternalLink size={12} />
                          </a>
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={() => toggleMilestone(m.month, m.isCompleted)}
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${m.isCompleted ? 'bg-emerald-500 border-emerald-500' : 'border-white/10 text-gray-600'}`}
                    >
                      <FiCheck />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}