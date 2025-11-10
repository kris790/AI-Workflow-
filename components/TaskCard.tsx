
import React, { useState } from 'react';
import { Task, TaskType, TaskStatus, TeamMember, Comment } from '../types';
import { EmailIcon, CalendarIcon, ApprovalIcon, ReportIcon, GenericTaskIcon, NotificationIcon, TrashIcon, EditIcon, DragHandleIcon, LoadingSpinner, CheckCircleIcon, XCircleIcon, ChevronDownIcon, ChevronUpIcon, DownloadIcon, InformationCircleIcon, GoogleIcon, LinkIcon, WarningIcon, ChatBubbleIcon } from './icons';

interface TaskCardProps {
  task: Task;
  team: TeamMember[];
  parentTaskTitle?: string;
  onDelete: (id: string) => void;
  onUpdate: (task: Task) => void;
  onAddComment: (taskId: string, commentText: string) => void;
  onDownloadICS: (task: Task) => void;
  isFirst: boolean;
  isLast: boolean;
  isEditing: boolean;
  onStartEdit: (id: string) => void;
  onCancelEdit: () => void;
  onDragStart: () => void;
  onDragEnter: () => void;
  onDragEnd: () => void;
  isDragging: boolean;
  isWorkflowRunning: boolean;
}

const ICONS: Record<TaskType, React.FC<{className?: string}>> = {
  [TaskType.EMAIL]: EmailIcon,
  [TaskType.CALENDAR]: CalendarIcon,
  [TaskType.APPROVAL]: ApprovalIcon,
  [TaskType.REPORT]: ReportIcon,
  [TaskType.GENERIC]: GenericTaskIcon,
  [TaskType.NOTIFICATION]: NotificationIcon,
};

const ICON_COLORS: Record<TaskType, string> = {
    [TaskType.EMAIL]: 'bg-blue-100 text-blue-600',
    [TaskType.CALENDAR]: 'bg-red-100 text-red-600',
    [TaskType.APPROVAL]: 'bg-green-100 text-green-600',
    [TaskType.REPORT]: 'bg-yellow-100 text-yellow-600',
    [TaskType.GENERIC]: 'bg-gray-100 text-gray-600',
    [TaskType.NOTIFICATION]: 'bg-purple-100 text-purple-600',
};

const STATUS_STYLES: Record<TaskStatus, { border: string, bg: string, text: string }> = {
    [TaskStatus.PENDING]: { border: 'border-gray-200/80', bg: 'bg-surface', text: 'text-on-surface' },
    [TaskStatus.RUNNING]: { border: 'border-primary-focus animate-pulse-fast', bg: 'bg-blue-50', text: 'text-on-surface' },
    [TaskStatus.COMPLETED]: { border: 'border-green-500', bg: 'bg-green-50/50', text: 'text-on-surface-secondary' },
    [TaskStatus.FAILED]: { border: 'border-red-500', bg: 'bg-red-50/50', text: 'text-on-surface-secondary' },
};

const Avatar: React.FC<{ member?: TeamMember }> = ({ member }) => {
    if (!member) {
        return (
            <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center" title="Unassigned">
                 <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            </div>
        );
    }
    return (
        <div className={`w-8 h-8 rounded-full ${member.avatarColor} flex items-center justify-center font-bold text-sm border-2 border-white`} title={member.name}>
            {member.initials}
        </div>
    );
};

