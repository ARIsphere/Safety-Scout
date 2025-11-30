import React from 'react';

const CompassIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 15.91L12 12l-3.91 3.91M12 12l3.91-3.91L12 12l-3.91-3.91L12 12z" />
  </svg>
);


export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg w-full">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center">
        <CompassIcon className="w-8 h-8 text-cyan-400 mr-3" />
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          Safety <span className="text-cyan-400">Scout</span>
        </h1>
      </div>
    </header>
  );
};