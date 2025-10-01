
export interface FileNode {
  type: 'file';
  name: string;
  content: string;
}

export interface FolderNode {
  type: 'folder';
  name: string;
  children: FileSystemNode[];
}

export type FileSystemNode = FileNode | FolderNode;

export type CheckboxState = 'checked' | 'unchecked' | 'indeterminate';
