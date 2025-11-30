
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { ResultsDisplay } from './components/ResultsDisplay';
import { getCrimeIndex } from './services/geminiService';
import type { CrimeIndexData } from './types';
import { GEORGIA_COUNTIES } from './constants';
import { Footer } from './components/Footer';

const App: React.FC = () => {
  const [selectedCounty, setSelectedCounty] = useState<string>(GEORGIA_COUNTIES[0].value);
  const [crimeData, setCrimeData] = useState<CrimeIndexData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!selectedCounty) {
      setError('Please select a county to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setCrimeData(null);
    try {
      const data = await getCrimeIndex(selectedCounty);
      setCrimeData(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedCounty]);

  const handleExport = useCallback(() => {
    if (!crimeData) return;

    const escapeCSVField = (field: string | number) => {
        const stringField = String(field);
        if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
            return `"${stringField.replace(/"/g, '""')}"`;
        }
        return stringField;
    };

    const headers = [
        'County', 'Risk Index', 'Risk Level', 'Summary', 
        'Crime Type Breakdown', 'Contributing Factors', 'Preventative Tips'
    ];

    const crimeTypes = crimeData.crimeTypeBreakdown.map(ct => `${ct.type}: ${ct.probability}%`).join('; ');
    const factors = crimeData.contributingFactors.join('; ');
    const tips = crimeData.preventativeTips.join('; ');

    const row = [
        selectedCounty,
        crimeData.riskIndex,
        crimeData.riskLevel,
        crimeData.summary,
        crimeTypes,
        factors,
        tips
    ].map(escapeCSVField).join(',');

    const csvContent = [headers.join(','), row].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        const fileName = `SafetyScout_Analysis_${selectedCounty.replace(/ /g, '_')}.csv`;
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
  }, [crimeData, selectedCounty]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-1/3 xl:w-1/4">
            <ControlPanel
              selectedCounty={selectedCounty}
              onCountyChange={setSelectedCounty}
              onAnalyze={handleAnalyze}
              isLoading={isLoading}
              data={crimeData}
              onExport={handleExport}
            />
          </aside>
          <section className="lg:w-2/3 xl:w-3/4">
            <ResultsDisplay
              data={crimeData}
              isLoading={isLoading}
              error={error}
              county={selectedCounty}
            />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
