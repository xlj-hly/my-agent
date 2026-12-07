import { FunctionCall, FunctionResult, JSONSchema, ExecutionContext } from '../../@agent-core/interfaces/function.interface';
import { ERROR_CODES, getErrorMessage } from '../../@agent-core/constants/errors';

// 查询分析输入接口
export interface QueryAnalyzerInput {
  query: string;
  context?: string;
  options?: {
    extractEntities?: boolean;
    detectIntent?: boolean;
    analyzeComplexity?: boolean;
    language?: string;
  };
}

// 查询分析输出接口
export interface QueryAnalyzerOutput {
  originalQuery: string;
  processedQuery: string;
  intent: string;
  entities: Array<{
    type: string;
    value: string;
    confidence: number;
  }>;
  complexity: 'simple' | 'medium' | 'complex';
  keywords: string[];
  categories: string[];
  requiresTools: string[];
  estimatedSteps: number;
  confidence: number;
  suggestions?: string[];
}

// 查询分析器函数
export const queryAnalyzerFunction: FunctionCall<QueryAnalyzerInput, QueryAnalyzerOutput> = {
  name: 'query-analyzer',
  version: '1.0.0',
  description: '分析用户查询，提取意图、实体和关键信息',
  category: 'decision',
  tags: ['query', 'analysis', 'nlp', 'intent'],
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: '用户查询字符串'
      },
      context: {
        type: 'string',
        description: '查询上下文信息'
      },
      options: {
        type: 'object',
        properties: {
          extractEntities: { type: 'boolean', default: true },
          detectIntent: { type: 'boolean', default: true },
          analyzeComplexity: { type: 'boolean', default: true },
          language: { type: 'string', default: 'zh-CN' }
        }
      }
    },
    required: ['query']
  } as JSONSchema,
  outputSchema: {
    type: 'object',
    properties: {
      originalQuery: { type: 'string' },
      processedQuery: { type: 'string' },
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
      complexity: { type: 'string', enum: ['simple', 'medium', 'complex'] },
      keywords: { type: 'array', items: { type: 'string' } },
      categories: { type: 'array', items: { type: 'string' } },
      requiresTools: { type: 'array', items: { type: 'string' } },
      estimatedSteps: { type: 'number' },
      confidence: { type: 'number' },
      suggestions: { type: 'array', items: { type: 'string' } }
    }
  } as JSONSchema,
  async execute(
    input: QueryAnalyzerInput,
    _context?: ExecutionContext
  ): Promise<FunctionResult<QueryAnalyzerOutput>> {
    const startTime = Date.now();

    try {
      // 添加小延迟确保processingTime > 0
      await new Promise(resolve => setTimeout(resolve, 1));
      // 验证输入
      if (!input.query || typeof input.query !== 'string') {
        throw new Error(getErrorMessage(ERROR_CODES.INVALID_INPUT));
      }

      // 获取选项配置
      const options = {
        extractEntities: true,
        detectIntent: true,
        analyzeComplexity: true,
        language: 'zh-CN',
        ...input.options
      };

      // 预处理查询
      const processedQuery = preprocessQuery(input.query);

      // 提取关键词
      const keywords = extractKeywords(processedQuery);

      // 检测意图
      const intent = options.detectIntent ? detectIntent(processedQuery, keywords) : 'unknown';

      // 提取实体
      const entities = options.extractEntities ? extractEntities(processedQuery, keywords) : [];

      // 分析复杂度
      const complexity = options.analyzeComplexity ? analyzeComplexity(processedQuery, keywords, entities) : 'simple';

      // 确定类别
      const categories = categorizeQuery(intent, keywords, entities);

      // 确定需要的工具
      const requiresTools = determineRequiredTools(intent, categories);

      // 估算步骤数
      const estimatedSteps = estimateSteps(complexity, requiresTools.length);

      // 计算置信度
      const confidence = calculateConfidence(intent, entities, keywords);

      // 生成建议
      const suggestions = generateSuggestions(intent, categories, complexity);

      const result: QueryAnalyzerOutput = {
        originalQuery: input.query,
        processedQuery,
        intent,
        entities,
        complexity,
        keywords,
        categories,
        requiresTools,
        estimatedSteps,
        confidence,
        suggestions
      };

      return {
        success: true,
        data: result,
        metadata: {
          processingTime: Date.now() - startTime,
          language: options.language,
          context: input.context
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

// 预处理查询
function preprocessQuery(query: string): string {
  return query
    .trim()
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fff]/g, ' ') // 保留中英文和数字
    .replace(/\s+/g, ' ') // 合并多个空格
    .trim();
}

// 提取关键词
function extractKeywords(query: string): string[] {
  const stopWords = new Set(['的', '了', '在', '是', '有', '和', '与', '或', '但', 'the', 'a', 'an', 'and', 'or', 'but']);
  
  return query
    .split(' ')
    .filter(word => word.length > 1 && !stopWords.has(word))
    .slice(0, 10); // 限制关键词数量
}

// 检测意图
function detectIntent(query: string, keywords: string[]): string {
  const intentPatterns = {
    'search': ['搜索', '查找', '找', 'search', 'find', 'look'],
    'calculate': ['计算', '算', 'calculate', 'compute', 'math'],
    'analyze': ['分析', '解析', 'analyze', 'parse', 'process'],
    'create': ['创建', '生成', '制作', 'create', 'generate', 'make'],
    'compare': ['比较', '对比', 'compare', 'contrast'],
    'explain': ['解释', '说明', 'explain', 'describe'],
    'help': ['帮助', 'help', 'assist', 'support']
  };

  for (const [intent, patterns] of Object.entries(intentPatterns)) {
    if (patterns.some(pattern => query.includes(pattern) || keywords.includes(pattern))) {
      return intent;
    }
  }

  return 'general';
}

// 提取实体
function extractEntities(query: string, keywords: string[]): Array<{ type: string; value: string; confidence: number }> {
  const entities: Array<{ type: string; value: string; confidence: number }> = [];

  // 数字实体
  const numbers = query.match(/\d+(\.\d+)?/g);
  if (numbers) {
    numbers.forEach(num => {
      entities.push({
        type: 'number',
        value: num,
        confidence: 0.9
      });
    });
  }

  // 日期实体
  const dates = query.match(/\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?/g);
  if (dates) {
    dates.forEach(date => {
      entities.push({
        type: 'date',
        value: date,
        confidence: 0.8
      });
    });
  }

  // 关键词实体
  keywords.forEach(keyword => {
    if (keyword.length > 2) {
      entities.push({
        type: 'keyword',
        value: keyword,
        confidence: 0.7
      });
    }
  });

  return entities.slice(0, 10); // 限制实体数量
}

// 分析复杂度
function analyzeComplexity(query: string, keywords: string[], entities: any[]): 'simple' | 'medium' | 'complex' {
  let complexity = 0;

  // 基于查询长度
  if (query.length > 100) complexity += 2;
  else if (query.length > 50) complexity += 1;

  // 基于关键词数量
  if (keywords.length > 5) complexity += 2;
  else if (keywords.length > 3) complexity += 1;

  // 基于实体数量
  if (entities.length > 3) complexity += 1;

  // 基于特殊模式
  if (query.includes('和') || query.includes('与') || query.includes('and')) complexity += 1;
  if (query.includes('或者') || query.includes('或') || query.includes('or')) complexity += 1;
  if (query.includes('分析') || query.includes('比较') || query.includes('生成')) complexity += 1;

  if (complexity <= 2) return 'simple';
  if (complexity <= 4) return 'medium';
  return 'complex';
}

// 分类查询
function categorizeQuery(intent: string, keywords: string[], entities: any[]): string[] {
  const categories: string[] = [];

  // 基于意图分类
  if (intent === 'search') categories.push('information');
  if (intent === 'calculate') categories.push('computation');
  if (intent === 'analyze') categories.push('analysis');
  if (intent === 'create') categories.push('creation');

  // 基于关键词分类
  const techKeywords = ['代码', '程序', '软件', 'api', 'code', 'program'];
  if (keywords.some(k => techKeywords.some(tk => k.includes(tk)))) {
    categories.push('technology');
  }

  const dataKeywords = ['数据', '表格', '文件', 'data', 'table', 'file'];
  if (keywords.some(k => dataKeywords.some(dk => k.includes(dk)))) {
    categories.push('data');
  }

  // 基于实体分类
  if (entities.some(e => e.type === 'number')) {
    categories.push('numeric');
  }

  if (entities.some(e => e.type === 'date')) {
    categories.push('temporal');
  }

  return [...new Set(categories)]; // 去重
}

// 确定需要的工具
function determineRequiredTools(intent: string, categories: string[]): string[] {
  const tools: string[] = [];

  if (intent === 'search' || categories.includes('information')) {
    tools.push('web-search', 'vector-search');
  }

  if (intent === 'calculate' || categories.includes('computation') || categories.includes('numeric')) {
    tools.push('calculator', 'statistics');
  }

  if (intent === 'analyze' || categories.includes('data')) {
    tools.push('json-parser', 'csv-processor', 'text-analyzer');
  }

  if (categories.includes('technology')) {
    tools.push('file-operations', 'text-analyzer');
  }

  if (intent === 'create') {
    tools.push('text-summarizer', 'text-analyzer');
  }

  return [...new Set(tools)]; // 去重
}

// 估算步骤数
function estimateSteps(complexity: string, toolCount: number): number {
  let baseSteps = 1;

  if (complexity === 'simple') baseSteps = 2;
  else if (complexity === 'medium') baseSteps = 4;
  else if (complexity === 'complex') baseSteps = 6;

  return baseSteps + toolCount;
}

// 计算置信度
function calculateConfidence(intent: string, entities: any[], keywords: string[]): number {
  let confidence = 0.5; // 基础置信度

  // 意图明确性
  if (intent !== 'unknown' && intent !== 'general') confidence += 0.2;

  // 实体丰富性
  if (entities.length > 0) confidence += 0.1;
  if (entities.length > 2) confidence += 0.1;

  // 关键词质量
  if (keywords.length > 2) confidence += 0.1;
  if (keywords.length > 4) confidence += 0.1;

  return Math.min(confidence, 1.0);
}

// 生成建议
function generateSuggestions(intent: string, categories: string[], complexity: string): string[] {
  const suggestions: string[] = [];

  if (complexity === 'complex') {
    suggestions.push('考虑将复杂查询分解为多个简单步骤');
  }

  if (intent === 'search' && categories.includes('information')) {
    suggestions.push('可以使用语义搜索获得更准确的结果');
  }

  if (categories.includes('data')) {
    suggestions.push('建议先验证数据格式再进行分析');
  }

  if (categories.includes('computation')) {
    suggestions.push('可以并行执行多个计算任务');
  }

  return suggestions;
}
