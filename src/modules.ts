import type { CoreModule } from './types';

export const modules: CoreModule[] = [
  {
    id: 'overview',
    title: '整体架构概览',
    subtitle: 'Hermes Agent 全景图',
    emoji: '🏛️',
    color: 'gold',
    fileLocation: '项目根目录',
    designIntent: 'Hermes Agent 是 Nous Research 开发的**自进化AI Agent**，核心设计哲学是：一切皆插件/Provider、异步/后台化所有I/O、深度安全防御、生产级韧性、自学习闭环。它支持200+模型、10+IM平台接入、MCP生态、多Agent并行、记忆持久化，可运行在从$5 VPS到GPU集群的任何环境。',
    keyFiles: [
      'run_agent.py — AIAgent 主类',
      'agent/conversation_loop.py — ReAct 对话循环',
      'tools/registry.py — 工具注册表',
      'gateway/run.py — 多平台网关',
    ],
    keyPoints: [
      'AIAgent 是核心类，持有凭证/客户端/状态/工具集/记忆',
      '所有扩展点使用"自注册 + 注册表 + 能力探测"模式',
      '所有I/O操作异步/后台化，主ReAct循环保持可中断',
      '多层安全护栏在注册期/分发期/执行期/结果期层层把关',
    ],
    codeExamples: [
      {
        title: '最简启动示例',
        language: 'python',
        code: `from run_agent import AIAgent

agent = AIAgent(model="gpt-4o-mini")
async for delta in agent.run_conversation_stream("你好！"):
    print(delta, end="", flush=True)`,
        explanation: '最简启动：创建AIAgent实例，流式接收回复。AIAgent自动加载工具集、MCP服务器、记忆系统。'
      }
    ],
    architectureNodes: [
      { id: 'user', label: '用户 / IM平台', x: 50, y: 30, color: 'gold', description: 'CLI / TUI / Telegram / Discord / Slack / WeChat...' },
      { id: 'gateway', label: 'Gateway 网关', x: 200, y: 30, color: 'cyan', description: '多平台接入、Session隔离、LRU Agent缓存、authz授权' },
      { id: 'agent', label: 'AIAgent', x: 380, y: 30, color: 'purple', description: '核心Agent：持有模型/工具/记忆/MCP/子代理' },
      { id: 'loop', label: 'ReAct Loop', x: 380, y: 130, color: 'cyan', description: '对话循环：LLM调用→工具执行→重试→记忆同步' },
      { id: 'llm', label: 'LLM Providers', x: 560, y: 80, color: 'green', description: '40+模型：OpenAI/Anthropic/Gemini/DeepSeek/Kimi/...' },
      { id: 'tools', label: 'ToolRegistry', x: 200, y: 220, color: 'purple', description: '工具注册表：自注册、能力探测、安全护栏、并发执行' },
      { id: 'mcp', label: 'MCP Clients', x: 380, y: 220, color: 'cyan', description: '外部MCP服务器：stdio/HTTP/SSE、OAuth、自动重连' },
      { id: 'memory', label: 'Memory Manager', x: 560, y: 220, color: 'gold', description: '记忆编排：内置+外部Provider(Honcho/Mem0)、围栏注入' },
      { id: 'skills', label: 'Skills System', x: 200, y: 310, color: 'green', description: '技能系统：渐进式披露、自我学习、Curator后台整理' },
      { id: 'delegate', label: 'Delegate Subagents', x: 380, y: 310, color: 'orange', description: '子代理委托：隔离上下文、并行执行、心跳监控' },
      { id: 'builtin', label: '内置工具', x: 50, y: 220, color: 'orange', description: 'file/terminal/web/browser/todo...' },
    ],
    architectureEdges: [
      { from: 'user', to: 'gateway', label: '消息', animated: true },
      { from: 'gateway', to: 'agent', label: '路由' },
      { from: 'agent', to: 'loop', label: '驱动' },
      { from: 'loop', to: 'llm', label: 'API调用', animated: true },
      { from: 'loop', to: 'tools', label: 'tool_calls' },
      { from: 'loop', to: 'memory', label: 'prefetch/sync' },
      { from: 'tools', to: 'mcp', label: '动态注册' },
      { from: 'tools', to: 'builtin', label: '内置' },
      { from: 'loop', to: 'skills', label: '技能索引' },
      { from: 'loop', to: 'delegate', label: 'spawn' },
    ],
    philosophy: [
      '一切皆插件 —— 模型/记忆/平台/工具/MCP全部用注册表模式',
      '异步化一切 I/O —— 记忆同步、MCP连接、子代理、Curator全部后台运行',
      '深度防御 —— 注册/分发/执行/结果四层安全检查',
      '生产级韧性 —— 指数退避、fallback链、自动重连、心跳监控',
      '自学习闭环 —— /learn + Curator 让Agent从经验中沉淀技能',
    ]
  },
  {
    id: 'conversation-loop',
    title: '对话循环 ReAct Loop',
    subtitle: 'Agent 的心脏：一次用户回合的完整驱动',
    emoji: '🔁',
    color: 'cyan',
    fileLocation: 'agent/conversation_loop.py (~3900行)',
    designIntent: '这是整个Agent的"心脏"——`run_conversation()` 驱动函数。它负责一次完整用户回合：上下文构建、模型调用、工具分发、重试回退、上下文压缩、流式输出、中断处理、后处理钩子。System Prompt 做字节级缓存最大化KV缓存命中率，Memory注入在用户消息而非系统提示避免破坏缓存前缀。',
    keyFiles: [
      'agent/conversation_loop.py — 主循环 run_conversation()',
      'agent/turn_context.py — build_turn_context() 回合上下文构建',
      'agent/tool_executor.py — 工具并发执行（最多8线程）',
      'agent/turn_finalizer.py — 回合结束收尾',
      'agent/error_classifier.py — API错误分类',
      'agent/iteration_budget.py — 迭代预算控制',
    ],
    keyPoints: [
      'System Prompt 一次构造、SQLite缓存、逐turn复用 → 最大化 Anthropic/OpenAI prompt caching',
      'ReAct while循环：LLM调用 → 根据finish_reason分发 → 工具结果回灌 → 循环',
      'Memory注入在user message（非system prompt），避免破坏缓存前缀',
      '错误分类 → 自适应退避 → fallback provider 自动切换',
      'IterationBudget 限制总迭代数，grace_call兜底',
      'turn_finalize：持久化会话 + 后台同步记忆 + Curator技能学习触发',
    ],
    codeExamples: [
      {
        title: 'ReAct 循环骨架',
        language: 'python',
        code: `def run_conversation(agent, user_message, ...):
    _ctx = build_turn_context(agent, user_message)
    messages = _ctx.messages

    while api_call_count < agent.max_iterations:
        if agent._interrupt_requested: break

        # 注入记忆和插件，净化消息，应用缓存控制
        api_messages = inject_memory_and_plugins(messages)
        api_messages = sanitize_and_cache(api_messages)

        # 调用LLM（含重试/退避/fallback链）
        response = call_api_with_retry(agent, api_messages)

        if response.finish_reason == "tool_calls":
            # 顺序/并发执行工具，结果回灌
            results = agent._execute_tool_calls(response.tool_calls)
            messages.extend([assistant_msg, *results])
        elif response.finish_reason == "length":
            messages.append(build_continuation_prompt(response))
        elif response.finish_reason == "stop":
            final_response = response.content; break

    # 回合收尾（后台异步）
    agent.memory_manager.sync_all_background(user, asst)
    agent.maybe_trigger_curator()
    return final_response`,
        explanation: '核心ReAct模式：Thought → Action → Observation 循环。finish_reason决定下一步：tool_calls则执行工具回灌结果，length则续写，stop则结束。所有I/O收尾工作在后台不阻塞响应。'
      }
    ],
    philosophy: [
      '字节级缓存稳定 —— System Prompt只在必要时变化，最大化KV缓存命中率节省token和延迟',
      '可中断设计 —— 任何时刻检查_interrupt_requested，用户可随时打断重定向',
      '弹性优先 —— 多层重试/回退/降级，不把单次API失败暴露给用户',
      '永不阻塞主循环 —— 记忆同步/Curator都丢后台线程',
    ]
  },
  {
    id: 'tool-registry',
    title: '工具系统 ToolRegistry',
    subtitle: '自注册、动态发现、多层安全的工具中枢',
    emoji: '🔧',
    color: 'purple',
    fileLocation: 'tools/registry.py',
    designIntent: '所有工具通过**模块导入时自动注册**模式（`registry.register()`在文件顶层调用）汇总到单例ToolRegistry。它解决：工具自发现（AST静态扫描）、动态schema（运行时配置驱动）、能力探测TTL缓存（Docker/Modal/Playwright探测成本高）、MCP热插拔、插件override审计、并发快照读取。是Agent与外部世界交互的"函数表面"。',
    keyFiles: [
      'tools/registry.py — ToolEntry/ToolRegistry/discover_builtin_tools',
      'agent/tool_executor.py — 顺序/并发工具执行（ThreadPool最多8）',
      'agent/tool_guardrails.py — 危险操作护栏',
      'tools/approval.py — 命令审批队列',
      'tools/path_security.py — 路径穿越防护',
      'tools/write_approval.py — 文件写入审批',
      'tools/threat_patterns.py — 提示注入检测',
    ],
    keyPoints: [
      '新增工具只需写文件+顶层registry.register()，无需改任何中央列表',
      'discover_builtin_tools()用AST静态扫描tools/*.py找顶层register调用，然后import触发自注册',
      'ToolEntry带check_fn（能力探测），结果TTL 30s缓存',
      'generation单调版本号：MCP热插拔后generation变化，调用方自动失效缓存',
      'RLock+快照读：MCP后台刷新registry不阻塞业务线程',
      '四层安全栈：注册期(shadow拒绝)→分发期(guardrails)→执行期(approval)→结果期(credential scrub)',
    ],
    codeExamples: [
      {
        title: '工具自注册模式',
        language: 'python',
        code: `# tools/terminal_tool.py — 文件末尾
registry.register(
    name="terminal",
    toolset="terminal",
    schema={
        "name": "terminal",
        "description": "Run a shell command",
        "parameters": {"type": "object", "properties": {...}}
    },
    handler=_terminal_handler,
    check_fn=check_terminal_requirements,
    is_async=False,
)

# registry.py 核心注册逻辑
class ToolRegistry:
    def __init__(self):
        self._tools: Dict[str, ToolEntry] = {}
        self._lock = threading.RLock()
        self._generation = 0

    def register(self, name, ..., override=False):
        with self._lock:
            existing = self._tools.get(name)
            if existing and not override:
                logger.error("Tool REJECTED: would shadow existing")
                return
            self._tools[name] = ToolEntry(...)
            self._generation += 1`,
        explanation: '每个工具文件在模块顶层调用registry.register()，启动时AST扫描发现后import触发注册。RLock保证线程安全，generation版本号支持memoize，override=True允许插件替换内置工具（有审计日志）。'
      }
    ],
    philosophy: [
      '约定优于配置 —— 顶层register()调用即注册，零配置',
      '能力探测惰性执行+TTL缓存 —— 避免每次调用都检测Docker/Modal',
      'Shadow防护 —— 不同toolset的同名工具默认拒绝注册，防恶意覆盖',
      '快照读取 —— 读不加锁，copy-on-write，MCP热插拔不阻塞业务',
    ]
  },
  {
    id: 'skills',
    title: '技能系统 Skills',
    subtitle: '渐进式披露 + 自学习闭环',
    emoji: '📚',
    color: 'green',
    fileLocation: 'tools/skills_tool.py + agent/curator.py',
    designIntent: 'Skills是"可复用操作手册"，存放于SKILL.md。采用Anthropic启发的**渐进式披露**：第1层只展示name+≤60字描述给模型（省token）；第2层skill_view按需加载全文；第3层加载references/scripts。通过`/learn`命令+Curator后台守护进程实现**自我学习闭环**——完成复杂任务后Agent可自主沉淀技能。',
    keyFiles: [
      'tools/skills_tool.py — skills_list/skill_view/skill_manage工具',
      'agent/learn_prompt.py — /learn命令构造学习提示',
      'agent/curator.py — 后台AI守护进程，归档/合并/修复技能',
      'tools/skills_hub.py — Skills Hub社区源、信任等级、隔离审计',
      'tools/skills_guard.py — 安装前安全AST扫描',
    ],
    keyPoints: [
      'tier1常驻系统提示：只有name+60字描述，节省大量token',
      '模型判断相关→调用skill_view加载全文，不相关则忽略',
      '/learn把"从对话沉淀技能"变成普通一回合，复用现有工具集',
      'Curator用廉价aux模型在Agent空闲时后台审查/合并/归档技能',
      'Skills Hub第三方源：quarantine隔离→AST扫描→信任等级→安装',
      '只归档不删除（archive可恢复），防止curator误删用户技能',
    ],
    codeExamples: [
      {
        title: '渐进式披露 + 自学习',
        language: 'python',
        code: `# tier1：系统提示常驻精简索引
def build_skill_index():
    metas = []
    for skill_dir in SKILLS_DIR.iterdir():
        fm = parse_yaml_frontmatter(skill_dir / "SKILL.md")
        metas.append(f"- {fm['name']}: {fm['description'][:60]}")
    return "Available skills (use skill_view to load):\\n" + "\\n".join(metas)

# /learn 命令：把经验沉淀为技能
def build_learn_prompt(req):
    return f"""[/learn] Extract a reusable skill from:
{req}
1. Gather sources with read_file/web_extract
2. Author SKILL.md via skill_manage(action=create)
Follow the authoring standards: ≤60char desc, section order, Hermes tools."""

# Curator：空闲时后台维护
def maybe_run_curator():
    if is_idle() and hours_since_last_run() > interval:
        Thread(target=lambda: AIAgent(
            model=aux_model  # 用便宜模型
        ).run(review_prompt)).start()`,
        explanation: '渐进式披露大幅节省上下文窗口：100个技能只占几百token而非几万。Curator用廉价模型后台非侵入式维护，学习闭环复用Agent现有工具链而非新蒸馏引擎。'
      }
    ],
    philosophy: [
      '渐进式披露 —— 永远不要把所有信息一次性塞给模型',
      '无独立蒸馏引擎 —— 学习复用Agent自己的工具，降低复杂度',
      '后台低优先级 —— Curator用便宜模型、空闲时运行、不阻塞用户',
      '不删除只归档 —— 保守策略，误操作可恢复',
    ]
  },
  {
    id: 'memory',
    title: '记忆系统 MemoryManager',
    subtitle: '编排器模式 + 可插拔Provider',
    emoji: '🧠',
    color: 'gold',
    fileLocation: 'agent/memory_manager.py',
    designIntent: '为Agent提供跨会话持久化记忆，采用**编排器+可插拔Provider**模式：内建provider始终存在，外部provider（Honcho/Hindsight/Mem0）最多允许一个（避免schema膨胀和写入冲突）。回合前prefetch同步召回注入user message（用<memory-context>围栏），回合后异步sync到后端，StreamingContextScrubber流式输出时自动剥离围栏防止泄漏给用户。',
    keyFiles: [
      'agent/memory_manager.py — MemoryManager编排器+StreamingContextScrubber',
      'agent/memory_provider.py — MemoryProvider抽象基类(ABC)',
      'tools/memory_tool.py — 内建MEMORY.md记忆工具',
      'plugins/memory/ — 外部记忆插件目录',
    ],
    keyPoints: [
      '内建provider常驻 + 外部provider最多1个（硬约束，防冲突）',
      'prefetch回合前同步召回，sync回合后后台写入（单worker串行保证顺序）',
      '<memory-context>围栏包裹记忆内容，模型知道这是内部便签',
      'StreamingContextScrubber是跨chunk状态机，流式输出时自动剥离围栏标记',
      '单线程_sync_executor保证turn N的sync先于turn N+1，避免顺序错乱',
      '外部provider不能注册clarify/delegate_task等保留工具名',
    ],
    codeExamples: [
      {
        title: 'MemoryManager核心',
        language: 'python',
        code: `class MemoryManager:
    def __init__(self):
        self._providers: List[MemoryProvider] = []
        self._sync_executor = ThreadPoolExecutor(max_workers=1)

    def prefetch_all(self, query, *, session_id=""):
        """回合前：同步召回所有provider的记忆"""
        parts = []
        for p in self._providers:
            try:
                parts.append(p.prefetch(query, session_id=session_id))
            except Exception:
                pass  # 一个坏了不阻塞其他
        return "\\n\\n".join(parts)

    def sync_all(self, user, asst, **kw):
        """回合后：后台持久化，永不阻塞主循环"""
        def _run():
            for p in self._providers:
                try:
                    p.sync_turn(user, asst, **kw)
                except Exception:
                    logger.warning(...)
        self._submit_background(_run)

def build_memory_context_block(raw):
    return (f"<memory-context>\\n"
            f"[System: Persistent user memory]\\n\\n"
            f"{raw}\\n</memory-context>")`,
        explanation: '编排器模式：MemoryManager不存记忆，只协调多个provider。prefetch同步（等结果注入上下文），sync异步（不阻塞响应）。围栏标记+流式scrubber确保内部记忆标签永远不泄漏给用户。'
      }
    ],
    philosophy: [
      '一外部provider硬约束 —— 防止工具schema膨胀和后端写入冲突',
      '后台单线程写入 —— 任何provider卡顿都不卡死主对话循环',
      '围栏+流式清洗 —— 内部便签严格隔离，用户永远看不到注入标记',
      '容错设计 —— 单个provider异常不影响其他provider和主流程',
    ]
  },
  {
    id: 'providers',
    title: '多模型适配 ProviderProfile',
    subtitle: '声明式描述40+模型提供商',
    emoji: '🔌',
    color: 'green',
    fileLocation: 'providers/base.py + model_tools.py',
    designIntent: '用**声明式dataclass（ProviderProfile）**描述每个推理提供商的"个性"：鉴权、端点、模型列表、能力（视觉/工具调用）、Quirks（温度策略/消息预处理/extra_body位置）。Profile只描述"长什么样"不写"怎么调用"，transport层按api_mode（chat_completions/anthropic_messages/bedrock_converse/codex_responses）统一调用，差异化通过hook钩子实现。',
    keyFiles: [
      'providers/base.py — ProviderProfile dataclass基类',
      'model_tools.py — 40+ProviderProfile实例化注册',
      'agent/transports/ — 按API协议族分层的传输层',
      'agent/anthropic_adapter.py / bedrock_adapter.py — 专门协议适配',
      'agent/auxiliary_client.py — 廉价辅助模型客户端',
    ],
    keyPoints: [
      '声明式vs命令式：Profile是纯数据描述，不含调用逻辑',
      'api_mode分层：不按provider分transport，按API协议族分4种',
      'OMIT_TEMPERATURE哨兵处理不接受temperature参数的provider（如Kimi）',
      'build_extra_body vs build_api_kwargs_extras：区分top-level和extra_body参数',
      'fallback chain：主provider触发可恢复错误（429/auth/content_filter）时自动切换',
      'fallback时重写system prompt中Model/Provider行保持诚实',
    ],
    codeExamples: [
      {
        title: 'ProviderProfile声明式定义',
        language: 'python',
        code: `@dataclass
class ProviderProfile:
    name: str
    api_mode: str = "chat_completions"  # 4种协议族
    base_url: str = ""
    auth_type: str = "api_key"
    supports_vision: bool = False
    fixed_temperature: Any = None
    default_headers: dict = field(default_factory=dict)

    def prepare_messages(self, messages): return messages
    def build_extra_body(self, **ctx): return {}
    def fetch_models(self, *, api_key=None, ...):
        req = Request(f"{self.base_url}/models")
        if api_key:
            req.add_header("Authorization", f"Bearer {api_key}")
        return [m["id"] for m in json.loads(urlopen(req))["data"]]

# 实例化（model_tools.py）
PROFILES = {
    "openai": ProviderProfile(
        name="openai", base_url="https://api.openai.com/v1",
        supports_vision=True, default_aux_model="gpt-4o-mini"),
    "anthropic": ProviderProfile(
        name="anthropic", api_mode="anthropic_messages",
        supports_vision=True, ...),
    "ollama": ProviderProfile(
        name="ollama", base_url="http://localhost:11434/v1", ...),
}`,
        explanation: '新增provider只需实例化ProviderProfile，无需写新transport。按api_mode复用4种传输层之一，通过hooks差异化处理。这种设计让Hermes轻松支持了40+模型提供商。'
      }
    ],
    philosophy: [
      '数据与逻辑分离 —— Profile纯描述，transport统一调用，hooks差异化',
      '协议族分层 —— 不每个provider一个transport，按API规范分4种',
      '优雅降级 —— fallback链透明切换，用户无感知',
      '保持诚实 —— fallback时重写system prompt中的模型信息',
    ]
  },
  {
    id: 'mcp',
    title: 'MCP协议支持',
    subtitle: '单事件循环 + 三传输 + 深度安全',
    emoji: '🔗',
    color: 'cyan',
    fileLocation: 'tools/mcp_tool.py (~2600行)',
    designIntent: '实现MCP(Model Context Protocol)客户端，支持stdio/Streamable HTTP/SSE三种传输。核心是**后台专用asyncio事件循环+每服务器长连Task**架构：所有MCP连接共享同一个守护线程asyncio loop，通过run_coroutine_threadsafe桥接同步调用方。带自动重连（指数退避）、凭证脱敏、提示注入扫描、Sampling反向LLM调用、Elicitation用户输入、OAuth、keepalive、并行调用opt-in。',
    keyFiles: [
      'tools/mcp_tool.py — 整个MCP客户端实现（~2600行）',
      'tools/mcp_oauth.py / mcp_oauth_manager.py — OAuth支持',
      'hermes_cli/mcp_config.py / mcp_catalog.py / mcp_security.py — CLI配置/目录/启动',
      'mcp_serve.py — 反向：Hermes作为MCP server对外暴露',
    ],
    keyPoints: [
      '单_mcp_loop：所有MCP server协程跑在同一个后台asyncio loop上',
      '三种传输：stdio子进程 / Streamable HTTP / SSE',
      '_build_safe_env：子进程环境白名单（只传PATH/HOME/TMP+用户显式env）',
      '_sanitize_error：正则剥离错误消息中的凭证(ghp_/sk-/Bearer/password=)',
      '_scan_mcp_description：扫描tool description中的提示注入模式',
      '自动重连：指数退避最多5次，凭据错误不重试',
      'SamplingHandler：server请求LLM补全时用Hermes自己的模型（受max_rpm限制）',
      'supports_parallel_tool_calls：每server单独声明（不是所有MCP server能并发）',
    ],
    codeExamples: [
      {
        title: 'MCPServer长连协程核心',
        language: 'python',
        code: `class MCPServer:
    async def run(self, config):
        backoff = 1.0
        while True:
            try:
                if self._is_http():
                    await self._run_http(config)
                else:
                    await self._run_stdio(config)
                if self._shutdown_event.is_set(): break
            except Exception as exc:
                if initial_retries < MAX_INITIAL_RETRIES:
                    await asyncio.sleep(backoff)
                    backoff = min(backoff * 2, MAX_BACKOFF)
                    initial_retries += 1; continue
                self._error = exc; return

    async def _discover_tools(self):
        if not self._advertises_tools():
            self._tools = []; return
        tools_result = await self.session.list_tools()
        for t in tools_result.tools:
            _scan_mcp_description(self.name, t.name, t.description)
            registry.register(
                name=f"mcp_{t.name}",
                toolset=f"mcp-{self.name}",
                schema=_mcp_schema_to_openai(t),
                handler=_mcp_call_handler,
            )

def _build_safe_env(user_env):
    env = {k:v for k,v in os.environ.items()
           if k in _SAFE_ENV_KEYS or k.startswith("XDG_")}
    env.update(user_env or {}); return env`,
        explanation: '每个MCP server是一个长协程，异常时指数退避重连。发现工具后动态注册到ToolRegistry，Agent像调用内置工具一样调用。环境白名单+凭证脱敏+description扫描构成深度安全。'
      }
    ],
    philosophy: [
      '单loop多任务 —— 避免跨线程问题，用run_coroutine_threadsafe桥接',
      '深度安全 —— env白名单+凭证正则脱敏+注入扫描+OSV预检',
      '能力门控 —— prompt/resource-only server不报错，跳过工具注册',
      '并行opt-in —— 保守默认，每个server声明自己是否支持并发',
    ]
  },
  {
    id: 'delegate',
    title: '子代理委托 Delegate',
    subtitle: '隔离上下文 + 并行执行 + 心跳监控',
    emoji: '🤝',
    color: 'orange',
    fileLocation: 'tools/delegate_tool.py',
    designIntent: '让主Agent spawn多个**隔离上下文的子AIAgent**处理独立子任务。支持同步批量（并发3）和异步后台（fire-and-forget）。每个子agent有独立对话历史、独立task_id、受限工具集、专属system prompt。父agent只看到总结摘要，**不看到中间推理和工具调用**——实现思维隔离和并行探索。支持orchestrator模式多层嵌套（受深度控制）。',
    keyFiles: [
      'tools/delegate_tool.py — 核心实现',
      'tools/async_delegation.py — 后台异步委托管理',
      'agent/moa_loop.py — Mixture-of-Agents跨模型并行聚合',
    ],
    keyPoints: [
      'DELEGATE_BLOCKED_TOOLS黑名单：子agent禁止递归委托/交互澄清/写共享记忆/跨平台发消息',
      '_worker线程审批回调默认auto-deny（worker线程没有stdin所有权，防死锁）',
      '心跳机制：30s心跳，idle 450s / in-tool 1200s判定为stale',
      'list_active_subagents/interrupt_subagent可观察和中断子agent',
      'orchestrator role + max_spawn_depth控制嵌套深度（默认MAX_DEPTH=1扁平）',
      '同步批量和后台异步分别有独立并发上限',
    ],
    codeExamples: [
      {
        title: '子代理委托核心',
        language: 'python',
        code: `DELEGATE_BLOCKED_TOOLS = frozenset([
    "delegate_task", "clarify", "memory",
    "send_message", "execute_code", "cronjob"
])

def delegate_task_handler(args):
    tasks = args.get("tasks", [])
    toolsets = resolve_child_toolsets(args.get("toolsets"))

    with ThreadPoolExecutor(
        max_workers=get_max_concurrent_children(),
        initializer=set_subagent_approval_cb,
        initargs=(auto_deny_callback,)
    ) as pool:
        futures = [
            pool.submit(run_single_child, build_child_agent(
                goal=t["goal"], context=t.get("context"),
                toolsets=toolsets, depth=current_depth + 1
            ))
            for t in tasks
        ]
        results = [f.result() for f in as_completed(futures)]

    return summarize_results(results)  # 只返回摘要

def build_child_system_prompt(goal, ...):
    return (f"You are a focused subagent.\\n"
            f"YOUR TASK:\\n{goal}\\n\\n"
            "Return a concise summary: what you did, outcome, issues.")`,
        explanation: '每个子agent是全新AIAgent（空历史），工具集经过黑名单过滤，审批回调auto-deny（防worker线程死锁）。父agent只拿到摘要不看到中间过程，实现上下文隔离和token控制。'
      }
    ],
    philosophy: [
      '上下文隔离 —— 子agent空历史，不继承父上下文，防token爆炸和思维污染',
      '最小权限工具集 —— 黑名单强制禁止高风险工具',
      '线程安全审批 —— worker线程无stdin，非交互审批回调防死锁',
      '心跳监控代替硬超时 —— 用进度检测卡死，而非简单wall-clock',
    ]
  },
  {
    id: 'gateway',
    title: 'Gateway 多平台网关',
    subtitle: '适配器抽象 + LRU缓存 + 多租户Profile',
    emoji: '🌐',
    color: 'purple',
    fileLocation: 'gateway/run.py',
    designIntent: 'Gateway是常驻守护进程，同时在10+IM平台（Telegram/Discord/Slack/WhatsApp/WeChat/Signal/QQ/Feishu/Teams/Webhook/API Server）监听消息，路由到对应Profile的AIAgent（LRU缓存128个，idle 1h淘汰），再把流式回复分发回平台。解决"一个Agent进程同时服务多平台多用户/群组/线程"，带slash命令、authz授权、会话持久化、扩缩容、媒体缓存。',
    keyFiles: [
      'gateway/run.py — GatewayRunner主入口，LRU缓存，平台启动',
      'gateway/platforms/base.py — BasePlatformAdapter抽象基类',
      'gateway/platform_registry.py — platform_registry单例自注册',
      'gateway/session.py — SessionSource（PII哈希、会话ID）',
      'gateway/slash_commands.py / slash_access.py — /命令与权限',
      'gateway/authz_mixin.py — 用户白名单/管理员授权',
      'gateway/scale_to_zero.py — 空闲缩容',
      'gateway/delivery.py — 多渠道消息投递（text/audio/image/doc）',
    ],
    keyPoints: [
      'BasePlatformAdapter ABC + platform_registry：插件热注册，无if/elif链',
      'SessionSource做PII哈希（_hash_sender_id/_hash_chat_id），session_key不含真实ID',
      '_agent_cache LRU：max 128个，idle 1h TTL回收，防内存爆炸',
      'Profile多租户：不同用户/接入点路由到不同HERMES_HOME（配置/技能/记忆完全隔离）',
      'utf16_len()等平台差异化工具集中在基类',
      'Standalone send：cron跨进程投递无需live adapter',
      'YAML→env桥：每个平台自己翻译配置，核心不硬编码schema',
    ],
    codeExamples: [
      {
        title: 'Gateway核心路由',
        language: 'python',
        code: `class BasePlatformAdapter(ABC):
    @abstractmethod
    async def start(self): ...  # 平台轮询/webhook启动

    def on_event(self, event):
        session = SessionSource(
            platform=self.platform,
            chat_id=hash_chat_id(event.chat_id),
            user_id=hash_sender_id(event.user_id),
            thread_id=event.thread_id,
        )
        asyncio.create_task(
            self.runner.handle_message(session, event.text)
        )

class GatewayRunner:
    async def handle_message(self, source, text):
        agent = self._agent_cache.get(session_key)
        if agent is None:
            agent = await self.create_agent(source)
            self.enforce_agent_cache_cap()  # LRU淘汰
        agent.touch()
        async for delta in agent.run_conversation_stream(text):
            await self.delivery.send_delta(source, delta)

# 插件自注册平台
platform_registry.register(PlatformEntry(
    name="irc", adapter_factory=lambda c: IRCAdapter(c), ...))`,
        explanation: '每个平台继承BasePlatformAdapter，消息到来构造PII哈希后的SessionSource，LRU获取/创建AIAgent，流式响应通过delivery层按平台格式化分发。插件可通过platform_registry热注册新平台。'
      }
    ],
    philosophy: [
      '适配器+注册表 —— 避免长if/elif链，插件可扩展',
      'LRU缓存+TTL回收 —— 长驻进程内存可控',
      'PII哈希 —— session_key不泄露真实用户/群组ID',
      'Profile多租户 —— 配置/凭证/技能/记忆完全隔离',
    ]
  }
];
