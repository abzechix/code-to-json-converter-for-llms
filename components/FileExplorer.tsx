
import React, { useState, useRef, useEffect } from 'react';
import type { FileSystemNode, CheckboxState } from '../types';

interface FileExplorerProps {
  node: FileSystemNode;
  path: string;
  selectedPaths: Set<string>;
  onToggle: (path: string) => void;
  getCheckboxState: (path: string) => CheckboxState;
}

const FolderIcon: React.FC<{ isOpen: boolean }> = ({ isOpen }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-5 h-5 mr-2 ${isOpen ? 'text-cyan-400' : 'text-cyan-500'}`}>
    <path fillRule="evenodd" d="M2 4.75A2.75 2.75 0 0 1 4.75 2h5.5a.75.75 0 0 1 .6.3l.94 1.253a.75.75 0 0 0 .6.3H17.5A2.75 2.75 0 0 1 20 6.25v8.5A2.75 2.75 0 0 1 17.25 18H2.75A2.75 2.75 0 0 1 0 15.25V6.25c0-1.22.722-2.254 1.756-2.612C2.074 3.55 2 3.393 2 3.25v-1.5A2.75 2.75 0 0 1 4.75 2h5.5a.75.75 0 0 1 .6.3l.94 1.253a.75.75 0 0 0 .6.3H17.5A2.75 2.75 0 0 1 20 6.25v8.5A2.75 2.75 0 0 1 17.25 18H2.75A2.75 2.75 0 0 1 0 15.25V4.75Z" clipRule="evenodd" />
  </svg>
);

const FileIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2 text-gray-400">
    <path fillRule="evenodd" d="M4 2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.707a2 2 0 0 0-.586-1.414l-4-4A2 2 0 0 0 11.293 2H4Zm6 10a1 1 0 1 0-2 0v2a1 1 0 1 0 2 0v-2ZM10 6a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V7a1 1 0 0 1 1-1Z" clipRule="evenodd" />
  </svg>
);

const Checkbox: React.FC<{ state: CheckboxState; onChange: () => void }> = ({ state, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.checked = state === 'checked';
      inputRef.current.indeterminate = state === 'indeterminate';
    }
  }, [state]);

  return (
    <input
      ref={inputRef}
      type="checkbox"
      className="form-checkbox h-4 w-4 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-600 focus:ring-offset-gray-800 mr-3 cursor-pointer"
      onChange={onChange}
    />
  );
};


// FIX: Add `selectedPaths` to the props destructuring to make it available within the component scope.
const FileExplorer: React.FC<FileExplorerProps> = ({ node, path, selectedPaths, onToggle, getCheckboxState }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (node.type === 'folder') {
    const checkboxState = getCheckboxState(path);
    return (
      <div className="my-1">
        <div className="flex items-center p-1 rounded hover:bg-gray-700/50 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
          <Checkbox state={checkboxState} onChange={() => onToggle(path)} />
          <FolderIcon isOpen={isOpen} />
          <span className="flex-grow font-medium text-gray-300">{node.name}</span>
        </div>
        {isOpen && (
          <div className="pl-6 border-l-2 border-gray-700">
            {node.children.map((child) => (
              <FileExplorer
                key={child.name}
                node={child}
                path={`${path}/${child.name}`}
                selectedPaths={selectedPaths}
                onToggle={onToggle}
                getCheckboxState={getCheckboxState}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // File node
  const isSelected = selectedPaths.has(path);
  return (
    <div className="flex items-center p-1 rounded hover:bg-gray-700/50">
      <Checkbox state={isSelected ? 'checked' : 'unchecked'} onChange={() => onToggle(path)} />
      <FileIcon />
      <span className="text-gray-400">{node.name}</span>
    </div>
  );
};

export default FileExplorer;