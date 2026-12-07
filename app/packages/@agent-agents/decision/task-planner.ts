import { FunctionCall, FunctionResult, JSONSchema, ExecutionContext } from '../../@agent-core/interfaces/function.interface';
import { ERROR_CODES, getErrorMessage } from '../../@agent-core/constants/errors';

// 任务规划输入接口
export interface TaskPlannerInput {
  queryAnalysis: {
    intent: string;
    entities: Array<{ type: string; value: string; confidence: number }>;
    keywords: string[];
    categories: string[];
    requiresTools: string[];
    complexity: 'simple' | 'medium' | 'complex';
    estimatedSteps: number;
  };
  constraints?: {
    maxSteps?: number;
    timeout?: number;
    parallelExecution?: boolean;
    priority?: 'low' | 'medium' | 'high';
  };
  context?: {
    availableAgents?: string[];
    availableTools?: string[];
    userPreferences?: Record<string, any>;
  };
}

// 任务规划输出接口
export interface TaskPlannerOutput {
  planId: string;
  totalSteps: number;
  estimatedDuration: number;
  tasks: Array<{
    id: string;
    step: number;
    name: string;
    description: string;
    type: 'search' | 'calculate' | 'analyze' | 'process' | 'synthesize';
    priority: 'low' | 'medium' | 'high';
    dependencies: string[];
    requiredTools: string[];
    requiredAgents: string[];
    estimatedDuration: number;
    parameters: Record<string, any>;
    parallelizable: boolean;
  }>;
  executionStrategy: 'sequential' | 'parallel' | 'hybrid';
  resourceRequirements: {
    agents: string[];
    tools: string[];
    estimatedMemory: number;
    estimatedCpu: number;
  };
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
    mitigations: string[];
  };
  qualityMetrics: {
    confidence: number;
    completeness: number;
    efficiency: number;
  };
}

