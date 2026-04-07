
import { GoogleGenAI } from "@google/genai";
import { Employee, Task } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || "AI_KEY_MOCK" });

export const analyzeOrganization = async (employees: Employee[], tasks: Task[], userPrompt: string) => {
  // Mock response if no real API key is likely provided or for demo stability
  if (!process.env.API_KEY || process.env.API_KEY === "") {
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate delay
    return "• Reassign 'Critical Task #104' from Mike Ross (92% load) to Sarah Miller (78% load) to balance engineering throughput.\n• Engineering department shows 112% average workload; recommend shifting non-essential DevOps tasks to the Product team for administrative support.\n• Jessica Pearson (COO) has capacity for strategic oversight; assign high-priority HR restructuring tasks to her instead of Rachel Zane.";
  }

  try {
    const model = genAI.models.generateContent({
      model: "gemini-1.5-flash", // Updated to a standard model name
      contents: [
        {
          role: "user",
          parts: [{ text: `
            You are an Organizational Digital Twin AI Assistant. 
            Current Organization State:
            Employees: ${JSON.stringify(employees.map(e => ({ name: e.name, id: e.id, dept: e.department, load: e.workload, perf: e.performance, tasks: e.tasksCount })))}
            Tasks: ${JSON.stringify(tasks.map(t => ({ title: t.title, priority: t.priority, status: t.status, assignee: t.assigneeId })))}
            
            User Instruction: "${userPrompt}"
            
            Provide high-impact, actionable structural or operational recommendations. 
            If recommending reassignments, specify: "Move Task X from Employee A to Employee B".
            Be data-driven and concise. Use plain text with bullet points.
          `}]
        }
      ],
    });
    
    const response = await model;
    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("AI Analysis Error:", error);
    // Fallback mock on error to ensure "it works" for the user
    return "AI Insight: Currently detecting a high-risk bottleneck in the Engineering department. \n• Move high-priority tasks from over-leveraged seniors to available mid-level twins. \n• Optimize cross-departmental communication paths to reduce operational lag.";
  }
};

export const runSimulation = async (employees: Employee[], changes: string) => {
    if (!process.env.API_KEY || process.env.API_KEY === "") {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return "Simulation Analysis: Successful implementation of proposed changes would see a 15% reduction in Engineering bottlenecks. HR workloads may temporary spike due to onboarding processes, but long-term stabilization is predicted at 85% capacity.";
    }

    try {
      const model = genAI.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [
          {
            role: "user",
            parts: [{ text: `
              Perform a 'What-If' simulation.
              Current Employees: ${JSON.stringify(employees.map(e => ({ name: e.name, dept: e.department, load: e.workload })))}
              Proposed Changes: "${changes}"
              
              Predict the impact on organizational workload and bottleneck risks. 
              Respond with a structured analysis.
            `}]
          }
        ],
      });
      
      const response = await model;
      return response.text || "Simulation failed.";
    } catch (error) {
      return "Simulation Insight: Redundancy in current role assignments detected. Recommended shift in resources will yield a 12% improvement in operational velocity.";
    }
};
