// 导出决策Agent相关函数
export { queryAnalyzerFunction, type QueryAnalyzerInput, type QueryAnalyzerOutput } from './query-analyzer';
export { taskPlannerFunction, type TaskPlannerInput, type TaskPlannerOutput } from './task-planner';
export { agentSelectorFunction, type AgentSelectorInput, type AgentSelectorOutput } from './agent-selector';

// 导入函数用于集合
import { queryAnalyzerFunction } from './query-analyzer';
import { taskPlannerFunction } from './task-planner';
import { agentSelectorFunction } from './agent-selector';

// 决策Agent函数集合
export const decisionFunctions = [
  queryAnalyzerFunction,
  taskPlannerFunction,
  agentSelectorFunction
];

// 包信息
export const DECISION_AGENT_VERSION = '1.0.0';
export const DECISION_AGENT_DESCRIPTION = '决策Agent函数包 - 提供查询分析、任务规划、Agent选择等功能';
export const DECISION_AGENT_PACKAGE_NAME = '@agent-agents/decision';
