
import React from 'react';
import { GEORGIA_COUNTIES } from '../constants';
import type { CrimeIndexData } from '../types';

interface ControlPanelProps {
  selectedCounty: string;
  onCountyChange: (county: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  data: CrimeIndexData | null;
  onExport: () => void;
}

const SearchIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const DownloadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);


export const ControlPanel: React.FC<ControlPanelProps> = ({ selectedCounty, onCountyChange, onAnalyze, isLoading, data, onExport }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-2xl sticky top-8">
      <h2 className="text-xl font-semibold text-white mb-4">Analysis Controls</h2>
      <div className="space-y-4">
        <div>
          <label htmlFor="county-select" className="block text-sm font-medium text-gray-300 mb-2">
            Select County or City
          </label>
          <select
            id="county-select"
            value={selectedCounty}
            onChange={(e) => onCountyChange(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            disabled={isLoading}
          >
            {GEORGIA_COUNTIES.map((county) => (
              <option key={county.value} value={county.value}>
                {county.label}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={onAnalyze}
          disabled={isLoading}
          className="w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-md transition-all duration-300 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
             <>
                <SearchIcon className="w-5 h-5 mr-2" />
                Analyze Crime Risk
            </>
          )}
        </button>
         <button
          onClick={onExport}
          disabled={isLoading || !data}
          className="w-full flex items-center justify-center bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-4 rounded-md transition-all duration-300 ease-in-out disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gray-500"
        >
            <DownloadIcon className="w-5 h-5 mr-2" />
            Export as CSV
        </button>
      </div>
    </div>
  );
};
