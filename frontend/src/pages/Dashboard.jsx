import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiClock, FiActivity, FiStar, FiLoader } from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [uploadedJD, setUploadedJD] = useState(null);
  const [jdInputMode, setJdInputMode] = useState('file'); // 'file' or 'text'
  const [jdText, setJdText] = useState('');

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/analytics`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append(type, file);
    
    try {
      const endpoint = type === 'resume' ? '/resume/upload' : '/jd/upload';
      await axios.post(`${import.meta.env.VITE_API_URL}${endpoint}`, formData, {
        headers: { 
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (type === 'resume') {
          setUploadedResume(file.name);
      } else {
          setUploadedJD(file.name);
      }

    } catch (err) {
      console.error(err);
      alert(`Failed to upload ${type}`);
    } finally {
      setUploading(false);
    }
  };

  const handleTextJdUpload = () => {
      if (!jdText.trim()) return;
      const file = new File([jdText], "pasted-jd.txt", { type: "text/plain" });
      const mockEvent = { target: { files: [file] } };
      handleFileUpload(mockEvent, 'jd');
  };

  const handleAnalyze = async () => {
      setAnalyzing(true);
      try {
          await axios.post(`${import.meta.env.VITE_API_URL}/analytics/analyze`, {}, {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          await fetchStats();
      } catch (err) {
          console.error(err);
          alert('Analysis failed. Make sure both Resume and JD are uploaded.');
      } finally {
          setAnalyzing(false);
      }
  };

  const handleGenerateQuestions = async () => {
      setGeneratingQuestions(true);
      try {
          await axios.post(`${import.meta.env.VITE_API_URL}/questions/generate`, {}, {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          navigate('/questions');
      } catch (err) {
          console.error('Failed to generate questions', err);
          alert('Failed to generate questions. Please try again.');
      } finally {
          setGeneratingQuestions(false);
      }
  };

  if (loading) return <div className="text-center py-20 text-slate-400">Loading Dashboard...</div>;

  const bothUploaded = uploadedResume && uploadedJD;
  const analysisDone = stats?.matchScore > 0 || (stats?.skillCoverage?.strong?.length > 0);

  return (
    <div className="space-y-8">
      <header className="mb-8 flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-slate-100">Welcome, {user?.name}</h1>
            <p className="text-slate-400 mt-2">Here is your interview preparation overview.</p>
        </div>
        {analysisDone && (
            <button 
                onClick={handleGenerateQuestions}
                disabled={generatingQuestions}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2"
            >
                {generatingQuestions ? <FiLoader className="animate-spin" /> : <FiStar />}
                {generatingQuestions ? 'Generating...' : 'Generate Questions'}
            </button>
        )}
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          icon={<FiCheckCircle className="text-emerald-400 w-6 h-6" />}
          title="Learned Questions"
          value={stats?.questionStatus?.learned || 0}
          bg="bg-emerald-500/10"
          border="border-emerald-500/20"
        />
        <StatCard 
          icon={<FiClock className="text-amber-400 w-6 h-6" />}
          title="Needs Revision"
          value={stats?.questionStatus?.revision || 0}
          bg="bg-amber-500/10"
          border="border-amber-500/20"
        />
        <StatCard 
          icon={<FiActivity className="text-blue-400 w-6 h-6" />}
          title="Pending Questions"
          value={stats?.questionStatus?.pending || 0}
          bg="bg-blue-500/10"
          border="border-blue-500/20"
        />
        <StatCard 
          icon={<FiStar className="text-purple-400 w-6 h-6" />}
          title="Match Score"
          value={`${stats?.matchScore || 0}%`}
          bg="bg-purple-500/10"
          border="border-purple-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-xl"
        >
          <h2 className="text-xl font-bold mb-6 text-slate-200">Upload Documents</h2>
          <div className="space-y-4 relative">
            {uploading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/80 rounded-xl backdrop-blur-sm">
                <p className="text-blue-400 font-bold animate-pulse">Uploading...</p>
              </div>
            )}
            {analyzing && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/80 rounded-xl backdrop-blur-sm">
                  <p className="text-purple-400 font-bold animate-pulse">Analyzing your profile with AI...</p>
                </div>
            )}
            
            <label className={`block p-4 border border-dashed rounded-xl text-center transition-colors ${uploadedResume ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-600 bg-slate-900/30 hover:bg-slate-800/50 cursor-pointer'}`}>
              <input type="file" className="hidden" accept=".pdf,.docx" onChange={(e) => handleFileUpload(e, 'resume')} disabled={!!uploadedResume} />
              {uploadedResume ? (
                  <div className="flex flex-col items-center justify-center text-emerald-400">
                      <FiCheckCircle className="w-8 h-8 mb-2" />
                      <p className="font-bold">Resume Uploaded</p>
                      <p className="text-xs mt-1 text-emerald-300">{uploadedResume}</p>
                  </div>
              ) : (
                  <>
                      <p className="text-slate-300 font-medium">Click to upload Resume</p>
                      <p className="text-slate-500 text-sm mt-1">PDF or DOCX</p>
                  </>
              )}
            </label>

            <div className={`p-4 border border-dashed rounded-xl transition-colors ${uploadedJD ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-600 bg-slate-900/30'}`}>
              {!uploadedJD && (
                <div className="flex justify-center mb-4 border-b border-slate-700/50 pb-2 gap-4">
                  <button onClick={() => setJdInputMode('file')} className={`text-sm font-bold ${jdInputMode === 'file' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500'}`}>Upload File</button>
                  <button onClick={() => setJdInputMode('text')} className={`text-sm font-bold ${jdInputMode === 'text' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500'}`}>Paste Text</button>
                </div>
              )}
              {uploadedJD ? (
                  <div className="flex flex-col items-center justify-center text-emerald-400">
                      <FiCheckCircle className="w-8 h-8 mb-2" />
                      <p className="font-bold">Job Description Uploaded</p>
                      <p className="text-xs mt-1 text-emerald-300">{uploadedJD}</p>
                  </div>
              ) : jdInputMode === 'file' ? (
                <label className="block text-center cursor-pointer hover:opacity-80 transition-opacity">
                  <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={(e) => handleFileUpload(e, 'jd')} />
                  <p className="text-slate-300 font-medium mt-2">Click to upload Job Description</p>
                  <p className="text-slate-500 text-sm mt-1">PDF, DOCX, or TXT</p>
                </label>
              ) : (
                <div className="flex flex-col gap-2">
                  <textarea 
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    placeholder="Paste the job description text here..."
                    className="w-full h-32 bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500"
                  ></textarea>
                  <button onClick={handleTextJdUpload} disabled={!jdText.trim() || uploading} className="py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg text-sm transition-colors disabled:opacity-50">
                    Save JD Text
                  </button>
                </div>
              )}
            </div>

            {bothUploaded && !analyzing && (
                <button onClick={handleAnalyze} className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-colors">
                    {analysisDone ? "Re-Analyze Profile" : "Start AI Analysis"}
                </button>
            )}
          </div>
        </motion.div>

        {/* Skills Overview */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-xl"
        >
          <h2 className="text-xl font-bold mb-6 text-slate-200">Skill Coverage</h2>
          {analysisDone ? (
              <div>
                <h3 className="text-sm font-semibold text-emerald-400 mb-3 uppercase tracking-wider">MATCHED (Strong Skills)</h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {stats?.skillCoverage?.strong?.length > 0 ? stats.skillCoverage.strong.map(skill => (
                    <span key={skill} className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-sm">
                      {skill}
                    </span>
                  )) : <p className="text-slate-500 text-sm">No matched skills found.</p>}
                </div>

                <h3 className="text-sm font-semibold text-red-400 mb-3 uppercase tracking-wider">MISSING (Need Focus)</h3>
                <div className="flex flex-wrap gap-2">
                  {stats?.skillCoverage?.weak?.length > 0 ? stats.skillCoverage.weak.map(skill => (
                    <span key={skill} className="px-3 py-1 bg-red-500/20 text-red-300 border border-red-500/30 rounded-full text-sm">
                      {skill}
                    </span>
                  )) : <p className="text-slate-500 text-sm">No missing skills found.</p>}
                </div>
              </div>
          ) : (
              <div className="text-center py-10 text-slate-500">
                  <FiActivity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Upload your Resume and JD to see the skill match analysis.</p>
              </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, bg, border }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className={`p-6 rounded-2xl border backdrop-blur-md ${bg} ${border} shadow-lg`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-slate-100">{value}</p>
      </div>
      <div className="p-3 bg-slate-800/50 rounded-xl">
        {icon}
      </div>
    </div>
  </motion.div>
);

export default Dashboard;
