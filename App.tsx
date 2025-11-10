import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Task, TaskType, TaskStatus, Workflow, TeamMember, User, Notification, Comment, WorkflowExecutionLog, AIInsight } from './types';
import { generateWorkflowTasks, generateWorkflowInsights } from './services/geminiService';
import Header from './components/Header';
import TaskCard from './components/TaskCard';
import { LoadingSpinner, MagicWandIcon, PlusIcon, PlayIcon, ResetIcon, SaveIcon, GoogleIcon } from './components/icons';
import OnboardingModal from './components/OnboardingModal';
import Auth from './components/Auth';
import NotificationsPanel from './components/NotificationsPanel';
import TeamManager from './components/TeamManager';
import Dashboard from './components/Dashboard';
import AIInsights from './components/AIInsights';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const INITIAL_TEAM: TeamMember[] = [
  { id: 'user-1', name: 'Alice', role: 'Project Manager', initials: 'AP', avatarColor: 'bg-blue-300 text-blue-800' },
  { id: 'user-2', name: 'Bob', role: 'Engineering Lead', initials: 'BB', avatarColor: 'bg-green-300 text-green-800' },
  { id: 'user-3', name: 'Charlie', role: 'HR Specialist', initials: 'CD', avatarColor: 'bg-yellow-300 text-yellow-800' },
  { id: 'user-4', name: 'Diana', role: 'Finance Analyst', initials: 'DE', avatarColor: 'bg-red-300 text-red-800' },
  { id: 'user-5', name: 'Ethan', role: 'Customer Support', initials: 'EF', avatarColor: 'bg-purple-300 text-purple-800' },
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [description, setDescription] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [workflowName, setWorkflowName] = useState('My New Workflow');
  const [savedWorkflows, setSavedWorkflows] = useState<Workflow[]>([]);

  const [isWorkflowRunning, setIsWorkflowRunning] = useState(false);
  const [completedTasksCount, setCompletedTasksCount] = useState(0);
  const workflowExecutionRef = useRef<boolean>(true);
  const workflowStartTime = useRef<number>(0);

  const dragItemIndex = useRef<number | null>(null);
  const dragOverItemIndex = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);

  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  
  const [activeView, setActiveView] = useState<'workflow' | 'team' | 'dashboard'>('workflow');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationsPanelOpen, setIsNotificationsPanelOpen] = useState(false);
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);
  
  const [executionLogs, setExecutionLogs] = useState<WorkflowExecutionLog[]>([]);
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);

  const storageKey = currentUser ? `aiWorkflows_${currentUser.email}` : null;
  const logsStorageKey = currentUser ? `aiWorkflowLogs_${currentUser.email}` : null;

  useEffect(() => {
    if (currentUser) {
        // Load saved workflows
        const storedWorkflows = localStorage.getItem(storageKey!);
        setSavedWorkflows(storedWorkflows ? JSON.parse(storedWorkflows) : []);
        
        // Load execution logs
        const storedLogs = localStorage.getItem(logsStorageKey!);
        setExecutionLogs(storedLogs ? JSON.parse(storedLogs) : []);

        // Check for onboarding
        const hasCompletedOnboarding = localStorage.getItem('hasCompletedOnboarding');
        if (!hasCompletedOnboarding) {
            setIsOnboardingOpen(true);
        }
    }
  }, [currentUser, storageKey, logsStorageKey]);
  
  const handleSaveWorkflow = () => {
    if (!storageKey) return;
    if (!workflowName.trim()) {
        alert("Please enter a name for your workflow.");
        return;
    }
    const currentWorkflowId = workflowId || crypto.randomUUID();
    const workflowToSave: Workflow = { id: currentWorkflowId, name: workflowName, tasks };

    setSavedWorkflows(prev => {
        const existingIndex = prev.findIndex(w => w.id === currentWorkflowId);
        let newWorkflows;
        if (existingIndex > -1) {
            newWorkflows = [...prev];
            newWorkflows[existingIndex] = workflowToSave;
        } else {
            newWorkflows = [...prev, workflowToSave];
        }
        localStorage.setItem(storageKey, JSON.stringify(newWorkflows));
        return newWorkflows;
    });

    if (!workflowId) {
        setWorkflowId(currentWorkflowId);
    }
    alert(`Workflow "${workflowName}" saved!`);
  };

  const handleLoadWorkflow = (id: string) => {
    const workflowToLoad = savedWorkflows.find(w => w.id === id);
    if (workflowToLoad) {
        setWorkflowId(workflowToLoad.id);
        setWorkflowName(workflowToLoad.name);
        setTasks(workflowToLoad.tasks.map(t => ({...t, status: TaskStatus.PENDING, executionError: undefined})));
        handleResetWorkflow();
        setEditingTaskId(null);
        setDescription('');
        setActiveView('workflow');
    }
  };

  const handleNewWorkflow = () => {
    setWorkflowId(null);
    setWorkflowName("My New Workflow");
    setTasks([]);
    setDescription('');
    setError(null);
    handleResetWorkflow();
  };

  const examplePrompts = [
    "Onboard a new employee: send welcome email from Charlie in HR, schedule a 30-day check-in with Alice the manager, and get their laptop setup by Bob in Engineering.",
    "Process a customer refund request: create a support ticket for Ethan, notify Diana in finance for approval, and email the customer upon completion.",
    "Generate a weekly sales report: pull data from CRM, create a summary document for Alice, and email it to the management team."
  ];

  const handleGenerateWorkflow = useCallback(async () => {
    if (!description.trim()) {
      setError("Please provide a workflow description.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setTasks([]);
    setWorkflowId(null);
    handleResetWorkflow();

    try {
      const generatedTasks = await generateWorkflowTasks(description, team);
      const tasksWithIdsAndStatus = generatedTasks.map(task => ({
        ...task,
        id: crypto.randomUUID(),
        status: TaskStatus.PENDING,
        comments: [],
      }));
      setTasks(tasksWithIdsAndStatus);
      setWorkflowName(`Workflow for: ${description.substring(0, 30)}...`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [description, team]);
  
  const handleRunWorkflow = useCallback(async () => {
    setIsWorkflowRunning(true);
    setEditingTaskId(null);
    setAiInsight(null);
    workflowExecutionRef.current = true;
    workflowStartTime.current = Date.now();
  
    let finalStatus: 'COMPLETED' | 'FAILED' = 'COMPLETED';

    for (let i = 0; i < tasks.length; i++) {
      if (!workflowExecutionRef.current) {
        finalStatus = 'FAILED'; 
        break;
      }
      
      const task = tasks[i];
      setTasks(currentTasks => currentTasks.map((t, index) => index === i ? { ...t, status: TaskStatus.RUNNING } : t));
      await sleep(1500);
  
      if (!workflowExecutionRef.current) {
         finalStatus = 'FAILED'; 
         break;
      }
  
      if ((task.type === TaskType.EMAIL || task.type === TaskType.CALENDAR) && !isGoogleConnected) {
        setTasks(currentTasks => currentTasks.map((t, index) => index === i ? { ...t, status: TaskStatus.FAILED, executionError: 'Failed: Google account not connected.' } : t));
        setCompletedTasksCount(count => count + 1);
        finalStatus = 'FAILED';
        break;
      }

      const success = Math.random() > 0.1;
      const taskFinalStatus = success ? TaskStatus.COMPLETED : TaskStatus.FAILED;
      const executionError = !success ? 'An unknown error occurred during execution.' : undefined;
  
      setTasks(currentTasks => currentTasks.map((t, index) => index === i ? { ...t, status: taskFinalStatus, executionError } : t));
      setCompletedTasksCount(count => count + 1);
  
      if (!success) {
        finalStatus = 'FAILED';
        break;
      }
    }

    const durationSeconds = (Date.now() - workflowStartTime.current) / 1000;
    const finalTasks = [...tasks]; 
    setTasks(currentTasks => {
        const newLog: WorkflowExecutionLog = {
            id: crypto.randomUUID(),
            workflowName,
            status: finalStatus,
            timestamp: new Date().toISOString(),
            durationSeconds,
            tasks: currentTasks,
        };
        
        setExecutionLogs(prevLogs => {
            const updatedLogs = [newLog, ...prevLogs];
            if(logsStorageKey) localStorage.setItem(logsStorageKey, JSON.stringify(updatedLogs));
            return updatedLogs;
        });
        
        setAiInsight({ isLoading: true, suggestion: null, error: null });
        generateWorkflowInsights(newLog).then(suggestion => {
            setAiInsight({ isLoading: false, suggestion, error: null });
        }).catch(err => {
            setAiInsight({ isLoading: false, suggestion: null, error: err.message });
        });

        return currentTasks;
    });
  
    setIsWorkflowRunning(false);
  }, [tasks, isGoogleConnected, workflowName, logsStorageKey]);

  const handleResetWorkflow = useCallback(() => {
    workflowExecutionRef.current = false;
    setIsWorkflowRunning(false);
    setCompletedTasksCount(0);
    setAiInsight(null);
    setTasks(currentTasks => currentTasks.map(t => ({ ...t, status: TaskStatus.PENDING, executionError: undefined })));
  }, []);
  
  const handleDeleteTask = (id: string) => setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
  
  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(currentTasks => currentTasks.map(t => (t.id === updatedTask.id ? updatedTask : t)));
    setEditingTaskId(null);
  };
  
  const handleAddTask = () => {
    const newTask: Task = {
        id: crypto.randomUUID(),
        title: 'New Task',
        description: '',
        type: TaskType.GENERIC,
        status: TaskStatus.PENDING,
        assigneeId: null,
        comments: [],
    };
    setTasks(currentTasks => [...currentTasks, newTask]);
    setEditingTaskId(newTask.id);
  };

  const handleUseExample = (prompt: string) => setDescription(prompt);
  
  const handleDragStart = (index: number) => {
    dragItemIndex.current = index;
    setTimeout(() => setIsDragging(true), 0);
  };

  const handleDragEnter = (index: number) => dragOverItemIndex.current = index;

  const handleDragEnd = () => {
    if (dragItemIndex.current !== null && dragOverItemIndex.current !== null && dragItemIndex.current !== dragOverItemIndex.current) {
        const newTasks = [...tasks];
        const [reorderedItem] = newTasks.splice(dragItemIndex.current, 1);
        newTasks.splice(dragOverItemIndex.current, 0, reorderedItem);
        setTasks(newTasks);
    }
    dragItemIndex.current = null;
    dragOverItemIndex.current = null;
    setIsDragging(false);
  };
  
  const handleStartTour = () => {
    setOnboardingStep(0);
    setIsOnboardingOpen(true);
  };

  const handleCloseTour = () => {
    setIsOnboardingOpen(false);
    localStorage.setItem('hasCompletedOnboarding', 'true');
  };
  
  const handleDownloadICS = (task: Task) => {
    if (!task.calendarEvent) return;
    const { eventTitle, eventDescription, durationInMinutes } = task.calendarEvent;
    const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + durationInMinutes * 60000);

    const icsContent = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AIWorkflow//EN', 'BEGIN:VEVENT',
      `UID:${crypto.randomUUID()}@aiworkflow.com`, `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(startTime)}`, `DTEND:${formatDate(endTime)}`,
      `SUMMARY:${eventTitle}`, `DESCRIPTION:${eventDescription.replace(/\n/g, '\\n')}`,
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${eventTitle.replace(/ /g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleLogout = () => {
    setCurrentUser(null);
    setTasks([]);
    setSavedWorkflows([]);
    handleNewWorkflow();
  };

  const handleAddComment = (taskId: string, commentText: string) => {
    const newComment: Comment = {
        id: crypto.randomUUID(),
        author: currentUser?.email || 'User',
        text: commentText,
        timestamp: new Date().toISOString(),
    };
    setTasks(currentTasks => currentTasks.map(t => 
        t.id === taskId ? { ...t, comments: [...(t.comments || []), newComment] } : t
    ));
  };
  
  const handleAddTeamMember = (name: string, role: string) => {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
    const colors = ['bg-blue-300', 'bg-green-300', 'bg-yellow-300', 'bg-red-300', 'bg-purple-300', 'bg-pink-300'];
    const newMember: TeamMember = {
        id: crypto.randomUUID(),
        name,
        role,
        initials,
        avatarColor: `${colors[team.length % colors.length]} text-black/70`,
    };
    setTeam(currentTeam => [...currentTeam, newMember]);
  };
  
  const handleSetView = (view: 'workflow' | 'team' | 'dashboard') => {
    setIsNotificationsPanelOpen(false);
    setActiveView(view);
  };

  const handleShowNotifications = () => {
    setIsNotificationsPanelOpen(prev => !prev);
    setNotifications(prev => prev.map(n => ({...n, isRead: true})));
  };

  if (!currentUser) {
    return <Auth onAuth={setCurrentUser} />;
  }

  const progress = tasks.length > 0 ? (completedTasksCount / tasks.length) * 100 : 0;
  
  const getHighlightClass = (step: number) => {
    return onboardingStep === step && isOnboardingOpen
      ? 'relative z-30 ring-4 ring-primary-focus ring-offset-2 ring-offset-background transition-all duration-300 rounded-2xl'
      : '';
  };

  const renderContent = () => {
    switch(activeView) {
        case 'team':
            return <TeamManager team={team} onAddMember={handleAddTeamMember} />;
        case 'dashboard':
            return <Dashboard logs={executionLogs} team={team} />;
        case 'workflow':
        default:
            return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className={`bg-surface p-6 rounded-2xl shadow-lg border border-gray-200/80 sticky top-24`}>
                  <div className={` ${getHighlightClass(1)}`}>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h2 className="text-2xl font-bold">Describe Your Workflow</h2>
                        <p className="text-on-surface-secondary">Let our AI assistant map out the steps for you.</p>
                      </div>
                      <button onClick={handleNewWorkflow} className="text-sm text-primary hover:text-primary-hover font-medium">Start New</button>
                    </div>

                    <textarea id="workflow-description" value={description} onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g., When a new customer signs up, send them a welcome email..."
                      className="w-full h-40 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition duration-200 resize-none"
                      disabled={isLoading || isWorkflowRunning}
                    />
                    
                    <div className="mt-4">
                      <p className="text-sm font-medium text-on-surface-secondary mb-2">Or try an example:</p>
                      <div className="flex flex-wrap gap-2">
                        {examplePrompts.map((prompt, index) => (
                          <button key={index} onClick={() => handleUseExample(prompt)} disabled={isLoading || isWorkflowRunning} className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1 rounded-full transition-colors disabled:opacity-50">
                            Example {index + 1}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button id="generate-workflow-btn" onClick={handleGenerateWorkflow} disabled={isLoading || !description.trim() || isWorkflowRunning}
                      className={`mt-6 w-full bg-primary text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-focus disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 ${getHighlightClass(2)}`}
                    >
                      {isLoading ? <><LoadingSpinner className="w-5 h-5 mr-2" />Generating...</> : <><MagicWandIcon className="w-5 h-5 mr-2" />Generate Workflow</>}
                    </button>
                  </div>
                  
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-2 text-on-surface">Integrations</h3>
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <GoogleIcon className="w-6 h-6" />
                          <span className="font-medium text-on-surface">Google</span>
                        </div>
                        <button onClick={() => setIsGoogleConnected(!isGoogleConnected)}
                          className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${ isGoogleConnected ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200' }`}
                        >
                          {isGoogleConnected ? 'Disconnect' : 'Connect'}
                        </button>
                      </div>
                      {isGoogleConnected && <p className="text-xs text-gray-500 mt-2">Connected. Email and Calendar tasks will now be executed.</p>}
                    </div>
                  </div>
                </div>

                <div className={`bg-surface p-6 rounded-2xl shadow-lg border border-gray-200/80 min-h-[60vh] ${getHighlightClass(3)} ${getHighlightClass(4)}`}>
                  <div className="text-center mb-4">
                    <input type="text" value={workflowName} onChange={(e) => setWorkflowName(e.target.value)}
                      className="text-2xl font-bold text-center bg-transparent focus:outline-none focus:bg-gray-100 rounded-lg px-2 py-1 w-full max-w-md mx-auto"
                      placeholder="Name Your Workflow" disabled={isWorkflowRunning}
                    />
                  </div>
                  
                  {tasks.length > 0 && (
                    <div className="mb-6 space-y-4">
                      <div className="flex gap-2">
                          <button id="save-workflow-btn" onClick={handleSaveWorkflow} disabled={isWorkflowRunning} className={`inline-flex items-center justify-center px-4 py-2 border border-primary text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/10 disabled:opacity-50 transition-colors ${onboardingStep === 4 && isOnboardingOpen ? 'z-30 relative' : ''}`}>
                            <SaveIcon className="w-5 h-5 mr-2" />
                            Save
                          </button>
                          <select onChange={(e) => handleLoadWorkflow(e.target.value)} disabled={isWorkflowRunning || savedWorkflows.length === 0}
                            className="w-full border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors px-2"
                            value=""
                          >
                            <option value="" disabled>Load a workflow...</option>
                            {savedWorkflows.map(wf => ( <option key={wf.id} value={wf.id}>{wf.name}</option>))}
                          </select>
                      </div>
                      <div className="flex items-center gap-4">
                        <button id="run-workflow-btn" onClick={handleRunWorkflow} disabled={isWorkflowRunning || completedTasksCount > 0} className={`flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors ${onboardingStep === 4 && isOnboardingOpen ? 'z-30 relative' : ''}`}>
                          <PlayIcon className="w-5 h-5 mr-2" />
                          Run Workflow
                        </button>
                        <button onClick={handleResetWorkflow} disabled={isWorkflowRunning} className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors">
                          <ResetIcon className="w-5 h-5 mr-2" />
                          Reset
                        </button>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className="bg-primary h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                  )}
                  
                  {aiInsight && <AIInsights insight={aiInsight} />}

                  {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                      <p className="font-bold">Error</p> <p>{error}</p>
                    </div>
                  )}
                  
                  {isLoading && (
                    <div className="flex flex-col items-center justify-center text-on-surface-secondary pt-16">
                      <div className="relative">
                          <div className="w-16 h-16 border-4 border-primary rounded-full"></div>
                          <div className="w-16 h-16 border-4 border-gray-200 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                      </div>
                      <p className="mt-4 font-semibold text-lg">Analyzing your request...</p>
                      <p className="text-sm">Our AI is building your workflow.</p>
                    </div>
                  )}

                  {!isLoading && tasks.length > 0 && (
                    <>
                      <div id="task-list" className={`space-y-8 ${onboardingStep === 3 && isOnboardingOpen ? 'z-30 relative' : ''}`}>
                        {tasks.map((task, index) => (
                          <TaskCard key={task.id} task={task} team={team}
                            parentTaskTitle={index > 0 ? tasks[index - 1].title : undefined}
                            onDelete={handleDeleteTask}
                            onUpdate={handleUpdateTask} onDownloadICS={handleDownloadICS}
                            onAddComment={handleAddComment} isFirst={index === 0}
                            isLast={index === tasks.length - 1} isEditing={editingTaskId === task.id}
                            onStartEdit={setEditingTaskId} onCancelEdit={() => setEditingTaskId(null)}
                            onDragStart={() => handleDragStart(index)} onDragEnter={() => handleDragEnter(index)}
                            onDragEnd={handleDragEnd} isDragging={isDragging && dragItemIndex.current === index}
                            isWorkflowRunning={isWorkflowRunning}
                          />
                        ))}
                      </div>
                      <div className="mt-8 text-center">
                          <button onClick={handleAddTask} disabled={editingTaskId !== null || isWorkflowRunning}
                              className="inline-flex items-center justify-center px-4 py-2 border border-dashed border-gray-400 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                              <PlusIcon className="w-5 h-5 mr-2 -ml-1" />
                              Add Task
                          </button>
                      </div>
                    </>
                  )}

                  {!isLoading && tasks.length === 0 && !error && (
                      <div className="text-center pt-16 text-on-surface-secondary">
                          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                              <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2-2H5a2 2 0 01-2-2z" />
                          </svg>
                          <h3 className="mt-2 text-sm font-medium text-gray-900">No workflow loaded</h3>
                          <p className="mt-1 text-sm text-gray-500">Generate a new workflow or load a saved one.</p>
                      </div>
                  )}
                </div>
              </div>
            );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <OnboardingModal isOpen={isOnboardingOpen} step={onboardingStep} setStep={setOnboardingStep} onClose={handleCloseTour} />
      <div className="relative">
        <Header 
            user={currentUser} 
            notifications={notifications}
            activeView={activeView}
            onHelpClick={handleStartTour} 
            onLogout={handleLogout} 
            onSetView={handleSetView}
            onShowNotifications={handleShowNotifications}
        />
        {isNotificationsPanelOpen && <NotificationsPanel notifications={notifications} onClose={() => setIsNotificationsPanelOpen(false)} />}
      </div>
      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
