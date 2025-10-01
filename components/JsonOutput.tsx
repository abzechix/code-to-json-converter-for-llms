
import React, { useState, useEffect } from 'react';

interface JsonOutputProps {
  jsonString: string;
}

const JsonOutput: React.FC<JsonOutputProps> = ({ jsonString }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  const handleCopy = () => {
    if (jsonString) {
      navigator.clipboard.writeText(jsonString).then(() => {
        setIsCopied(true);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-300">JSON Output</h2>
        <button
          onClick={handleCopy}
          disabled={!jsonString || jsonString === '{}'}
          className="px-4 py-2 text-sm font-medium rounded-md transition-colors disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed bg-cyan-600 hover:bg-cyan-500 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-800"
        >
          {isCopied ? 'Copied!' : 'Copy to Clipboard'}
        </button>
      </div>
      <div className="flex-grow bg-gray-900 rounded-md overflow-auto p-4 border border-gray-700">
        <pre className="text-sm">
          <code className="language-json text-gray-300">
            {jsonString}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default JsonOutput;