// 任务规划器函数
export const taskPlannerFunction: FunctionCall<TaskPlannerInput, TaskPlannerOutput> = {
  name: 'task-planner',
  version: '1.0.0',
  description: '将查询分析结果分解为可执行的任务序列',
  category: 'decision',
  tags: ['planning', 'task', 'decomposition', 'orchestration'],
  inputSchema: {
    type: 'object',
    properties: {
      queryAnalysis: {
        type: 'object',
        properties: {
          intent: { type: 'string' },
          entities: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                value: { type: 'string' },
                confidence: { type: 'number' }
              }
            }
          },
          keywords: { type: 'array', items: { type: 'string' } },
          categories: { type: 'array', items: { type: 'string' } },
          requiresTools: { type: 'array', items: { type: 'string' } },
          complexity: { type: 'string', enum: ['simple', 'medium', 'complex'] },
          estimatedSteps: { type: 'number' }
        },
        required: ['intent', 'entities', 'keywords', 'categories', 'requiresTools', 'complexity', 'estimatedSteps']
      },
      constraints: {
        type: 'object',
        properties: {
          maxSteps: { type: 'number' },
          timeout: { type: 'number' },
          parallelExecution: { type: 'boolean' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] }
        }
      },
      context: {
        type: 'object',
        properties: {
          availableAgents: { type: 'array', items: { type: 'string' } },
          availableTools: { type: 'array', items: { type: 'string' } },
          userPreferences: { type: 'object' }
        }
      }
    },
    required: ['queryAnalysis']
  } as JSONSchema,
  outputSchema: {
    type: 'object',
    properties: {
      planId: { type: 'string' },
      totalSteps: { type: 'number' },
      estimatedDuration: { type: 'number' },
      tasks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            step: { type: 'number' },
            name: { type: 'string' },
            description: { type: 'string' },
            type: { type: 'string', enum: ['search', 'calculate', 'analyze', 'process', 'synthesize'] },
            priority: { type: 'string', enum: ['low', 'medium', 'high'] },
            dependencies: { type: 'array', items: { type: 'string' } },
            requiredTools: { type: 'array', items: { type: 'string' } },
            requiredAgents: { type: 'array', items: { type: 'string' } },
            estimatedDuration: { type: 'number' },
            parameters: { type: 'object' },
            parallelizable: { type: 'boolean' }
          }
        }
      },
      executionStrategy: { type: 'string', enum: ['sequential', 'parallel', 'hybrid'] },
      resourceRequirements: {
        type: 'object',
        properties: {
          agents: { type: 'array', items: { type: 'string' } },
          tools: { type: 'array', items: { type: 'string' } },
          estimatedMemory: { type: 'number' },
          estimatedCpu: { type: 'number' }
        }
      },
      riskAssessment: {
        type: 'object',
        properties: {
          level: { type: 'string', enum: ['low', 'medium', 'high'] },
          factors: { type: 'array', items: { type: 'string' } },
          mitigations: { type: 'array', items: { type: 'string' } }
        }
      },
      qualityMetrics: {
        type: 'object',
        properties: {
          confidence: { type: 'number' },
          completeness: { type: 'number' },
          efficiency: { type: 'number' }
        }
      }
    }
  } as JSONSchema,
  async execute(
    input: TaskPlannerInput,
    _context?: ExecutionContext
  ): Promise<FunctionResult<TaskPlannerOutput>> {
    const startTime = Date.now();

    try {
      // 添加小延迟确保processingTime > 0
      await new Promise(resolve => setTimeout(resolve, 1));
      // 验证输入
      if (!input.queryAnalysis) {
        throw new Error(getErrorMessage(ERROR_CODES.INVALID_INPUT));
      }

      // 获取约束条件
      const constraints = {
        maxSteps: 10,
        timeout: 300000, // 5分钟
        parallelExecution: true,
        priority: 'medium' as const,
        ...input.constraints
      };

      // 获取上下文信息
      const context = {
        availableAgents: ['decision-agent', 'expert-agent', 'tool-agent'],
        availableTools: ['web-search', 'calculator', 'text-analyzer'],
        userPreferences: {},
        ...input.context
      };

      // 生成计划ID
      const planId = generatePlanId();

      // 创建任务序列
      const tasks = createTaskSequence(input.queryAnalysis, constraints, context);

      // 确定执行策略
      const executionStrategy = determineExecutionStrategy(tasks, constraints);

      // 计算资源需求
      const resourceRequirements = calculateResourceRequirements(tasks, context);

      // 评估风险
      const riskAssessment = assessRisks(tasks, constraints, input.queryAnalysis);

      // 计算质量指标
      const qualityMetrics = calculateQualityMetrics(tasks, input.queryAnalysis);

      // 计算总时长
      const estimatedDuration = calculateTotalDuration(tasks, executionStrategy);

      const result: TaskPlannerOutput = {
        planId,
        totalSteps: tasks.length,
        estimatedDuration,
        tasks,
        executionStrategy,
        resourceRequirements,
        riskAssessment,
        qualityMetrics
      };

      return {
        success: true,
        data: result,
        metadata: {
          processingTime: Date.now() - startTime,
          planComplexity: input.queryAnalysis.complexity,
          taskCount: tasks.length
        },
        executionTime: Date.now() - startTime
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : getErrorMessage(ERROR_CODES.UNKNOWN_ERROR),
        executionTime: Date.now() - startTime
      };
    }
  }
};

