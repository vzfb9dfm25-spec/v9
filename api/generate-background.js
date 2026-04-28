import OpenAI from "openai";

export const config = {
  maxDuration: 60,
};

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function buildImagePrompt({ styleSummary, accountName, eventDate, marketingNode, redPacketTime, host1, host2 }) {
  return `
请生成一张适用于电商直播间的竖版背景图，整体构图偏 9:16，适合放入网页预览区后继续叠加文字、Logo 和产品贴片。

基础信息：
- 账号名称：${accountName}
- 活动日期：${eventDate || "待定"}
- 营销节点：${marketingNode || "电商大促"}
- 红包雨时间：${redPacketTime || "待定"}
- 主播：${host1 || "主播1"}、${host2 || "主播2"}

参考模板风格总结：
${styleSummary}

生成要求：
1. 必须生成“全新的”直播间背景图，不要直接复制参考模板中的人物、商品、文案或版式细节。
2. 只参考参考图的配色、氛围、促销感、直播电商视觉语言、装饰风格和空间层次。
3. 画面要干净、精致、有促销感，但不要过度杂乱。
4. 画面中请自然预留这些区域：
   - 顶部：账号或 Logo 区域
   - 上中部：直播主标题区域
   - 中部：主视觉展示区域
   - 侧边：福利信息区或产品权益区
   - 底部：桌面、渐变或留白区域
5. 背景图上不要写死复杂中文文案，最多只允许出现非常少量的通用装饰性文字块。
6. 不要生成明确的人物特写，不要生成具体明星、主播或可识别真人。
7. 输出效果应像专业电商直播间 KV 背景，适合“PLUS会员精选”一类直播间后续二次编辑。
`.trim();
}

async function analyzeTemplateStyle(templates) {
  const response = await client.responses.create({
    model: process.env.OPENAI_TEXT_MODEL || "gpt-4.1-mini",
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: `
请分析这些电商直播模板图的视觉风格，用于后续生成一张“全新的直播间背景图”。
请用简洁中文总结以下内容：
1. 主色调和辅助色
2. 版式结构
3. 装饰元素
4. 整体氛围
5. 可延续到新直播间背景图中的设计建议

注意：
- 只总结风格，不要照搬图中人物、商品、品牌、具体文案。
- 输出要适合直接加入图片生成提示词。
`.trim(),
          },
          ...templates.slice(0, 3).map((imageUrl) => ({
            type: "input_image",
            image_url: imageUrl,
          })),
        ],
      },
    ],
  });

  return response.output_text || "电商直播促销视觉，配色柔和明亮，版式有标题区、主视觉区、福利信息区和底部留白区，适合生成干净精致的直播间背景。";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "仅支持 POST 请求" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "缺少 OPENAI_API_KEY，请先在 Vercel 环境变量中配置" });
  }

  try {
    const body = req.body || {};
    const templates = Array.isArray(body.templates) ? body.templates.filter(Boolean) : [];

    if (!templates.length) {
      return res.status(400).json({ error: "请先上传至少1张模板图" });
    }

    const accountName = safeText(body.accountName, "PLUS会员精选");
    const eventDate = safeText(body.eventDate, "");
    const marketingNode = safeText(body.marketingNode, "");
    const redPacketTime = safeText(body.redPacketTime, "");
    const host1 = safeText(body.host1, "");
    const host2 = safeText(body.host2, "");

    let styleSummary = "电商直播促销视觉，配色柔和明亮，版式有标题区、主视觉区、福利信息区和底部留白区，适合生成干净精致的直播间背景。";

    try {
      styleSummary = await analyzeTemplateStyle(templates);
    } catch (styleError) {
      console.warn("模板风格分析失败，将使用默认风格描述：", styleError);
    }

    const prompt = buildImagePrompt({
      styleSummary,
      accountName,
      eventDate,
      marketingNode,
      redPacketTime,
      host1,
      host2,
    });

    const imageResponse = await client.images.generate({
      model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
      prompt,
      size: "1024x1536",
    });

    const item = imageResponse.data?.[0];
    const imageUrl = item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url;

    if (!imageUrl) {
      return res.status(500).json({ error: "图片生成失败，没有返回图片数据" });
    }

    return res.status(200).json({
      imageUrl,
      styleSummary,
    });
  } catch (error) {
    console.error("generate-background error:", error);
    return res.status(500).json({
      error: error?.message || "服务器异常，请查看 Vercel Functions 日志",
    });
  }
}
