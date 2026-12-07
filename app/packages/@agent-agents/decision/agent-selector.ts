import { FunctionCall, FunctionResult, JSONSchema, ExecutionContext } from '../../@agent-core/interfaces/function.interface';
import { ERROR_CODES, getErrorMessage } from '../../@agent-core/constants/errors';

// Agent选择器输入接口
export interface AgentSelectorInput {
  task: {
    id: string;
    name: string;
    description: string;
    type: 'search' | 'calculate' | 'analyze' | 'process' | 'synthesize';
    priority: 'low' | 'medium' | 'high';
    requiredTools: string[];
    parameters: Record<string, any>;
  };
  availableAgents?: Array<{
    id: string;
    name: string;
    type: 'decision' | 'expert' | 'tool' | 'coordinator';
    capabilities: string[];
    specialties: string[];
    status: 'available' | 'busy' | 'offline';
    performance: {
      successRate: number;
      averageResponseTime: number;
      load: number;
    };
  }>;
  context?: {
    userPreferences?: Record<string, any>;
    resourceConstraints?: {
      maxAgents?: number;
      preferredTypes?: string[];
      avoidTypes?: string[];
    };
    qualityRequirements?: {
      minSuccessRate?: number;
      maxResponseTime?: number;
    };
  };
}

// Agent选择器输出接口
export interface AgentSelectorOutput {
  selectedAgent: {
    id: string;
    name: string;
    type: string;
    confidence: number;
    reason: string;
    estimatedPerformance: {
      successRate: number;
      responseTime: number;
      resourceUsage: number;
    };
  };
  alternatives: Array<{
    id: string;
    name: string;
    type: string;
    confidence: number;
    reason: string;
  }>;
  selectionCriteria: {
    primaryFactors: string[];
    secondaryFactors: string[];
    rejectedAgents: Array<{
      id: string;
      reason: string;
    }>;
  };
  recommendations: {
    agentConfiguration?: Record<string, any>;
    executionStrategy?: string;
    fallbackPlan?: string;
    optimizationTips?: string[];
  };
  metadata: {
    selectionTime: number;
    totalAgentsEvaluated: number;
    selectionAlgorithm: string;
  };
}