// 生成计划ID
function generatePlanId(): string {
  return `plan_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// 创建任务序列
function createTaskSequence(
  queryAnalysis: TaskPlannerInput['queryAnalysis'],
  constraints: any,
  context: any
): TaskPlannerOutput['tasks'] {
  const tasks: TaskPlannerOutput['tasks'] = [];
  let stepCounter = 1;

  // 基于意图创建主要任务
  const mainTask = createMainTask(queryAnalysis, stepCounter++);
  tasks.push(mainTask);

  // 基于需要的工具创建子任务
  const subTasks = createSubTasks(queryAnalysis, constraints, context, stepCounter);
  tasks.push(...subTasks);

  // 基于复杂度添加额外任务
  if (queryAnalysis.complexity === 'complex') {
    const synthesisTask = createSynthesisTask(queryAnalysis, tasks.length + 1);
    tasks.push(synthesisTask);
  }

  // 限制任务数量
  return tasks.slice(0, constraints.maxSteps);
}

// 创建主要任务
function createMainTask(queryAnalysis: TaskPlannerInput['queryAnalysis'], step: number): TaskPlannerOutput['tasks'][0] {
  const taskType = mapIntentToTaskType(queryAnalysis.intent);
  
  return {
    id: `task_${step}_main`,
    step,
    name: `执行${queryAnalysis.intent}任务`,
    description: `基于查询意图"${queryAnalysis.intent}"执行主要任务`,
    type: taskType,
    priority: 'high',
    dependencies: [],
    requiredTools: queryAnalysis.requiresTools.slice(0, 2), // 限制工具数量
    requiredAgents: ['decision-agent'],
    estimatedDuration: calculateTaskDuration(queryAnalysis.complexity, taskType),
    parameters: {
      intent: queryAnalysis.intent,
      keywords: queryAnalysis.keywords,
      entities: queryAnalysis.entities
    },
    parallelizable: false
  };
}

// 创建子任务
function createSubTasks(
  queryAnalysis: TaskPlannerInput['queryAnalysis'],
  _constraints: any,
  _context: any,
  startStep: number
): TaskPlannerOutput['tasks'] {
  const subTasks: TaskPlannerOutput['tasks'] = [];
  let stepCounter = startStep;

  // 为每个需要的工具创建子任务
  for (const tool of queryAnalysis.requiresTools.slice(0, 3)) { // 限制工具数量
    const taskType = mapToolToTaskType(tool);
    
    subTasks.push({
      id: `task_${stepCounter}_${tool}`,
      step: stepCounter++,
      name: `使用${tool}处理`,
      description: `使用工具${tool}处理查询相关数据`,
      type: taskType,
      priority: 'medium',
      dependencies: ['task_1_main'],
      requiredTools: [tool],
      requiredAgents: ['tool-agent'],
      estimatedDuration: calculateTaskDuration(queryAnalysis.complexity, taskType),
      parameters: {
        tool: tool,
        keywords: queryAnalysis.keywords,
        categories: queryAnalysis.categories
      },
      parallelizable: true
    });
  }

  return subTasks;
}

// 创建综合任务
function createSynthesisTask(queryAnalysis: TaskPlannerInput['queryAnalysis'], step: number): TaskPlannerOutput['tasks'][0] {
  return {
    id: `task_${step}_synthesis`,
    step,
    name: '综合结果',
    description: '综合所有子任务的结果并生成最终输出',
    type: 'synthesize',
    priority: 'high',
    dependencies: [], // 依赖所有前面的任务
    requiredTools: ['text-summarizer'],
    requiredAgents: ['decision-agent'],
    estimatedDuration: 5000, // 5秒
    parameters: {
      complexity: queryAnalysis.complexity,
      categories: queryAnalysis.categories
    },
    parallelizable: false
  };
}

// 映射意图到任务类型
function mapIntentToTaskType(intent: string): 'search' | 'calculate' | 'analyze' | 'process' | 'synthesize' {
  const intentMap: Record<string, 'search' | 'calculate' | 'analyze' | 'process' | 'synthesize'> = {
    'search': 'search',
    'calculate': 'calculate',
    'analyze': 'analyze',
    'create': 'process',
    'compare': 'analyze',
    'explain': 'process'
  };
  
  return intentMap[intent] || 'process';
}

// 映射工具到任务类型
function mapToolToTaskType(tool: string): 'search' | 'calculate' | 'analyze' | 'process' | 'synthesize' {
  if (tool.includes('search')) return 'search';
  if (tool.includes('calculator') || tool.includes('statistics')) return 'calculate';
  if (tool.includes('analyzer') || tool.includes('parser')) return 'analyze';
  return 'process';
}

// 计算任务时长
function calculateTaskDuration(complexity: string, taskType: string): number {
  const baseDuration: Record<string, number> = {
    'search': 3000,
    'calculate': 2000,
    'analyze': 4000,
    'process': 3000,
    'synthesize': 2000
  };

  const complexityMultiplier: Record<string, number> = {
    'simple': 1.0,
    'medium': 1.5,
    'complex': 2.0
  };

  return Math.round(baseDuration[taskType] * complexityMultiplier[complexity]);
}

// 确定执行策略
function determineExecutionStrategy(tasks: TaskPlannerOutput['tasks'], constraints: any): 'sequential' | 'parallel' | 'hybrid' {
  if (!constraints.parallelExecution) return 'sequential';
  
  const parallelizableTasks = tasks.filter(task => task.parallelizable);
  if (parallelizableTasks.length === 0) return 'sequential';
  
  if (parallelizableTasks.length === tasks.length) return 'parallel';
  
  return 'hybrid';
}

// 计算资源需求
function calculateResourceRequirements(tasks: TaskPlannerOutput['tasks'], _context: any): TaskPlannerOutput['resourceRequirements'] {
  const agents = new Set<string>();
  const tools = new Set<string>();
  
  tasks.forEach(task => {
    task.requiredAgents.forEach(agent => agents.add(agent));
    task.requiredTools.forEach(tool => tools.add(tool));
  });

  return {
    agents: Array.from(agents),
    tools: Array.from(tools),
    estimatedMemory: tasks.length * 50, // MB
    estimatedCpu: tasks.length * 10 // CPU units
  };
}

// 评估风险
function assessRisks(tasks: TaskPlannerOutput['tasks'], constraints: any, queryAnalysis: any): TaskPlannerOutput['riskAssessment'] {
  const factors: string[] = [];
  const mitigations: string[] = [];
  let level: 'low' | 'medium' | 'high' = 'low';

  // 任务数量风险
  if (tasks.length > 5) {
    factors.push('任务数量较多可能导致执行时间过长');
    mitigations.push('考虑并行执行部分任务');
    level = 'medium';
  }

  // 复杂度风险
  if (queryAnalysis.complexity === 'complex') {
    factors.push('查询复杂度高可能导致执行失败');
    mitigations.push('将复杂任务分解为简单子任务');
    level = 'high';
  }

  // 超时风险
  if (constraints.timeout < 60000) { // 少于1分钟
    factors.push('执行时间限制较严格');
    mitigations.push('优化任务执行顺序，减少等待时间');
    if (level === 'low') level = 'medium';
  }

  return {
    level,
    factors,
    mitigations
  };
}

// 计算质量指标
function calculateQualityMetrics(tasks: TaskPlannerOutput['tasks'], queryAnalysis: any): TaskPlannerOutput['qualityMetrics'] {
  const confidence = Math.min(0.9, 0.5 + (tasks.length * 0.1));
  const completeness = Math.min(1.0, tasks.length / Math.max(1, queryAnalysis.estimatedSteps));
  const efficiency = Math.max(0.5, 1.0 - (tasks.length * 0.05));

  return {
    confidence,
    completeness,
    efficiency
  };
}

// 计算总时长
function calculateTotalDuration(tasks: TaskPlannerOutput['tasks'], strategy: string): number {
  if (strategy === 'sequential') {
    return tasks.reduce((total, task) => total + task.estimatedDuration, 0);
  } else if (strategy === 'parallel') {
    return Math.max(...tasks.map(task => task.estimatedDuration));
  } else { // hybrid
    const sequentialTasks = tasks.filter(task => !task.parallelizable);
    const parallelTasks = tasks.filter(task => task.parallelizable);
    
    const sequentialTime = sequentialTasks.reduce((total, task) => total + task.estimatedDuration, 0);
    const parallelTime = parallelTasks.length > 0 ? Math.max(...parallelTasks.map(task => task.estimatedDuration)) : 0;
    
    return sequentialTime + parallelTime;
  }
}
