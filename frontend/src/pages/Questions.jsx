import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiBookOpen, FiClock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const Questions = () => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    const toggleExpand = (id) => {
        if (expandedId === id) setExpandedId(null);
        else setExpandedId(id);
    };

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/questions`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setQuestions(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchQuestions();
    }, []);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/questions/${id}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setQuestions(questions.map(q => q.id === id ? { ...q, status: newStatus } : q));
        } catch (err) {
            console.error(err);
            alert('Failed to update status');
        }
    };

    if (loading) return <div className="text-center py-20 text-slate-400">Loading Questions...</div>;

    if (questions.length === 0) {
        return (
            <div className="text-center py-20">
                <FiBookOpen className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                <h2 className="text-2xl font-bold text-slate-200">No Questions Generated Yet</h2>
                <p className="text-slate-500 mt-2">Go to the Dashboard and click 'Generate Questions' to start your preparation.</p>
            </div>
        );
    }

    const getStatusIcon = (status) => {
        switch(status) {
            case 'learned': return <FiCheckCircle className="text-emerald-400" />;
            case 'learning': return <FiClock className="text-blue-400" />;
            case 'revision': return <FiAlertCircle className="text-amber-400" />;
            default: return <FiBookOpen className="text-slate-400" />;
        }
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'learned': return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
            case 'learning': return 'border-blue-500/50 bg-blue-500/10 text-blue-400';
            case 'revision': return 'border-amber-500/50 bg-amber-500/10 text-amber-400';
            default: return 'border-slate-600 bg-slate-800/50 text-slate-300';
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-100">Interview Preparation</h1>
                <p className="text-slate-400 mt-2">Master these AI-generated questions based on your profile. Click a question to see the expected answer.</p>
            </header>

            <div className="grid gap-4">
                {questions.map((q, idx) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={q.id} 
                        className={`p-6 rounded-2xl border backdrop-blur-md shadow-lg transition-colors flex flex-col gap-4 ${getStatusColor(q.status)}`}
                    >
                        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                            <div className="flex-1 cursor-pointer" onClick={() => toggleExpand(q.id)}>
                                <div className="flex gap-2 items-center mb-2">
                                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-900/50 uppercase tracking-wider">{q.category}</span>
                                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-900/50 uppercase tracking-wider">{q.difficulty}</span>
                                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-purple-500/20 text-purple-300 uppercase tracking-wider border border-purple-500/30">From: {q.origin}</span>
                                </div>
                                <h3 className="text-lg font-bold text-white hover:text-blue-400 transition-colors">{q.title}</h3>
                            </div>
                            <div className="flex items-center gap-3">
                                {getStatusIcon(q.status)}
                                <select 
                                    value={q.status} 
                                    onChange={(e) => handleStatusChange(q.id, e.target.value)}
                                    className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="learning">Learning</option>
                                    <option value="revision">Needs Revision</option>
                                    <option value="learned">Learned</option>
                                </select>
                            </div>
                        </div>
                        {expandedId === q.id && q.expected_answer && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-2 pt-4 border-t border-slate-700/50 text-slate-300 text-sm leading-relaxed"
                            >
                                <strong className="text-emerald-400">Answer:</strong>
                                <p className="mt-1 whitespace-pre-wrap">{q.expected_answer}</p>
                            </motion.div>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Questions;
