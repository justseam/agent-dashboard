import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import type { Agent, SubAgent } from '../types';
import { availableIcons, getIcon } from '../utils/icons';

const accentColors = [
  '#3b82f6', '#0ea5e9', '#10b981', '#f59e0b',
  '#ef4444', '#8b5cf6', '#ec4899', '#f97316',
];

interface AddAgentModalProps {
  onClose: () => void;
  onSave: (agent: Agent) => void;
}

export default function AddAgentModal({ onClose, onSave }: AddAgentModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Bot');
  const [color, setColor] = useState(accentColors[0]);
  const [subAgents, setSubAgents] = useState<SubAgent[]>([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');

  const handleSave = () => {
    if (!name.trim()) return;
    const agent: Agent = {
      id: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      name: name.trim(),
      icon,
      description: description.trim(),
      color,
      subAgents: subAgents.length > 0 ? subAgents : undefined,
    };
    onSave(agent);
    onClose();
  };

  const addSubAgent = () => {
    if (!newSubName.trim()) return;
    setSubAgents(prev => [
      ...prev,
      {
        id: newSubName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        name: newSubName.trim(),
        description: newSubDesc.trim(),
        icon: 'Bot',
      },
    ]);
    setNewSubName('');
    setNewSubDesc('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-surface border border-border rounded-xl p-6 mx-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-text-primary">New Agent</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-surface-hover transition-colors cursor-pointer">
            <X size={18} className="text-text-secondary" />
          </button>
        </div>

        {/* Name */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g., DevOps"
            className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Description</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="What does this agent do?"
            className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Icon */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Icon</label>
          <div className="flex flex-wrap gap-1.5">
            {availableIcons.map(iconName => {
              const IconComp = getIcon(iconName);
              return (
                <button
                  key={iconName}
                  onClick={() => setIcon(iconName)}
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    icon === iconName
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-border hover:border-text-secondary bg-bg'
                  }`}
                >
                  <IconComp size={16} className={icon === iconName ? 'text-blue-400' : 'text-text-secondary'} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Color */}
        <div className="mb-5">
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Accent Color</label>
          <div className="flex gap-2">
            {accentColors.map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full transition-all cursor-pointer ${
                  color === c ? 'ring-2 ring-offset-2 ring-offset-surface scale-110' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: c, ringColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Sub-agents */}
        <div className="mb-5">
          <label className="block text-xs font-medium text-text-secondary mb-1.5">Sub-Agents</label>
          {subAgents.length > 0 && (
            <div className="space-y-1.5 mb-3">
              {subAgents.map((sub, i) => (
                <div key={sub.id} className="flex items-center gap-2 bg-bg rounded-lg px-3 py-2 border border-border">
                  <span className="text-xs text-text-primary flex-1">{sub.name}</span>
                  <button
                    onClick={() => setSubAgents(prev => prev.filter((_, idx) => idx !== i))}
                    className="p-1 hover:bg-surface-hover rounded cursor-pointer"
                  >
                    <Trash2 size={12} className="text-text-secondary" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={newSubName}
              onChange={e => setNewSubName(e.target.value)}
              placeholder="Sub-agent name"
              className="flex-1 bg-bg border border-border rounded-lg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-secondary outline-none focus:border-blue-500"
              onKeyDown={e => e.key === 'Enter' && addSubAgent()}
            />
            <input
              type="text"
              value={newSubDesc}
              onChange={e => setNewSubDesc(e.target.value)}
              placeholder="Description"
              className="flex-1 bg-bg border border-border rounded-lg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-secondary outline-none focus:border-blue-500"
              onKeyDown={e => e.key === 'Enter' && addSubAgent()}
            />
            <button
              onClick={addSubAgent}
              disabled={!newSubName.trim()}
              className="p-1.5 rounded-lg bg-surface-hover hover:bg-border transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-default"
            >
              <Plus size={14} className="text-text-secondary" />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            Create Agent
          </button>
        </div>
      </div>
    </div>
  );
}