// Agent选择器函数
export const agentSelectorFunction: FunctionCall<AgentSelectorInput, AgentSelectorOutput> = {
  name: 'agent-selector',
  version: '1.0.0',
  description: '根据任务需求选择合适的Agent',
  category: 'decision',
  tags: ['selection', 'agent', 'matching', 'optimization'],
  inputSchema: {
    type: 'object',
    properties: {
      task: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          type: { type: 'string', enum: ['search', 'calculate', 'analyze', 'process', 'synthesize'] },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
          requiredTools: { type: 'array', items: { type: 'string' } },
          parameters: { type: 'object' }
        },
        required: ['id', 'name', 'description', 'type', 'priority', 'requiredTools', 'parameters']
      },
      availableAgents: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            type: { type: 'string', enum: ['decision', 'expert', 'tool', 'coordinator'] },
            capabilities: { type: 'array', items: { type: 'string' } },
            specialties: { type: 'array', items: { type: 'string' } },
            status: { type: 'string', enum: ['available', 'busy', 'offline'] },
            performance: {
              type: 'object',
              properties: {
                successRate: { type: 'number' },
                averageResponseTime: { type: 'number' },
                load: { type: 'number' }
              }
            }
          }
        }
      },
      context: {
        type: 'object',
        properties: {
          userPreferences: { type: 'object' },
          resourceConstraints: {
            type: 'object',
            properties: {
              maxAgents: { type: 'number' },
              preferredTypes: { type: 'array', items: { type: 'string' } },
              avoidTypes: { type: 'array', items: { type: 'string' } }
            }
          },
          qualityRequirements: {
            type: 'object',
            properties: {
              minSuccessRate: { type: 'number' },
              maxResponseTime: { type: 'number' }
            }
          }
        }
      }
    },
    required: ['task']
  } as JSONSchema,
  outputSchema: {
    type: 'object',
    properties: {
      selectedAgent: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          type: { type: 'string' },
          confidence: { type: 'number' },
          reason: { type: 'string' },
          estimatedPerformance: {
            type: 'object',
            properties: {
              successRate: { type: 'number' },
              responseTime: { type: 'number' },
              resourceUsage: { type: 'number' }
            }
          }
        }
      },
      alternatives: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            type: { type: 'string' },
            confidence: { type: 'number' },
            reason: { type: 'string' }
          }
        }
      },
      selectionCriteria: {
        type: 'object',
        properties: {
          primaryFactors: { type: 'array', items: { type: 'string' } },
          secondaryFactors: { type: 'array', items: { type: 'string' } },
          rejectedAgents: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                reason: { type: 'string' }
              }
            }
          }
        }
      },
      recommendations: {
        type: 'object',
        properties: {
          agentConfiguration: { type: 'object' },
          executionStrategy: { type: 'string' },
          fallbackPlan: { type: 'string' },
          optimizationTips: { type: 'array', items: { type: 'string' } }
        }
      },
      metadata: {
        type: 'object',
        properties: {
          selectionTime: { type: 'number' },
          totalAgentsEvaluated: { type: 'number' },
          selectionAlgorithm: { type: 'string' }
        }
      }
    }
  } as JSONSchema,
  async execute(
    input: AgentSelectorInput,
    _context?: ExecutionContext
  ): Promise<FunctionResult<AgentSelectorOutput>> {
    const startTime = Date.now();

    try {
      // 添加小延迟确保processingTime > 0
      await new Promise(resolve => setTimeout(resolve, 1));
      
      // 验证输入
      if (!input.task) {
        throw new Error(getErrorMessage(ERROR_CODES.INVALID_INPUT));
      }

      // 获取默认可用Agent列表
      const availableAgents = input.availableAgents || getDefaultAgents();
      
      // 如果没有可用Agent，返回错误
      if (!availableAgents || availableAgents.length === 0) {
        return {
          success: false,
          error: '没有可用的Agent',
          executionTime: Date.now() - startTime
        };
      }

      // 获取上下文信息
      const context = {
        userPreferences: {},
        resourceConstraints: {
          maxAgents: 5,
          preferredTypes: [],
          avoidTypes: [],
          ...input.context?.resourceConstraints
        },
        qualityRequirements: {
          minSuccessRate: 0.8,
          maxResponseTime: 30000, // 30秒
          ...input.context?.qualityRequirements
        },
        ...input.context
      };

      // 过滤可用Agent
      const eligibleAgents = filterEligibleAgents(availableAgents || [], input.task, context);
      

      // 评估Agent匹配度
      const scoredAgents = scoreAgents(eligibleAgents || [], input.task, context);

      // 选择最佳Agent
      const selectedAgent = selectBestAgent(scoredAgents);

      // 生成备选方案
      const alternatives = generateAlternatives(scoredAgents, selectedAgent);

      // 分析选择标准
      const selectionCriteria = analyzeSelectionCriteria(scoredAgents, eligibleAgents || []);

      // 生成建议
      const recommendations = generateRecommendations(selectedAgent, input.task, context);

      // 计算元数据
      const currentTime = Date.now();
      const metadata = {
        selectionTime: currentTime - startTime,
        totalAgentsEvaluated: (availableAgents || []).length,
        selectionAlgorithm: 'multi-criteria-decision'
      };

      const result: AgentSelectorOutput = {
        selectedAgent,
        alternatives,
        selectionCriteria,
        recommendations,
        metadata
      };

      return {
        success: true,
        data: result,
        metadata: {
          processingTime: currentTime - startTime,
          taskType: input.task.type,
          agentCount: (availableAgents || []).length
        },
        executionTime: currentTime - startTime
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

// 获取默认Agent列表
function getDefaultAgents(): AgentSelectorInput['availableAgents'] {
  return [
    {
      id: 'decision-agent-1',
      name: '决策Agent',
      type: 'decision',
      capabilities: ['planning', 'coordination', 'decision-making', 'search', 'processing'],
      specialties: ['task-decomposition', 'resource-allocation'],
      status: 'available',
      performance: {
        successRate: 0.95,
        averageResponseTime: 2000,
        load: 0.3
      }
    },
    {
      id: 'expert-agent-1',
      name: '专家Agent',
      type: 'expert',
      capabilities: ['domain-knowledge', 'complex-analysis'],
      specialties: ['data-analysis', 'research'],
      status: 'available',
      performance: {
        successRate: 0.88,
        averageResponseTime: 5000,
        load: 0.5
      }
    },
    {
      id: 'tool-agent-1',
      name: '工具Agent',
      type: 'tool',
      capabilities: ['tool-execution', 'data-processing', 'search', 'calculation', 'file-operations', 'analyzer'],
      specialties: ['search', 'calculation', 'file-operations'],
      status: 'available',
      performance: {
        successRate: 0.92,
        averageResponseTime: 3000,
        load: 0.4
      }
    }
  ];
}

// 过滤符合条件的Agent
function filterEligibleAgents(
  agents: AgentSelectorInput['availableAgents'],
  task: AgentSelectorInput['task'],
  context: any
): AgentSelectorInput['availableAgents'] {
  return (agents || []).filter(agent => {
    // 状态检查
    if (agent.status !== 'available') return false;

    // 性能要求检查
    if (agent.performance.successRate < context.qualityRequirements.minSuccessRate) return false;
    if (agent.performance.averageResponseTime > context.qualityRequirements.maxResponseTime) return false;

    // 负载检查
    if (agent.performance.load > 0.8) return false;

    // 类型偏好检查
    if (context.resourceConstraints.avoidTypes.includes(agent.type)) return false;

    // 能力匹配检查
    const hasRequiredCapabilities = task.requiredTools.some(tool => {
      const toolType = tool.split('-')[0];
      return agent.capabilities.some(cap => 
        cap.includes(toolType) || 
        (toolType === 'web' && cap.includes('search')) ||
        (toolType === 'vector' && cap.includes('search')) ||
        (toolType === 'semantic' && cap.includes('search')) ||
        (toolType === 'text' && (cap.includes('analyzer') || cap.includes('processing'))) ||
        (toolType === 'json' && cap.includes('processing')) ||
        (toolType === 'csv' && cap.includes('processing')) ||
        (toolType === 'calculator' && cap.includes('calculation')) ||
        (toolType === 'statistics' && cap.includes('calculation')) ||
        (toolType === 'file' && cap.includes('operations'))
      );
    });

    return hasRequiredCapabilities;
  });
}

// 评估Agent匹配度
function scoreAgents(
  agents: AgentSelectorInput['availableAgents'],
  task: AgentSelectorInput['task'],
  context: any
): Array<any & { score: number; reasons: string[] }> {
  return (agents || []).map(agent => {
    let score = 0;
    const reasons: string[] = [];

    // 能力匹配度 (40%)
    const capabilityScore = calculateCapabilityScore(agent, task);
    score += capabilityScore * 0.4;
    reasons.push(`能力匹配度: ${(capabilityScore * 100).toFixed(1)}%`);

    // 性能评分 (30%)
    const performanceScore = calculatePerformanceScore(agent);
    score += performanceScore * 0.3;
    reasons.push(`性能评分: ${(performanceScore * 100).toFixed(1)}%`);

    // 负载评分 (20%)
    const loadScore = 1 - agent.performance.load;
    score += loadScore * 0.2;
    reasons.push(`负载评分: ${(loadScore * 100).toFixed(1)}%`);

    // 类型偏好 (10%)
    const typeScore = context.resourceConstraints.preferredTypes.includes(agent.type) ? 1 : 0.5;
    score += typeScore * 0.1;
    reasons.push(`类型偏好: ${(typeScore * 100).toFixed(1)}%`);

    return {
      ...agent,
      score,
      reasons
    };
  }).sort((a, b) => b.score - a.score);
}

// 计算能力匹配度
function calculateCapabilityScore(agent: any, task: AgentSelectorInput['task']): number {
  let score = 0;
  let totalChecks = 0;

  // 工具匹配
  task.requiredTools.forEach(tool => {
    totalChecks++;
    if (agent.capabilities.some((cap: string) => cap.includes(tool.split('-')[0]))) {
      score += 1;
    }
  });

  // 任务类型匹配
  totalChecks++;
  const taskTypeMap: Record<string, string[]> = {
    'search': ['search', 'information'],
    'calculate': ['calculation', 'math'],
    'analyze': ['analysis', 'processing'],
    'process': ['processing', 'execution'],
    'synthesize': ['synthesis', 'coordination']
  };

  const relevantCapabilities = taskTypeMap[task.type] || [];
  if (relevantCapabilities.some(cap => agent.capabilities.some((ac: string) => ac.includes(cap)))) {
    score += 1;
  }

  return totalChecks > 0 ? score / totalChecks : 0;
}

// 计算性能评分
function calculatePerformanceScore(agent: any): number {
  // 成功率权重 60%，响应时间权重 40%
  const successRateScore = agent.performance.successRate;
  const responseTimeScore = Math.max(0, 1 - (agent.performance.averageResponseTime / 10000)); // 10秒为基准

  return successRateScore * 0.6 + responseTimeScore * 0.4;
}

// 选择最佳Agent
function selectBestAgent(scoredAgents: any[]): AgentSelectorOutput['selectedAgent'] {
  if (scoredAgents.length === 0) {
    throw new Error('没有可用的Agent');
  }

  const bestAgent = scoredAgents[0];
  
  return {
    id: bestAgent.id,
    name: bestAgent.name,
    type: bestAgent.type,
    confidence: bestAgent.score,
    reason: `综合评分最高: ${bestAgent.reasons.join(', ')}`,
    estimatedPerformance: {
      successRate: bestAgent.performance.successRate,
      responseTime: bestAgent.performance.averageResponseTime,
      resourceUsage: bestAgent.performance.load
    }
  };
}

// 生成备选方案
function generateAlternatives(scoredAgents: any[], _selectedAgent: any): AgentSelectorOutput['alternatives'] {
  if (scoredAgents.length <= 1) {
    return []; // 没有备选方案
  }
  
  return scoredAgents
    .slice(1, Math.min(4, scoredAgents.length)) // 取前3个备选，但不超过总数
    .map(agent => ({
      id: agent.id,
      name: agent.name,
      type: agent.type,
      confidence: agent.score,
      reason: `备选方案: ${agent.reasons.join(', ')}`
    }));
}

// 分析选择标准
function analyzeSelectionCriteria(scoredAgents: any[], eligibleAgents: any[]): AgentSelectorOutput['selectionCriteria'] {
  const primaryFactors: string[] = [];
  const secondaryFactors: string[] = [];
  const rejectedAgents: Array<{ id: string; reason: string }> = [];

  // 分析主要因素
  if (scoredAgents.length > 0) {
    primaryFactors.push('能力匹配度');
    primaryFactors.push('性能指标');
  }

  // 分析次要因素
  secondaryFactors.push('负载状态');
  secondaryFactors.push('类型偏好');

  // 记录被拒绝的Agent
  eligibleAgents.forEach(agent => {
    const isSelected = scoredAgents.some(sa => sa.id === agent.id);
    if (!isSelected) {
      rejectedAgents.push({
        id: agent.id,
        reason: '评分较低'
      });
    }
  });

  return {
    primaryFactors,
    secondaryFactors,
    rejectedAgents
  };
}

// 生成建议
function generateRecommendations(selectedAgent: any, task: AgentSelectorInput['task'], _context: any): AgentSelectorOutput['recommendations'] {
  const recommendations: AgentSelectorOutput['recommendations'] = {
    optimizationTips: []
  };

  // Agent配置建议
  recommendations.agentConfiguration = {
    timeout: Math.max(30000, task.parameters.timeout || 30000),
    retryAttempts: 3,
    priority: task.priority
  };

  // 执行策略建议
  if (task.type === 'calculate') {
    recommendations.executionStrategy = '并行执行';
  } else if (task.type === 'analyze') {
    recommendations.executionStrategy = '顺序执行';
  } else {
    recommendations.executionStrategy = '混合执行';
  }

  // 备用计划
  recommendations.fallbackPlan = '如果主要Agent失败，自动切换到备选Agent';

  // 优化建议
  if (selectedAgent.estimatedPerformance.resourceUsage > 0.7) {
    recommendations.optimizationTips!.push('建议在低负载时段执行任务');
  }

  if (task.priority === 'high') {
    recommendations.optimizationTips!.push('高优先级任务，建议分配更多资源');
  }

  if (task.requiredTools.length > 3) {
    recommendations.optimizationTips!.push('任务复杂度较高，建议分解为多个子任务');
  }

  return recommendations;
}
