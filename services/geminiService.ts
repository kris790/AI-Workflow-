
import { GoogleGenAI, Type } from "@google/genai";
import { Task, TaskType, TeamMember, Workflow, WorkflowExecutionLog } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const taskTypeValues = Object.values(TaskType);

const getResponseSchema = (teamMembers: TeamMember[]) => ({
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: 'A short, descriptive title for the task.',
      },
      description: {
        type: Type.STRING,
        description: 'A one-sentence description of what this task entails.',
      },
      type: {
        type: Type.STRING,
        enum: taskTypeValues,
        description: `The category of the task. Must be one of: ${taskTypeValues.join(', ')}.`,
      },
      assigneeId: {
        type: Type.STRING,
        enum: [...teamMembers.map(m => m.id), null],
        description: 'The ID of the team member who should be assigned this task, based on their role. If no specific role fits, this can be null.'
      },
      emailContent: {
        type: Type.OBJECT,
        description: 'If the task type is EMAIL, provide the content for the email. Otherwise, this must be null.',
        properties: {
          subject: { type: Type.STRING, description: 'The subject line of the email.' },
          body: { type: Type.STRING, description: 'The body content of the email, written in plain text.' }
        },
        nullable: true,
      },
      calendarEvent: {
        type: Type.OBJECT,
        description: 'If the task type is CALENDAR, provide details for the calendar event. Otherwise, this must be null.',
        properties: {
            eventTitle: { type: Type.STRING, description: 'The title for the calendar event.'},
            eventDescription: { type: Type.STRING, description: 'A detailed description or agenda for the calendar event.'},
            durationInMinutes: { type: Type.INTEGER, description: 'The duration of the event in minutes (e.g., 30, 60, 90).'}
        },
        nullable: true,
      }
    },
    required: ['title', 'description', 'type'],
  },
});

export async function generateWorkflowTasks(description: string, team: TeamMember[]): Promise<Omit<Task, 'id' | 'status'>[]> {
  try {
    const teamRoster = team.map(m => `- ${m.name} (ID: ${m.id}, Role: ${m.role})`).join('\n');

    const prompt = `
      You are an expert AI Product Manager specializing in workflow automation for small and medium-sized enterprises (SMEs).
      Based on the following user-provided workflow description, break it down into a logical, sequential series of actionable tasks.
      Each task must be clear, concise, and assigned a relevant type from the provided list.

      Here is the available team roster:
      ${teamRoster}

      Analyze the description of each task and assign it to the most appropriate team member from the roster based on their role. Use their ID for the 'assigneeId' field. If a task is generic or doesn't clearly map to a specific role, you can leave the 'assigneeId' as null.
      
      Crucially, for any tasks of type 'EMAIL', you must also generate the email's content, including a suitable 'subject' and 'body'.
      For any tasks of type 'CALENDAR', you must generate the event details: 'eventTitle', 'eventDescription', and a logical 'durationInMinutes'.
      For all other task types, the 'emailContent' and 'calendarEvent' fields must be null.

      Ensure the workflow is practical and efficient for an SME environment.

      Workflow Description: "${description}"

      Generate a JSON array of task objects that represents this workflow.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: getResponseSchema(team),
      },
    });

    const responseText = response.text.trim();
    const tasks = JSON.parse(responseText) as Omit<Task, 'id' | 'status'>[];
    
    // Validate that the returned types are valid TaskTypes
    return tasks.filter(task => taskTypeValues.includes(task.type));
    
  } catch (error) {
    console.error("Error generating workflow tasks:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate workflow from Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the workflow.");
  }
}

export async function generateWorkflowInsights(log: WorkflowExecutionLog): Promise<string> {
  try {
    const workflowSummary = log.tasks.map((task, index) => 
        `Step ${index + 1}: "${task.title}" (Type: ${task.type}, Status: ${task.status}${task.status === 'FAILED' ? `, Error: ${task.executionError}` : ''})`
    ).join('\n');

    const prompt = `
      You are an expert AI business process analyst.
      You have been given a summary of a workflow that was just executed.
      The workflow name is: "${log.workflowName}".
      The final status of the workflow was: ${log.status}.

      Here are the steps and their outcomes:
      ${workflowSummary}

      Analyze this execution log. Provide one or two concise, actionable suggestions to improve this workflow's reliability or efficiency.
      Frame your suggestions positively. Focus on potential process improvements, not just technical fixes.
      For example, if a task failed because an account wasn't connected, suggest adding a preliminary validation step. If a manual approval task is present, suggest how it could be automated under certain conditions.
      If the workflow was successful, suggest a way to make it even better, like adding a confirmation notification at the end.

      Your response should be a single string of text, formatted as plain text, not markdown.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating workflow insights:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate insights from Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating insights.");
  }
}