const TaskCard: React.FC<TaskCardProps> = ({
  task, team, parentTaskTitle, onDelete, onUpdate, onAddComment, onDownloadICS, isFirst, isLast,
  isEditing, onStartEdit, onCancelEdit, onDragStart, onDragEnter, onDragEnd,
  isDragging, isWorkflowRunning,
}) => {
  const [editedTask, setEditedTask] = useState(task);
  const [isEmailExpanded, setIsEmailExpanded] = useState(false);
  const [isCommentsExpanded, setIsCommentsExpanded] = useState(false);
  const [newComment, setNewComment] = useState("");

  const TaskIcon = ICONS[task.type] || GenericTaskIcon;
  const iconColor = ICON_COLORS[task.type] || ICON_COLORS[TaskType.GENERIC];
  const statusStyle = STATUS_STYLES[task.status] || STATUS_STYLES[TaskStatus.PENDING];
  const assignedMember = team.find(m => m.id === task.assigneeId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(editedTask);
  };
  
  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
        onAddComment(task.id, newComment.trim());
        setNewComment("");
    }
  }

  const hasMissingDescription = !task.description?.trim();
  const requiresAttention = hasMissingDescription && !isWorkflowRunning;
  const showEditButton = isEditing || requiresAttention;

  const renderStatusIcon = () => {
    switch (task.status) {
      case TaskStatus.RUNNING: return <LoadingSpinner className="w-5 h-5 text-primary" />;
      case TaskStatus.COMPLETED: return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case TaskStatus.FAILED: return <XCircleIcon className="w-5 h-5 text-red-500" />;
      default: return <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>;
    }
  };

  const renderContent = () => {
    if (isEditing) {
      return (
        <form onSubmit={handleSave} className="space-y-4">
          <input
            type="text"
            value={editedTask.title}
            onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-md"
            placeholder="Task Title"
          />
          <textarea
            value={editedTask.description}
            onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-md"
            placeholder="Task Description"
            rows={3}
          />
          <div className="grid grid-cols-2 gap-4">
            <select
                value={editedTask.type}
                onChange={(e) => setEditedTask({ ...editedTask, type: e.target.value as TaskType })}
                className="w-full p-2 border border-gray-300 rounded-md"
            >
                {Object.values(TaskType).map(type => (
                <option key={type} value={type}>{type.charAt(0) + type.slice(1).toLowerCase()}</option>
                ))}
            </select>
             <select
                value={editedTask.assigneeId || ''}
                onChange={(e) => setEditedTask({ ...editedTask, assigneeId: e.target.value || null })}
                className="w-full p-2 border border-gray-300 rounded-md"
            >
                <option value="">Unassigned</option>
                {team.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                ))}
            </select>
          </div>
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={onCancelEdit} className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover">Save</button>
          </div>
        </form>
      );
    }

    return (
      <>
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-bold text-lg text-on-surface">{task.title}</h3>
                {hasMissingDescription ? (
                    <div className="mt-2 flex items-center space-x-2 text-sm text-yellow-700 bg-yellow-50 p-2 rounded-md">
                        <InformationCircleIcon className="w-5 h-5 flex-shrink-0" />
                        <span>No description provided. Click edit to add one.</span>
                    </div>
                ) : (
                    <p className="text-sm text-on-surface-secondary mt-1">{task.description}</p>
                )}
            </div>
            {(task.type === TaskType.EMAIL || task.type === TaskType.CALENDAR) && (
                 <div className="p-1.5 bg-gray-100 rounded-full ml-2" title="Requires Google Integration">
                    <GoogleIcon className="w-4 h-4" />
                </div>
            )}
        </div>
        
        {task.status === TaskStatus.FAILED && task.executionError && (
            <div className="mt-3 flex items-center space-x-2 text-sm text-red-700 bg-red-50 p-2 rounded-md border border-red-200">
                <WarningIcon className="w-5 h-5 flex-shrink-0" />
                <span><strong>Error:</strong> {task.executionError}</span>
            </div>
        )}
        
        {task.status === TaskStatus.COMPLETED && (task.type === TaskType.EMAIL || task.type === TaskType.CALENDAR) && (
             <div className="mt-3 flex items-center space-x-2 text-sm text-green-700 bg-green-50 p-2 rounded-md border border-green-200">
                <LinkIcon className="w-5 h-5 flex-shrink-0" />
                <span><strong>Success:</strong> {task.type === TaskType.EMAIL ? "Email Sent" : "Event Created in Calendar"}.</span>
            </div>
        )}

        {task.emailContent && task.status === TaskStatus.COMPLETED && (
          <div className="mt-4">
            <button onClick={() => setIsEmailExpanded(!isEmailExpanded)} className="flex items-center text-sm font-medium text-primary hover:text-primary-hover">
              {isEmailExpanded ? <ChevronUpIcon className="w-4 h-4 mr-1" /> : <ChevronDownIcon className="w-4 h-4 mr-1" />}
              View Email
            </button>
            {isEmailExpanded && (
              <div className="mt-2 p-3 bg-gray-50 border rounded-md text-sm">
                <p><strong>Subject:</strong> {task.emailContent.subject}</p>
                <p className="mt-2 whitespace-pre-wrap"><strong>Body:</strong><br/>{task.emailContent.body}</p>
              </div>
            )}
          </div>
        )}
        
         {task.calendarEvent && task.status === TaskStatus.COMPLETED && (
             <div className="mt-4">
                 <button onClick={() => onDownloadICS(task)} className="inline-flex items-center text-sm font-medium text-primary hover:text-primary-hover">
                     <DownloadIcon className="w-4 h-4 mr-1" />
                     Download .ics
                 </button>
             </div>
        )}
      </>
    );
  };

  const opacity = isDragging ? 'opacity-30' : 'opacity-100';
  const commentCount = task.comments?.length || 0;

  return (
    <div className="relative group" draggable={!isWorkflowRunning && !isEditing}
        onDragStart={onDragStart} onDragEnter={onDragEnter} onDragEnd={onDragEnd} onDragOver={(e) => e.preventDefault()}
    >
        {!isFirst && parentTaskTitle && <div className="absolute left-9 -top-8 h-8 w-px bg-gray-300" />}

        <div className={`flex items-start space-x-4 transition-opacity ${opacity}`}>
            <div className="flex flex-col items-center self-stretch">
                 <div className="z-10 relative">
                    {renderStatusIcon()}
                 </div>
                 {!isLast && <div className="flex-grow w-px bg-gray-300" />}
            </div>

            <div className={`flex-1 p-4 rounded-xl shadow-md border-2 transition-all duration-300 ${statusStyle.border} ${statusStyle.bg} ${requiresAttention ? '!border-yellow-400' : ''}`}>
                <div className="flex justify-between items-start">
                    <div className="flex items-center">
                        <div className={`p-2 rounded-lg ${iconColor}`}> <TaskIcon className="w-5 h-5" /> </div>
                        <div className="ml-3">
                             <span className="text-sm font-semibold uppercase tracking-wider text-on-surface-secondary">{task.type}</span>
                             {parentTaskTitle && <p className="text-xs text-gray-400">Depends on: {parentTaskTitle}</p>}
                        </div>
                    </div>
                     <div className="flex items-center space-x-2">
                        <Avatar member={assignedMember} />
                        {!isWorkflowRunning && (
                            <div className={`flex items-center space-x-1 ${isEditing ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity'}`}>
                                {showEditButton && 
                                    <button 
                                        onClick={() => onStartEdit(task.id)} 
                                        className="p-1.5 text-gray-500 hover:text-primary rounded-full hover:bg-gray-100"
                                        title={requiresAttention && !isEditing ? 'Add description' : undefined}
                                    >
                                        <EditIcon className="w-5 h-5" />
                                    </button>
                                }
                                <button onClick={() => onDelete(task.id)} className="p-1.5 text-gray-500 hover:text-red-500 rounded-full hover:bg-gray-100"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        )}
                        {!isEditing && !isWorkflowRunning && (
                            <button onMouseDown={(e) => e.currentTarget.focus()} className="cursor-grab p-1.5 text-gray-400 hover:text-gray-700"><DragHandleIcon className="w-5 h-5" /></button>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    {renderContent()}
                </div>

                 <div className="mt-4 pt-4 border-t border-gray-200/80">
                    <button onClick={() => setIsCommentsExpanded(!isCommentsExpanded)} className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-800">
                        <ChatBubbleIcon className="w-5 h-5 mr-2" />
                        <span>{commentCount} Comment{commentCount !== 1 ? 's' : ''}</span>
                        {isCommentsExpanded ? <ChevronUpIcon className="w-4 h-4 ml-1" /> : <ChevronDownIcon className="w-4 h-4 ml-1" />}
                    </button>
                    {isCommentsExpanded && (
                        <div className="mt-3 space-y-3">
                            {task.comments?.map(comment => (
                                <div key={comment.id} className="text-sm">
                                    <p className="font-semibold text-on-surface">{comment.author}</p>
                                    <p className="text-on-surface-secondary">{comment.text}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{new Date(comment.timestamp).toLocaleString()}</p>
                                </div>
                            ))}
                            {task.comments?.length === 0 && <p className="text-sm text-gray-500">No comments yet.</p>}
                            <form onSubmit={handleCommentSubmit} className="flex items-center space-x-2">
                                <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Add a comment..."
                                    className="flex-grow p-2 border border-gray-300 rounded-md text-sm"
                                />
                                <button type="submit" className="px-3 py-2 text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover disabled:bg-gray-300" disabled={!newComment.trim()}>
                                    Send
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default TaskCard;
