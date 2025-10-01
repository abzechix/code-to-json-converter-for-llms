import React, { useState, useCallback } from 'react';
import { useFileSelection } from './hooks/useFileSelection';
import FileExplorer from './components/FileExplorer';
import JsonOutput from './components/JsonOutput';
import type { FileSystemNode } from './types';

// FIX: Add type assertions for 'entry' as FileSystemFileHandle and FileSystemDirectoryHandle to fix type errors when calling getFile() and recursively processing directories.
async function processDirectoryHandle(dirHandle: FileSystemDirectoryHandle): Promise<FileSystemNode[]> {
  const nodes: FileSystemNode[] = [];
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file') {
      try {
        const file = await (entry as FileSystemFileHandle).getFile();
        const content = await file.text();
        nodes.push({ type: 'file', name: entry.name, content });
      } catch (e) {
        console.warn(`Could not read file ${entry.name}:`, e);
      }
    } else if (entry.kind === 'directory') {
      const children = await processDirectoryHandle(entry as FileSystemDirectoryHandle);
      if (children.length > 0) { 
         nodes.push({ type: 'folder', name: entry.name, children });
      }
    }
  }
  nodes.sort((a, b) => {
    if (a.type === 'folder' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });
  return nodes;
}


const App: React.FC = () => {
  const [fileSystem, setFileSystem] = useState<FileSystemNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    selectedPaths,
    toggleNode,
    getCheckboxState,
    generatedJson,
    totalFiles,
    selectedFilesCount
  } = useFileSelection(fileSystem);

  const handleSelectFolder = useCallback(async () => {
    if (!('showDirectoryPicker' in window)) {
      setError('Your browser does not support the File System Access API. Please use a compatible browser like Chrome or Edge.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      // FIX: Cast 'window' to 'any' to bypass a potential TypeScript typing issue with 'showDirectoryPicker' not being recognized as a function.
      const dirHandle = await (window as any).showDirectoryPicker();
      const structure = await processDirectoryHandle(dirHandle);
      setFileSystem(structure);
    } catch (e) {
      if (e instanceof Error) {
        if (e.name !== 'AbortError') {
          setError(`Error selecting folder: ${e.message}`);
          console.error(e);
        }
      } else {
        setError('An unknown error occurred.');
        console.error(e);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col">
      <header className="bg-gray-800 p-4 border-b border-gray-700 shadow-md">
        <h1 className="text-2xl font-bold text-cyan-400">Code to JSON Converter for LLMs</h1>
        <p className="text-gray-400 mt-1">Select files and folders to generate a JSON object for easy sharing.</p>
      </header>
      <main className="flex-grow flex flex-col md:flex-row overflow-hidden">
        <div className="w-full md:w-1/3 lg:w-1/4 border-r border-gray-700 overflow-y-auto p-4 bg-gray-800/50 flex flex-col">
          <div className="flex justify-between items-center mb-4 flex-shrink-0">
             <h2 className="text-lg font-semibold text-gray-300">File Explorer</h2>
             <button
              onClick={handleSelectFolder}
              className="px-3 py-1 text-sm font-medium rounded-md transition-colors bg-cyan-600 hover:bg-cyan-500 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:bg-gray-600 disabled:cursor-wait"
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Select Folder'}
            </button>
          </div>
           <div className="flex justify-between items-center mb-4 flex-shrink-0">
            <span className="text-sm bg-cyan-900/50 text-cyan-300 px-2 py-1 rounded-full">
              {selectedFilesCount} / {totalFiles} selected
            </span>
          </div>
          <div className="pl-2 flex-grow overflow-y-auto">
            {isLoading && <div className="text-gray-400">Processing folder...</div>}
            {error && <div className="text-red-400 p-2 bg-red-900/50 rounded">{error}</div>}
            {!isLoading && fileSystem.length === 0 && !error && (
              <div className="text-center text-gray-500 mt-10">
                <p>Click "Select Folder" to load your project.</p>
              </div>
            )}
            {fileSystem.length > 0 && fileSystem.map((node) => (
              <FileExplorer
                key={node.name}
                node={node}
                path={node.name}
                selectedPaths={selectedPaths}
                onToggle={toggleNode}
                getCheckboxState={getCheckboxState}
              />
            ))}
          </div>
        </div>
        <div className="w-full md:w-2/3 lg:w-3/4 flex flex-col">
          <JsonOutput jsonString={generatedJson} />
        </div>
      </main>
    </div>
  );
};

export default App;