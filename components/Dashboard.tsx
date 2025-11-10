import React from 'react';
import { WorkflowExecutionLog, TaskType, TeamMember, TaskStatus } from '../types';
// FIX: Imported ChartPieIcon to resolve missing component error.
import { CheckCircleIcon, XCircleIcon, ClockIcon, UsersIcon, WarningIcon, ChartPieIcon } from './icons';

interface DashboardProps {
    logs: WorkflowExecutionLog[];
    team: TeamMember[];
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-surface p-6 rounded-2xl shadow-md border border-gray-200/80">
        <div className="flex items-center space-x-4">
            <div className="bg-primary/10 p-3 rounded-full">{icon}</div>
            <div>
                <p className="text-sm font-medium text-on-surface-secondary">{title}</p>
                <p className="text-2xl font-bold text-on-surface">{value}</p>
            </div>
        </div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ logs, team }) => {
    if (logs.length === 0) {
        return (
            <div className="text-center py-16 text-on-surface-secondary">
                <ChartPieIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No Data Yet</h3>
                <p className="mt-1 text-sm text-gray-500">Run a workflow to see your analytics dashboard.</p>
            </div>
        );
    }

    const totalRuns = logs.length;
    const successfulRuns = logs.filter(log => log.status === 'COMPLETED').length;
    const successRate = totalRuns > 0 ? ((successfulRuns / totalRuns) * 100).toFixed(0) : '0';
    
    const totalDuration = logs.reduce((acc, log) => acc + log.durationSeconds, 0);
    const avgDuration = totalRuns > 0 ? (totalDuration / totalRuns).toFixed(1) : '0';

    const taskCounts = team.reduce((acc, member) => {
        acc[member.id] = 0;
        return acc;
    }, {} as Record<string, number>);

    const failedTaskTypes = Object.values(TaskType).reduce((acc, type) => {
        acc[type] = 0;
        return acc;
    }, {} as Record<TaskType, number>);

    logs.forEach(log => {
        log.tasks.forEach(task => {
            if (task.assigneeId && taskCounts.hasOwnProperty(task.assigneeId)) {
                taskCounts[task.assigneeId]++;
            }
            if (task.status === TaskStatus.FAILED) {
                failedTaskTypes[task.type]++;
            }
        });
    });

    const maxWorkload = Math.max(...Object.values(taskCounts), 1);
    const maxFailures = Math.max(...Object.values(failedTaskTypes), 1);

    return (
        <div className="space-y-8 p-4 sm:p-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Success Rate" value={`${successRate}%`} icon={<CheckCircleIcon className="w-6 h-6 text-primary" />} />
                <StatCard title="Total Runs" value={totalRuns.toString()} icon={<UsersIcon className="w-6 h-6 text-primary" />} />
                <StatCard title="Avg. Duration" value={`${avgDuration}s`} icon={<ClockIcon className="w-6 h-6 text-primary" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-surface p-6 rounded-2xl shadow-md border border-gray-200/80">
                    <h3 className="text-lg font-bold text-on-surface mb-4 flex items-center"><UsersIcon className="w-5 h-5 mr-2" />Team Workload Distribution</h3>
                    <div className="space-y-3">
                        {team.map(member => (
                            <div key={member.id}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium">{member.name}</span>
                                    <span className="text-on-surface-secondary">{taskCounts[member.id]} tasks</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div className="bg-secondary h-2.5 rounded-full" style={{ width: `${(taskCounts[member.id] / maxWorkload) * 100}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                 <div className="bg-surface p-6 rounded-2xl shadow-md border border-gray-200/80">
                    <h3 className="text-lg font-bold text-on-surface mb-4 flex items-center"><WarningIcon className="w-5 h-5 mr-2" />Task Bottlenecks (Failures)</h3>
                     <div className="space-y-3">
                        {Object.entries(failedTaskTypes).map(([type, count]) => (
                            <div key={type}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium">{type}</span>
                                    <span className="text-on-surface-secondary">{count} failures</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${(count / maxFailures) * 100}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-surface p-6 rounded-2xl shadow-md border border-gray-200/80">
                <h3 className="text-lg font-bold text-on-surface mb-4">Recent Workflow Runs</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-on-surface-secondary uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Workflow Name</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Duration</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.slice(0, 5).map(log => (
                                <tr key={log.id} className="bg-white border-b">
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{log.workflowName}</th>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${log.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {log.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{new Date(log.timestamp).toLocaleString()}</td>
                                    <td className="px-6 py-4">{log.durationSeconds.toFixed(1)}s</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;