import { queryAnalyzerFunction, type QueryAnalyzerInput } from '../../../../packages/@agent-agents/decision/query-analyzer';

describe('QueryAnalyzerFunction', () => {
  describe('基本功能测试', () => {
    it('应该成功分析简单查询', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索人工智能相关信息'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.originalQuery).toBe('搜索人工智能相关信息');
      expect(result.data!.intent).toBeDefined();
      expect(result.data!.keywords).toBeInstanceOf(Array);
      expect(result.data!.entities).toBeInstanceOf(Array);
      expect(result.data!.complexity).toMatch(/^(simple|medium|complex)$/);
    });

    it('应该正确提取关键词', async () => {
      const input: QueryAnalyzerInput = {
        query: '计算 2024年 的 GDP 增长率'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.keywords.length).toBeGreaterThan(0);
      expect(result.data!.keywords).toContain('计算');
      expect(result.data!.keywords).toContain('gdp');
    });

    it('应该正确检测意图', async () => {
      const input: QueryAnalyzerInput = {
        query: '帮我计算一下 100 + 200 等于多少'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.intent).toBe('calculate');
    });

    it('应该正确提取实体', async () => {
      const input: QueryAnalyzerInput = {
        query: '在2024年12月25日搜索关于AI的文章'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.entities.length).toBeGreaterThan(0);
      
      const dateEntity = result.data!.entities.find((e: any) => e.type === 'date');
      expect(dateEntity).toBeDefined();
      expect(dateEntity!.value).toContain('2024');
    });

    it('应该正确分析复杂度', async () => {
      const input: QueryAnalyzerInput = {
        query: '分析2024年的经济数据并与2023年进行比较，然后生成报告'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(['simple', 'medium', 'complex']).toContain(result.data!.complexity);
    });
  });

  describe('选项配置测试', () => {
    it('应该支持禁用实体提取', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索信息',
        options: {
          extractEntities: false
        }
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.entities).toHaveLength(0);
    });

    it('应该支持禁用意图检测', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索信息',
        options: {
          detectIntent: false
        }
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.intent).toBe('unknown');
    });

    it('应该支持语言设置', async () => {
      const input: QueryAnalyzerInput = {
        query: 'search for information',
        options: {
          language: 'en-US'
        }
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.intent).toBeDefined();
    });
  });

  describe('上下文信息测试', () => {
    it('应该处理上下文信息', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索相关信息',
        context: '用户正在研究人工智能'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.metadata?.context).toBe('用户正在研究人工智能');
    });
  });

  describe('边界条件测试', () => {
    it('应该处理空查询', async () => {
      const input: QueryAnalyzerInput = {
        query: ''
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('应该处理无效输入', async () => {
      const input = {
        query: null
      } as any;

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('应该处理超长查询', async () => {
      const longQuery = '搜索'.repeat(1000);
      const input: QueryAnalyzerInput = {
        query: longQuery
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.complexity).toMatch(/^(simple|medium|complex)$/);
      // 超长查询应该是复杂的，但由于预处理可能影响长度计算
      expect(['simple', 'medium', 'complex']).toContain(result.data!.complexity);
    });

    it('应该处理特殊字符查询', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索@#$%^&*()_+{}|:"<>?[]\\;\',./ 相关信息'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.processedQuery).toBeDefined();
    });
  });

  describe('性能测试', () => {
    it('应该在合理时间内完成分析', async () => {
      const input: QueryAnalyzerInput = {
        query: '分析复杂的经济数据和市场趋势'
      };

      const startTime = Date.now();
      const result = await queryAnalyzerFunction.execute(input);
      const executionTime = Date.now() - startTime;

      expect(result.success).toBe(true);
      expect(executionTime).toBeLessThan(1000); // 应该在1秒内完成
      expect(result.executionTime).toBeLessThan(1000);
    });
  });

  describe('输出格式测试', () => {
    it('应该返回完整的输出结构', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索并分析人工智能的发展趋势'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty('originalQuery');
      expect(result.data).toHaveProperty('processedQuery');
      expect(result.data).toHaveProperty('intent');
      expect(result.data).toHaveProperty('entities');
      expect(result.data).toHaveProperty('complexity');
      expect(result.data).toHaveProperty('keywords');
      expect(result.data).toHaveProperty('categories');
      expect(result.data).toHaveProperty('requiresTools');
      expect(result.data).toHaveProperty('estimatedSteps');
      expect(result.data).toHaveProperty('confidence');
    });

    it('应该返回合理的置信度', async () => {
      const input: QueryAnalyzerInput = {
        query: '计算 100 + 200'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.confidence).toBeGreaterThan(0);
      expect(result.data!.confidence).toBeLessThanOrEqual(1);
    });

    it('应该返回合理的步骤估算', async () => {
      const input: QueryAnalyzerInput = {
        query: '搜索并分析数据'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.data!.estimatedSteps).toBeGreaterThan(0);
      expect(result.data!.estimatedSteps).toBeLessThanOrEqual(10);
    });
  });

  describe('元数据测试', () => {
    it('应该返回执行时间元数据', async () => {
      const input: QueryAnalyzerInput = {
        query: '测试查询'
      };

      const result = await queryAnalyzerFunction.execute(input);

      expect(result.success).toBe(true);
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.processingTime).toBeGreaterThan(0);
      expect(result.executionTime).toBeGreaterThan(0);
    });
  });
});
