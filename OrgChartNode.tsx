import React from 'react';
import { Personnel } from '../types';
import { UserIcon } from './icons/UserIcon';

export interface TreeNode extends Personnel {
  children: TreeNode[];
}

interface OrgChartNodeProps {
  node: TreeNode;
  onNodeClick: (person: Personnel) => void;
}

const OrgChartNode: React.FC<OrgChartNodeProps> = ({ node, onNodeClick }) => {
  return (
    <li>
      <div className="org-node" onClick={() => onNodeClick(node)}>
        {node.avatarUrl ? (
          <img
            className="h-20 w-20 rounded-full object-cover ring-2 ring-slate-200"
            src={node.avatarUrl}
            alt={node.name}
          />
        ) : (
          <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border ring-2 ring-slate-200">
            <UserIcon className="h-10 w-10" />
          </div>
        )}
        <h3 className="text-base font-bold text-slate-800 mt-3 leading-tight">{node.name}</h3>
        <p className="text-xs font-semibold text-primary-700 mt-1">
          {node.role}
          {node.customRole && <span className="block text-slate-500 text-xs font-normal">({node.customRole})</span>}
        </p>
      </div>
      {node.children && node.children.length > 0 && (
        <ul>
          {node.children.map(childNode => (
            <OrgChartNode key={childNode.id} node={childNode} onNodeClick={onNodeClick} />
          ))}
        </ul>
      )}
    </li>
  );
};

export default OrgChartNode;