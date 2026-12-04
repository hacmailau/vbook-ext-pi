function execute() {
    return Response.success([
        {
            id: "cbai/deepseek-v4.1-flash",
            name: "DeepSeek V4.1 Flash (CBAI)",
            description: "Mặc định; DeepSeek V4.1 Flash qua CBAI (ctx 1M, out 384K), nhanh và rẻ cho khối lượng dịch lớn",
            isNetworkRequired: true
        },
        {
            id: "cmc/deepseek/deepseek-v4.1-flash-fast",
            name: "DeepSeek V4.1 Flash Fast (CMC)",
            description: "DeepSeek V4.1 Flash Fast qua CMC (ctx 1M, out 384K), tốc độ cao",
            isNetworkRequired: true
        },
        {
            id: "cmc/zai-org/GLM-5.4",
            name: "GLM-5.4 (CMC)",
            description: "GLM-5.4 qua Command Code (ctx 1M, out 384K)",
            isNetworkRequired: true
        },
        {
            id: "cmc/minimax/minimax-m4",
            name: "MiniMax M4 (CMC)",
            description: "MiniMax M4 qua Command Code (ctx 1M, out 384K)",
            isNetworkRequired: true
        },
        {
            id: "cmc/recursive/flint-v1.1:free",
            name: "Flint v1.1 Free (CMC)",
            description: "Flint v1.1 miễn phí qua Command Code (ctx 1M, out 384K)",
            isNetworkRequired: true
        },
        {
            id: "cmc/reflection/beam-contributor:free",
            name: "Beam Contributor Free (CMC)",
            description: "Beam Contributor miễn phí qua Command Code (ctx 1M, out 384K)",
            isNetworkRequired: true
        },
        {
            id: "mistral/deepseek-v4-1-flash-1017",
            name: "DeepSeek V4.1 Flash 1017 (Mistral)",
            description: "DeepSeek V4.1 Flash qua Mistral (ctx 1M, out 384K)",
            isNetworkRequired: true
        },
        {
            id: "mistral/zai-glm-5-3-flash",
            name: "ZAI GLM-5.3 Flash (Mistral)",
            description: "ZAI GLM-5.3 Flash qua Mistral (ctx 200K, out 128K), mạnh tiếng Trung",
            isNetworkRequired: true
        },
        {
            id: "mistral/mistral-large-latest",
            name: "Mistral Large Latest (Mistral)",
            description: "Mistral Large (ctx 1.05M, out 64K), không reasoning, dịch thẳng mạch lạc",
            isNetworkRequired: true
        },
        {
            id: "kr/claude-sonnet-5.5",
            name: "Claude Sonnet 5.5 (Kiro)",
            description: "Claude Sonnet 5.5 qua Kiro (ctx 1M, out 128K), cân bằng chất lượng và tốc độ",
            isNetworkRequired: true
        },
        {
            id: "kr/claude-haiku-5.5",
            name: "Claude Haiku 5.5 (Kiro)",
            description: "Claude Haiku 5.5 qua Kiro (ctx 200K, out 64K), nhanh và rẻ cho khối lượng lớn",
            isNetworkRequired: true
        },
        {
            id: "kr/claude-opus-5.5",
            name: "Claude Opus 5.5 (Kiro)",
            description: "Claude Opus 5.5 qua Kiro (ctx 1M, out 128K), chất lượng cao nhất cho bản dịch khó",
            isNetworkRequired: true
        },
        {
            id: "kr/qwen3-coder-next",
            name: "Qwen3 Coder Next (Kiro)",
            description: "Qwen3 Coder Next qua Kiro (ctx 1M, out 64K)",
            isNetworkRequired: true
        },
        {
            id: "cx/gpt-6.2-sol",
            name: "GPT-6.2 Sol (CX)",
            description: "GPT-6.2 Sol qua CX (ctx 1.05M, out 128K)",
            isNetworkRequired: true
        },
        {
            id: "cx/gpt-6.2-sol[1m]",
            name: "GPT-6.2 Sol [1M] (CX)",
            description: "GPT-6.2 Sol bản 1M qua CX (ctx 1.05M, out 128K)",
            isNetworkRequired: true
        },
        {
            id: "cx/gpt-6.2-astra",
            name: "GPT-6.2 Astra (CX)",
            description: "GPT-6.2 Astra qua CX (ctx 1.05M, out 128K)",
            isNetworkRequired: true
        },
        {
            id: "cx/gpt-6.2-astra[1m]",
            name: "GPT-6.2 Astra [1M] (CX)",
            description: "GPT-6.2 Astra bản 1M qua CX (ctx 1.05M, out 128K)",
            isNetworkRequired: true
        },
        {
            id: "cx/gpt-6-luna[1m]",
            name: "GPT-6 Luna [1M] (CX)",
            description: "GPT-6 Luna qua CX (ctx 872K, out 128K), ổn định ngữ cảnh dài",
            isNetworkRequired: true
        }
    ]);
}
