import React, { useState } from 'react';
import { TeamMember } from '../types';
import { PlusIcon } from './icons';

interface TeamManagerProps {
    team: TeamMember[];
    onAddMember: (name: string, role: string) => void;
}

const Avatar: React.FC<{ member: TeamMember }> = ({ member }) => (
    <div className={`w-12 h-12 rounded-full ${member.avatarColor} flex items-center justify-center font-bold text-xl border-2 border-white`} title={member.name}>
        {member.initials}
    </div>
);

const TeamManager: React.FC<TeamManagerProps> = ({ team, onAddMember }) => {
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && role.trim()) {
            onAddMember(name.trim(), role.trim());
            setName('');
            setRole('');
            setIsAdding(false);
        }
    };

    return (
        <div className="bg-surface p-6 rounded-2xl shadow-lg border border-gray-200/80 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Team Members</h2>
                <button onClick={() => setIsAdding(!isAdding)} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    {isAdding ? 'Cancel' : 'Add Member'}
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg border mb-6 space-y-4">
                     <h3 className="font-semibold text-lg">Add New Member</h3>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-on-surface-secondary mb-1">Full Name</label>
                        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" placeholder="e.g., Jane Doe" required />
                    </div>
                     <div>
                        <label htmlFor="role" className="block text-sm font-medium text-on-surface-secondary mb-1">Role</label>
                        <input type="text" id="role" value={role} onChange={e => setRole(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" placeholder="e.g., Marketing Lead" required />
                    </div>
                    <div className="flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-medium rounded-md text-white bg-secondary hover:bg-green-700">Save Member</button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {team.map(member => (
                    <div key={member.id} className="bg-white p-4 rounded-xl border flex items-center space-x-4">
                        <Avatar member={member} />
                        <div>
                            <p className="font-bold text-lg text-on-surface">{member.name}</p>
                            <p className="text-sm text-on-surface-secondary">{member.role}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TeamManager;
