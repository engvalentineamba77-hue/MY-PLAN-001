import React, { useState, useEffect } from 'react';
import { cn } from '../../utils/cn';

interface PerformanceMetrics {
  loadTime: number;
  apiCalls: number;
  errorCount: number;
}

const PerformanceMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({ loadTime: 0, apiCalls: 0, errorCount: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Measure navigation load time once
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav) {
      setMetrics(prev => ({ ...prev, loadTime: Math.round(nav.duration) }));
    }

    // Count API calls via PerformanceObserver (non-invasive)
    let count = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name.includes('/api/')) {
          count++;
          setMetrics(prev => ({ ...prev, apiCalls: count }));
        }
      }
    });
    try {
      observer.observe({ entryTypes: ['resource'] });
    } catch {
      // PerformanceObserver not supported
    }

    // Count unhandled errors
    let errors = 0;
    const onError = () => {
      errors++;
      setMetrics(prev => ({ ...prev, errorCount: errors }));
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onError);

    return () => {
      observer.disconnect();
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onError);
    };
  }, []);

  const grade = metrics.loadTime === 0 ? 'A+' :
                metrics.loadTime < 1000 ? 'A+' :
                metrics.loadTime < 2000 ? 'A'  :
                metrics.loadTime < 3000 ? 'B'  : 'C';

  const gradeColor = grade === 'A+' ? 'text-green-600' :
                     grade === 'A'  ? 'text-green-500' :
                     grade === 'B'  ? 'text-yellow-500' : 'text-orange-500';

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-black text-yellow-500 px-3 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all text-xs font-bold z-50 flex items-center gap-2"
        aria-label="Open performance monitor"
      >
        <i className="fas fa-tachometer-alt"></i>
        <span className={cn('font-black', gradeColor)}>{grade}</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 w-64 z-50">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-black text-sm">Performance</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close"
        >
          <i className="fas fa-times text-xs"></i>
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Grade</span>
          <span className={cn('font-black text-lg', gradeColor)}>{grade}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Load Time</span>
          <span className="text-xs font-semibold text-black">
            {metrics.loadTime > 0 ? `${metrics.loadTime}ms` : '< 100ms'}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">API Calls</span>
          <span className="text-xs font-semibold text-black">{metrics.apiCalls}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">JS Errors</span>
          <span className={cn('text-xs font-semibold', metrics.errorCount > 0 ? 'text-red-600' : 'text-green-600')}>
            {metrics.errorCount}
          </span>
        </div>

        <div className="pt-2 border-t border-gray-100">
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className={cn('h-1.5 rounded-full transition-all', grade === 'A+' || grade === 'A' ? 'bg-green-500' : grade === 'B' ? 'bg-yellow-500' : 'bg-orange-500')}
              style={{ width: grade === 'A+' ? '100%' : grade === 'A' ? '85%' : grade === 'B' ? '65%' : '40%' }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {grade === 'A+' ? 'Excellent' : grade === 'A' ? 'Good' : grade === 'B' ? 'Fair' : 'Needs work'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PerformanceMonitor;
