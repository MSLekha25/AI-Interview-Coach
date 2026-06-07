import React, { useState } from 'react';
import { motion } from 'framer-motion';

const MockInterview = () => {
  const [inSession, setInSession] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(1);

  return (
    <div className="max-w-4xl mx-auto mt-10">
      {!inSession ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-10 text-center shadow-2xl"
        >
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            AI Mock Interview
          </h1>
          <p className="text-slate-400 mb-8 text-lg">
            Test your knowledge with an AI-simulated interview session tailored to your resume and the job description.
          </p>
          
          <div className="flex justify-center gap-6 mb-10">
            <div className="text-left">
              <label className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
              <select className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 w-48">
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
            <div className="text-left">
              <label className="block text-sm font-medium text-slate-300 mb-2">Questions</label>
              <select className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 w-48">
                <option>5 Questions</option>
                <option>10 Questions</option>
                <option>20 Questions</option>
              </select>
            </div>
          </div>

          <button 
            onClick={() => setInSession(true)}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-full font-bold text-lg shadow-lg hover:shadow-blue-500/25 transition-all transform hover:-translate-y-1"
          >
            Start Interview
          </button>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-8 shadow-2xl"
        >
          <div className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
            <span className="text-blue-400 font-semibold tracking-wider uppercase">Question {currentQuestion} of 5</span>
            <span className="text-rose-400 font-mono text-xl bg-rose-500/10 px-4 py-1 rounded-full border border-rose-500/20">02:45</span>
          </div>
          
          <h2 className="text-2xl font-bold text-slate-100 mb-6">Explain the difference between React Virtual DOM and the Real DOM?</h2>
          
          <textarea 
            className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all mb-6 resize-none"
            placeholder="Type your answer here..."
          ></textarea>
          
          <div className="flex justify-between">
            <button 
              onClick={() => setInSession(false)}
              className="px-6 py-2 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors"
            >
              End Session
            </button>
            <button 
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shadow-lg shadow-blue-500/20"
            >
              Submit Answer & Next
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MockInterview;
