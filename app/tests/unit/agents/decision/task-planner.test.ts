import { taskPlannerFunction, type TaskPlannerInput } from '../../../../packages/@agent-agents/decision/task-planner';

describe('TaskPlannerFunction', () => {
  describe('基本功能测试', () => {
    it('应该成功创建简单任务计划', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'search',
          entities: [
            { type: 'keyword', value: '人工智能', confidence: 0.9 }
          ],
          keywords: ['人工智能', '发展'],
          categories: ['information'],
          requiresTools: ['web-search'],
          complexity: 'simple',
          estimatedSteps: 2
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.planId).toBeDefined();
      expect(result.data!.totalSteps).toBeGreaterThan(0);
      expect(result.data!.tasks).toBeInstanceOf(Array);
      expect(result.data!.executionStrategy).toMatch(/^(sequential|parallel|hybrid)$/);
    });

    it('应该正确创建主任务', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'calculate',
          entities: [
            { type: 'number', value: '100', confidence: 0.9 },
            { type: 'number', value: '200', confidence: 0.9 }
          ],
          keywords: ['计算', '加法'],
          categories: ['computation'],
          requiresTools: ['calculator'],
          complexity: 'simple',
          estimatedSteps: 2
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.tasks.length).toBeGreaterThan(0);
      
      const mainTask = result.data!.tasks.find((task: any) => task.name.includes('执行calculate任务'));
      expect(mainTask).toBeDefined();
      expect(mainTask!.type).toBe('calculate');
      expect(mainTask!.priority).toBe('high');
    });

    it('应该正确创建子任务', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'analyze',
          entities: [
            { type: 'keyword', value: '数据', confidence: 0.9 }
          ],
          keywords: ['分析', '数据'],
          categories: ['data'],
          requiresTools: ['json-parser', 'csv-processor'],
          complexity: 'medium',
          estimatedSteps: 4
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.tasks.length).toBeGreaterThan(1);
      
      const toolTasks = result.data!.tasks.filter((task: any) => task.requiredTools.length > 0);
      expect(toolTasks.length).toBeGreaterThan(0);
    });

    it('应该为复杂查询创建综合任务', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'create',
          entities: [
            { type: 'keyword', value: '报告', confidence: 0.9 }
          ],
          keywords: ['创建', '报告', '分析'],
          categories: ['creation'],
          requiresTools: ['text-analyzer', 'text-summarizer'],
          complexity: 'complex',
          estimatedSteps: 6
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      
      const synthesisTask = result.data!.tasks.find((task: any) => task.type === 'synthesize');
      expect(synthesisTask).toBeDefined();
      expect(synthesisTask!.name).toContain('综合结果');
    });
  });

  describe('约束条件测试', () => {
    it('应该遵循最大步骤限制', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'search',
          entities: [],
          keywords: ['搜索'],
          categories: ['information'],
          requiresTools: ['web-search', 'vector-search', 'semantic-search'],
          complexity: 'complex',
          estimatedSteps: 10
        },
        constraints: {
          maxSteps: 3
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.totalSteps).toBeLessThanOrEqual(3);
    });

    it('应该支持并行执行设置', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'calculate',
          entities: [],
          keywords: ['计算'],
          categories: ['computation'],
          requiresTools: ['calculator', 'statistics'],
          complexity: 'medium',
          estimatedSteps: 4
        },
        constraints: {
          parallelExecution: true
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.executionStrategy).toMatch(/^(parallel|hybrid)$/);
    });

    it('应该支持优先级设置', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'search',
          entities: [],
          keywords: ['搜索'],
          categories: ['information'],
          requiresTools: ['web-search'],
          complexity: 'simple',
          estimatedSteps: 2
        },
        constraints: {
          priority: 'high'
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.tasks[0].priority).toBe('high');
    });
  });

  describe('上下文信息测试', () => {
    it('应该处理可用Agent信息', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'analyze',
          entities: [],
          keywords: ['分析'],
          categories: ['data'],
          requiresTools: ['json-parser'],
          complexity: 'simple',
          estimatedSteps: 2
        },
        context: {
          availableAgents: ['decision-agent', 'expert-agent']
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.resourceRequirements.agents).toBeDefined();
    });

    it('应该处理可用工具信息', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'search',
          entities: [],
          keywords: ['搜索'],
          categories: ['information'],
          requiresTools: ['web-search'],
          complexity: 'simple',
          estimatedSteps: 2
        },
        context: {
          availableTools: ['web-search', 'vector-search']
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.resourceRequirements.tools).toBeDefined();
    });
  });

  describe('边界条件测试', () => {
    it('应该处理空查询分析', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: '',
          entities: [],
          keywords: [],
          categories: [],
          requiresTools: [],
          complexity: 'simple',
          estimatedSteps: 0
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.totalSteps).toBeGreaterThan(0);
    });

    it('应该处理无效输入', async () => {
      const input = {
        queryAnalysis: null
      } as any;

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('性能测试', () => {
    it('应该在合理时间内完成规划', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'analyze',
          entities: [
            { type: 'keyword', value: '数据', confidence: 0.9 },
            { type: 'keyword', value: '分析', confidence: 0.8 }
          ],
          keywords: ['分析', '数据', '处理'],
          categories: ['data', 'analysis'],
          requiresTools: ['json-parser', 'csv-processor', 'text-analyzer'],
          complexity: 'complex',
          estimatedSteps: 8
        }
      };

      const startTime = Date.now();
      const result = await taskPlannerFunction.execute(input);
      const executionTime = Date.now() - startTime;

      expect(result.success).toBe(true);
      expect(executionTime).toBeLessThan(1000);
      expect(result.executionTime).toBeLessThan(1000);
    });
  });

  describe('输出格式测试', () => {
    it('应该返回完整的计划结构', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'search',
          entities: [],
          keywords: ['搜索'],
          categories: ['information'],
          requiresTools: ['web-search'],
          complexity: 'simple',
          estimatedSteps: 2
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty('planId');
      expect(result.data).toHaveProperty('totalSteps');
      expect(result.data).toHaveProperty('estimatedDuration');
      expect(result.data).toHaveProperty('tasks');
      expect(result.data).toHaveProperty('executionStrategy');
      expect(result.data).toHaveProperty('resourceRequirements');
      expect(result.data).toHaveProperty('riskAssessment');
      expect(result.data).toHaveProperty('qualityMetrics');
    });

    it('应该返回合理的质量指标', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'calculate',
          entities: [],
          keywords: ['计算'],
          categories: ['computation'],
          requiresTools: ['calculator'],
          complexity: 'simple',
          estimatedSteps: 2
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.qualityMetrics.confidence).toBeGreaterThan(0);
      expect(result.data!.qualityMetrics.confidence).toBeLessThanOrEqual(1);
      expect(result.data!.qualityMetrics.completeness).toBeGreaterThan(0);
      expect(result.data!.qualityMetrics.completeness).toBeLessThanOrEqual(1);
      expect(result.data!.qualityMetrics.efficiency).toBeGreaterThan(0);
      expect(result.data!.qualityMetrics.efficiency).toBeLessThanOrEqual(1);
    });

    it('应该返回合理的风险评估', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'analyze',
          entities: [],
          keywords: ['分析'],
          categories: ['data'],
          requiresTools: ['json-parser'],
          complexity: 'simple',
          estimatedSteps: 2
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(['low', 'medium', 'high']).toContain(result.data!.riskAssessment.level);
      expect(result.data!.riskAssessment.factors).toBeInstanceOf(Array);
      expect(result.data!.riskAssessment.mitigations).toBeInstanceOf(Array);
    });
  });

  describe('元数据测试', () => {
    it('应该返回执行时间元数据', async () => {
      const input: TaskPlannerInput = {
        queryAnalysis: {
          intent: 'search',
          entities: [],
          keywords: ['搜索'],
          categories: ['information'],
          requiresTools: ['web-search'],
          complexity: 'simple',
          estimatedSteps: 2
        }
      };

      const result = await taskPlannerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.processingTime).toBeGreaterThan(0);
      expect(result.metadata?.taskCount).toBeGreaterThan(0);
      expect(result.executionTime).toBeGreaterThan(0);
    });
  });
});
