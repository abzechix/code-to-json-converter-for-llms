import { useState, useCallback, useMemo, useEffect } from 'react';
import type { FileSystemNode, FileNode, FolderNode, CheckboxState } from '../types';

const getAllFilePaths = (nodes: FileSystemNode[], basePath: string = ''): string[] => {
  let paths: string[] = [];
  for (const node of nodes) {
    const currentPath = basePath ? `${basePath}/${node.name}` : node.name;
    if (node.type === 'file') {
      paths.push(currentPath);
    } else {
      paths = paths.concat(getAllFilePaths(node.children, currentPath));
    }
  }
  return paths;
};

const getNodeByPath = (nodes: FileSystemNode[], path: string): FileSystemNode | null => {
  const parts = path.split('/');
  let currentNode: FileSystemNode | undefined = nodes.find(n => n.name === parts[0]);
  for (let i = 1; i < parts.length; i++) {
    if (!currentNode || currentNode.type !== 'folder') return null;
    currentNode = currentNode.children.find(n => n.name === parts[i]);
  }
  return currentNode || null;
};

export const useFileSelection = (fileSystem: FileSystemNode[]) => {
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelectedPaths(new Set());
  }, [fileSystem]);

  const allFilePaths = useMemo(() => getAllFilePaths(fileSystem), [fileSystem]);
  const totalFiles = allFilePaths.length;

  const toggleNode = useCallback((path: string) => {
    const node = getNodeByPath(fileSystem, path);
    if (!node) return;

    let pathsToToggle: string[] = [];
    if (node.type === 'file') {
      pathsToToggle.push(path);
    } else {
      pathsToToggle = getAllFilePaths(node.children, path);
    }
    
    setSelectedPaths(prevSelected => {
      const newSelected = new Set(prevSelected);
      const areAllSelected = pathsToToggle.length > 0 && pathsToToggle.every(p => newSelected.has(p));

      if (areAllSelected) {
        pathsToToggle.forEach(p => newSelected.delete(p));
      } else {
        pathsToToggle.forEach(p => newSelected.add(p));
      }
      return newSelected;
    });
  }, [fileSystem]);

  const getCheckboxState = useCallback((path: string): CheckboxState => {
    const node = getNodeByPath(fileSystem, path);
    if (!node || node.type !== 'folder') {
      return selectedPaths.has(path) ? 'checked' : 'unchecked';
    }

    const descendantFiles = getAllFilePaths(node.children, path);
    if (descendantFiles.length === 0) return 'unchecked';

    const selectedCount = descendantFiles.filter(p => selectedPaths.has(p)).length;

    if (selectedCount === 0) return 'unchecked';
    if (selectedCount === descendantFiles.length) return 'checked';
    return 'indeterminate';

  }, [fileSystem, selectedPaths]);

  const generatedJson = useMemo(() => {
    const output: { [key: string]: string } = {};
    const sortedPaths = Array.from(selectedPaths).sort();

    for (const path of sortedPaths) {
      const node = getNodeByPath(fileSystem, path);
      if (node && node.type === 'file') {
        output[path] = node.content;
      }
    }
    return JSON.stringify(output, null, 2);
  }, [selectedPaths, fileSystem]);

  return {
    selectedPaths,
    toggleNode,
    getCheckboxState,
    generatedJson,
    totalFiles,
    selectedFilesCount: selectedPaths.size,
  };
};