"use client";

import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { UserButton, useUser } from '@clerk/nextjs';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY as string);

const CODE_SNIPPETS = [
  `function calculateFibonacci(n) {
  if (n <= 1) return n;
  return calculateFibonacci(n - 1) + calculateFibonacci(n - 2);
}
// Explain or modify your assigned code here...`,
  `function isPalindrome(str) {
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  return cleaned === cleaned.split('').reverse().join('');
}
// Explain or modify your assigned code here...`,
  `function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}
// Explain or modify your assigned code here...`,
  `function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
// Explain or modify your assigned code here...`,
  `function flattenArray(arr) {
  return arr.reduce((flat, item) =>
    flat.concat(Array.isArray(item) ? flattenArray(item) : item), []);
}
// Explain or modify your assigned code here...`,
];

const MAX_RETAKES = 1;

export default function StudentPortal() {
  const { user } = useUser();
  const webcamRef = useRef<Webcam>(null);
  const [analysis, setAnalysis] = useState('Waiting to start exam...');
  const [isExamActive, setIsExamActive] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showTimeUpModal, setShowTimeUpModal] = useState(false);
  const [timer, setTimer] = useState(30);
  const [cameraError, setCameraError] = useState(false);

  const [codeValue, setCodeValue] = useState(
    () => CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);
  const [retakesUsed, setRetakesUsed] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isExamActive && !isSubmitted) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setIsExamActive(false);
            setTimeExpired(true);
            setShowTimeUpModal(true);
            setAnalysis('Exam time expired.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isExamActive, isSubmitted]);

  const captureAndAnalyze = useCallback(async () => {
    if (!webcamRef.current || isSubmitted) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    setAnalysis('Analyzing student focus and confidence...');

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const base64Data = imageSrc.split(',')[1];
      const imageParts = [{ inlineData: { data: base64Data, mimeType: 'image/jpeg' } }];
      const prompt = "You are an automated proctor. Briefly analyze the student's facial expression in this single frame. In one short sentence, assess their focus and confidence level.";

      const result = await model.generateContent([prompt, ...imageParts]);
      const response = await result.response;
      setAnalysis(response.text());
    } catch {
      setAnalysis('Analysis paused (rate limit). Explanation still recorded manually.');
    }
  }, [isSubmitted]);

  useEffect(() => {
    let analysisInterval: NodeJS.Timeout;
    if (isExamActive && !isSubmitted) {
      analysisInterval = setInterval(captureAndAnalyze, 20000);
    }
    return () => clearInterval(analysisInterval);
  }, [isExamActive, isSubmitted, captureAndAnalyze]);

  const confirmStartExam = () => {
    setShowConfirmModal(false);
    const lines = codeValue.split('\n').filter(line => line.trim() !== '').length;
    const charCount = codeValue.length;
    const calculatedSeconds = Math.max(25, Math.floor(20 + (lines * 5) + (charCount / 8)));

    setTimer(calculatedSeconds);
    setIsExamActive(true);
    setTimeExpired(false);
    setAnalysis(`Exam started. Allocated ${calculatedSeconds}s based on assigned code size.`);
  };

  const recordSubmission = (status: string, score: number, feedback: string) => {
    const studentName = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Student Candidate";
    const newSubmission = {
      id: Date.now(),
      name: studentName,
      code: codeValue,
      score,
      status,
      feedback,
    };

    const existingSubmissions = JSON.parse(localStorage.getItem('vivaguard_submissions') || '[]');
    localStorage.setItem('vivaguard_submissions', JSON.stringify([newSubmission, ...existingSubmissions]));
  };

  const submitCode = () => {
    setIsSubmitted(true);
    setIsExamActive(false);

    const hasFailedAnalysis = analysis.toLowerCase().includes('fail') ||
                              analysis.toLowerCase().includes('wait') ||
                              analysis.toLowerCase().includes('paused') ||
                              analysis.toLowerCase().includes('error');

    const isDefaultCode = CODE_SNIPPETS.some(s => s.trim() === codeValue.trim());

    let status = "Explained Perfectly";
    let score = 95;

    if (hasFailedAnalysis || isDefaultCode) {
      status = "Fault Detected";
      score = 45;
    }

    recordSubmission(
      status,
      score,
      hasFailedAnalysis ? "Telemetry analysis unavailable / No proper explanation recorded." : analysis
    );
  };

  const handleRetake = () => {
    setShowTimeUpModal(false);
    setTimeExpired(false);
    setRetakesUsed((prev) => prev + 1);

    const lines = codeValue.split('\n').filter(line => line.trim() !== '').length;
    const charCount = codeValue.length;
    const calculatedSeconds = Math.max(25, Math.floor(20 + (lines * 5) + (charCount / 8)));

    setTimer(calculatedSeconds);
    setIsExamActive(true);
    setAnalysis(`Retake started. Allocated ${calculatedSeconds}s.`);
  };

  const handleForceSubmit = () => {
    setShowTimeUpModal(false);
    setIsSubmitted(true);
    recordSubmission(
      "Fault Detected",
      30,
      retakesUsed > 0
        ? "Time expired after retake. Session submitted incomplete."
        : "Time expired before explanation was submitted."
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-8 font-sans relative">
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-neutral-100">Begin Assigned Explanation?</h3>
            <p className="text-sm text-neutral-400">
              Your timer is scaled to the length of your assigned code. Your webcam will record behavioral telemetry during your explanation.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 bg-neutral-800 text-neutral-300 rounded-lg hover:bg-neutral-700 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmStartExam}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 text-sm font-semibold"
              >
                Yes, Start Explanation
              </button>
            </div>
          </div>
        </div>
      )}

      {showTimeUpModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-red-900/60 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-950 border border-red-900 flex items-center justify-center text-2xl">
              ⏱
            </div>
            <h3 className="text-xl font-bold text-red-400">Time&apos;s Up!</h3>
            <p className="text-sm text-neutral-400">
              Your allocated explanation time has expired.
              {retakesUsed < MAX_RETAKES
                ? " You have one retake available, or you can submit your current attempt now."
                : " You've used your retake — this attempt will be submitted."}
            </p>
            <div className="flex flex-col gap-3 pt-2">
              {retakesUsed < MAX_RETAKES && (
                <button
                  onClick={handleRetake}
                  className="w-full px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-lg text-sm font-semibold"
                >
                  ↻ Retake Explanation ({MAX_RETAKES - retakesUsed} left)
                </button>
              )}
              <button
                onClick={handleForceSubmit}
                className="w-full px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-500 text-sm font-semibold"
              >
                Submit This Attempt
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex justify-between items-center bg-neutral-900 p-6 rounded-xl border border-neutral-800">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-red-500 tracking-wider">VIVAGUARD</h1>
            <span className="px-3 py-1 bg-red-950 text-red-400 border border-red-900/50 text-xs font-mono rounded-md">
              Student Examination Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowConfirmModal(true)}
              disabled={isExamActive || isSubmitted}
              className="px-6 py-2 bg-neutral-100 text-neutral-900 font-semibold rounded-md hover:bg-white disabled:opacity-50 text-sm"
            >
              {isSubmitted ? 'Explanation Submitted' : isExamActive ? 'Session in Progress' : '▷ Start Explanation'}
            </button>
            <UserButton afterSignOutUrl="/" />
          </div>
        </header>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-4 space-y-6">
            <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 relative">
              <div className="absolute top-6 left-6 z-10 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                <span className="text-xs font-bold tracking-widest text-red-500 uppercase">Live Analysis</span>
              </div>
              <div className="rounded-lg overflow-hidden border border-neutral-800 bg-black aspect-video flex items-center justify-center relative">
                {cameraError ? (
                  <div className="text-xs text-red-400 text-center p-4">Camera access denied.</div>
                ) : (
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    onUserMediaError={() => setCameraError(true)}
                    className="w-full h-full object-cover"
                    videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
                  />
                )}
              </div>
            </div>

            <div className={`bg-neutral-900 p-8 rounded-xl border flex flex-col items-center justify-center space-y-1 ${
              timeExpired ? 'border-red-900/60' : 'border-neutral-800'
            }`}>
              <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Assigned Timer</span>
              <span className={`text-5xl font-black font-mono tracking-tighter ${
                timeExpired ? 'text-red-500' : 'text-neutral-100'
              }`}>
                {Math.floor(timer / 60).toString().padStart(2, '0')}:{(timer % 60).toString().padStart(2, '0')}
              </span>
            </div>

            <div className="bg-neutral-900 p-6 rounded-xl border border-neutral-800 space-y-4">
              <h3 className="text-xs font-bold tracking-widest text-neutral-500 uppercase">Dunning-Kruger Metric</h3>
              <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800/50 min-h-[80px] flex items-center">
                <p className="text-sm text-neutral-400 italic">{analysis}</p>
              </div>
            </div>
          </div>

          <div className="col-span-8 bg-neutral-900 p-6 rounded-xl border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <span className="text-neutral-500">{'</>'}</span>
                  <span className="text-sm font-medium text-neutral-300">professor_assigned_code.js</span>
                </div>
                <span className="text-xs font-mono text-red-400 bg-red-950/40 px-2 py-1 rounded border border-red-900/50">
                  Assigned by Professor
                </span>
              </div>

              <textarea
                value={codeValue}
                onChange={(e) => setCodeValue(e.target.value)}
                disabled={isSubmitted || timeExpired}
                className="w-full bg-neutral-950 font-mono text-sm text-neutral-200 p-4 rounded-lg border border-neutral-800 focus:outline-none focus:border-neutral-600 resize-none min-h-[300px] disabled:opacity-60"
                placeholder="Explain or modify your assigned code here..."
              />
            </div>

            <div className="flex justify-between items-center mt-4 pt-4 border-t border-neutral-800">
              <span className="text-xs text-neutral-500 font-mono">
                {isSubmitted ? "Submitted to Professor portal successfully." : "Explain your code before the timer expires."}
              </span>
              <button
                onClick={submitCode}
                disabled={isSubmitted || !isExamActive || timeExpired}
                className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-500 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isSubmitted ? '✔ Submitted to Professor' : 'Submit Explanation'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}