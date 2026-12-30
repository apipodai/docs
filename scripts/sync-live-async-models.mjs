#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = (process.env.APIPOD_API_ORIGIN || "http://localhost:8080").replace(/\/$/, "");
const classifications = ["text_to_image", "image_to_image", "image_to_3d", "text_to_video", "image_to_video", "reference_to_video", "video_to_video"];
const excludedPublicModelIDs = new Set(["sora-2", "sora-2-pro"]);
const schemaLessLegacyModelIDs = new Set(["doubao-seedance-1.0-pro-fast-t2v"]);
const excludedDocumentationModelIDs = new Set([...excludedPublicModelIDs, ...schemaLessLegacyModelIDs]);
const legacyModelIDs = {
  "veo/3-1-fast": "veo3-1-fast",
  "veo/3-1-fast-4k": "veo3-1-fast-4k",
  "veo/3-1-fast-ref": "veo3-1-fast-ref",
  "veo/3-1-quality": "veo3-1-quality",
  "veo/3-1-quality-4k": "veo3-1-quality-4k",
  "grok-imagine-1-5/grok-imagine-1-5-fast": "grok-imagine-1.5-fast",
  "grok-imagine-1-5/grok-imagine-1-5-preview": "grok-imagine-1.5-preview",
  "sora-2/sora-2-vip": "sora-2-vip",
};
// SYNC_ONLY=前缀1,前缀2：只新增 / 刷新模型 ID 以这些前缀开头的页面，其余页面保持原样。
// SYNC_EXACT=id1,id2：只新增 / 刷新精确匹配这些模型 ID 的页面，优先级高于 SYNC_ONLY。
// EXTRA_MODEL_IDS=id1,id2：补充暂未出现在 /public/models（例如待开启的 enabled=false 模型）但已具备 /public/schemas/:id 的模型。
const syncOnlyPrefixes = (process.env.SYNC_ONLY || "").split(",").map((item) => item.trim()).filter(Boolean);
const syncExactIDs = new Set((process.env.SYNC_EXACT || "").split(",").map((item) => item.trim()).filter(Boolean));
const extraModelIDs = (process.env.EXTRA_MODEL_IDS || "").split(",").map((item) => item.trim()).filter(Boolean);
const inSyncScope = (modelID) => {
  const id = String(modelID || "");
  if (syncExactIDs.size > 0) return syncExactIDs.has(id);
  return !syncOnlyPrefixes.length || syncOnlyPrefixes.some((prefix) => id.startsWith(prefix));
};
const manifestPath = path.join(root, "migration-manifest.json");
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));

const excludedPages = manifest.pages.filter((page) => excludedDocumentationModelIDs.has(page.modelId));
manifest.pages = manifest.pages.filter((page) => !excludedDocumentationModelIDs.has(page.modelId));
for (const page of excludedPages) {
  const basename = page.slug.replaceAll("/", "--");
  for (const artifact of [
    `${page.slug}.mdx`,
    `zh-CN/${page.slug}.mdx`,
    `api-reference/specs/${basename}.yaml.txt`,
    `api-reference/openapi/${basename}.yaml`,
    `api-reference/openapi/${basename}.zh.yaml`,
  ]) {
    await fs.rm(path.join(root, artifact), { force: true });
  }
}

async function getJSON(endpoint) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(`${origin}${endpoint}`, { signal: AbortSignal.timeout(60_000) });
      if (response.ok) return response.json();
      const error = new Error(`${endpoint} returned HTTP ${response.status}`);
      if (response.status < 500) throw error;
      lastError = error;
    } catch (error) {
      if (error.message.includes("HTTP 4")) throw error;
      lastError = error;
    }
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 500));
  }
  throw lastError;
}

function modelSlug(modelID) {
  if (modelID === "seedream-5.5") return "seedream/5-5-text-to-image";
  if (modelID === "seedream-5.5-edit") return "seedream/5-5-image-to-image";
  if (modelID === "seedream-5.5-layer") return "seedream/5-5-layer";
  if (modelID === "seedream-5.5-spicy") return "seedream/5-5-spicy-text-to-image";
  if (modelID === "seedream-5.5-spicy-edit") return "seedream/5-5-spicy-image-to-image";
  if (modelID.startsWith("seedream-")) return `seedream/${modelID.replaceAll(".", "-")}`;
  if (modelID.startsWith("nano-banana-")) return `nano-banana/${modelID}`;
  if (modelID === "wan2.7-image-spicy") return "wan/2-7-spicy-text-to-image";
  if (modelID === "wan2.7-image-spicy-edit") return "wan/2-7-spicy-image-to-image";
  if (modelID === "wan2.7-image-pro-spicy") return "wan/2-7-spicy-text-to-image-pro";
  if (modelID === "wan2.7-image-pro-spicy-edit") return "wan/2-7-spicy-image-to-image-pro";
  if (modelID.startsWith("wan2.7-")) return `wan/${modelID.replaceAll(".", "-")}`;
  if (modelID.startsWith("wan3.0-")) return `wan/${modelID.replaceAll(".", "-")}`;
  if (modelID.startsWith("veo3-1-")) return `veo/${modelID.replace("veo3-1", "3-1").replaceAll(".", "-")}`;
  if (modelID === "seedance-2.0-x-i2v") return "seedance/2-0-x-image-to-video";
  if (modelID === "seedance-2.0-upscale-t2v" || modelID === "seedance-2.0-lite-t2v") return "seedance/2-0-upscale-text-to-video";
  if (modelID === "seedance-2.0-upscale-i2v" || modelID === "seedance-2.0-lite-i2v") return "seedance/2-0-upscale-image-to-video";
  if (modelID === "seedance-2.0-upscale-r2v" || modelID === "seedance-2.0-lite-r2v") return "seedance/2-0-upscale-reference-to-video";
  if (modelID === "seedance-2.0-fast-upscale-t2v" || modelID === "seedance-2.0-fast-lite-t2v") return "seedance/2-0-fast-upscale-text-to-video";
  if (modelID === "seedance-2.0-fast-upscale-i2v" || modelID === "seedance-2.0-fast-lite-i2v") return "seedance/2-0-fast-upscale-image-to-video";
  if (modelID === "seedance-2.0-fast-upscale-r2v" || modelID === "seedance-2.0-fast-lite-r2v") return "seedance/2-0-fast-upscale-reference-to-video";
  if (modelID === "seedance-2.0-mini-upscale-t2v" || modelID === "seedance-2.0-mini-lite-t2v") return "seedance/2-0-mini-upscale-text-to-video";
  if (modelID === "seedance-2.0-mini-upscale-i2v" || modelID === "seedance-2.0-mini-lite-i2v") return "seedance/2-0-mini-upscale-image-to-video";
  if (modelID === "seedance-2.0-mini-upscale-r2v" || modelID === "seedance-2.0-mini-lite-r2v") return "seedance/2-0-mini-upscale-reference-to-video";
  if (modelID === "seedance-2.5-x-i2v") return "seedance/2-5-x-image-to-video";
  if (modelID === "seedance-2.5-spicy-draft") return "seedance/2-5-spicy-draft";
  if (modelID === "seedance-2.5-saver-t2v") return "seedance/2-5-saver-text-to-video";
  if (modelID === "seedance-2.5-saver-i2v") return "seedance/2-5-saver-image-to-video";
  if (modelID === "seedance-2.5-saver-r2v") return "seedance/2-5-saver-reference-to-video";
  if (modelID === "seedance-2.5-saver-edit") return "seedance/2-5-saver-video-edit";
  if (modelID === "seedance-2.5-saver-extend") return "seedance/2-5-saver-video-extend";
  if (modelID === "seedance-2.5-upscale-t2v" || modelID === "seedance-2.5-lite-t2v") return "seedance/2-5-upscale-text-to-video";
  if (modelID === "seedance-2.5-upscale-i2v" || modelID === "seedance-2.5-lite-i2v") return "seedance/2-5-upscale-image-to-video";
  if (modelID === "seedance-2.5-upscale-r2v" || modelID === "seedance-2.5-lite-r2v") return "seedance/2-5-upscale-reference-to-video";
  if (modelID === "seedance-2.5-flash-upscale-t2v" || modelID === "seedance-2.5-flash-lite-t2v") return "seedance/2-5-flash-upscale-text-to-video";
  if (modelID === "seedance-2.5-flash-upscale-i2v" || modelID === "seedance-2.5-flash-lite-i2v") return "seedance/2-5-flash-upscale-image-to-video";
  if (modelID === "seedance-2.5-flash-upscale-r2v" || modelID === "seedance-2.5-flash-lite-r2v") return "seedance/2-5-flash-upscale-reference-to-video";
  if (modelID === "seedance-2.5-flash-upscale-edit" || modelID === "seedance-2.5-flash-lite-edit") return "seedance/2-5-flash-upscale-video-edit";
  if (modelID === "seedance-2.5-flash-upscale-extend" || modelID === "seedance-2.5-flash-lite-extend") return "seedance/2-5-flash-upscale-video-extend";
  if (modelID === "seedance-2.6-t2v") return "seedance/2-6-text-to-video";
  if (modelID === "seedance-2.6-i2v") return "seedance/2-6-image-to-video";
  if (modelID === "seedance-2.6-r2v") return "seedance/2-6-reference-to-video";
  if (modelID === "seedance-2.6-edit") return "seedance/2-6-video-edit";
  if (modelID === "seedance-2.6-extend") return "seedance/2-6-video-extend";
  if (modelID === "seedance-2.6-saver-t2v" || modelID === "seedance-2.6-lite-t2v") return "seedance/2-6-saver-text-to-video";
  if (modelID === "seedance-2.6-saver-i2v" || modelID === "seedance-2.6-lite-i2v") return "seedance/2-6-saver-image-to-video";
  if (modelID === "seedance-2.6-saver-r2v" || modelID === "seedance-2.6-lite-r2v") return "seedance/2-6-saver-reference-to-video";
  if (modelID === "seedance-2.6-flash-saver-t2v" || modelID === "seedance-2.6-flash-lite-t2v") return "seedance/2-6-flash-saver-text-to-video";
  if (modelID === "seedance-2.6-flash-saver-i2v" || modelID === "seedance-2.6-flash-lite-i2v") return "seedance/2-6-flash-saver-image-to-video";
  if (modelID === "seedance-2.6-flash-saver-r2v" || modelID === "seedance-2.6-flash-lite-r2v") return "seedance/2-6-flash-saver-reference-to-video";
  if (modelID === "seedance-2.6-spicy-t2v") return "seedance/2-6-spicy-text-to-video";
  if (modelID === "seedance-2.6-spicy-i2v") return "seedance/2-6-spicy-image-to-video";
  if (modelID === "seedance-2.6-spicy-r2v") return "seedance/2-6-spicy-reference-to-video";
  if (modelID === "seedance-2.6-spicy-edit") return "seedance/2-6-spicy-video-edit";
  if (modelID === "seedance-2.6-spicy-extend") return "seedance/2-6-spicy-video-extend";
  if (modelID.startsWith("seedance-") || modelID.startsWith("doubao-seedance-")) return `seedance/${modelID.replaceAll(".", "-")}`;
  if (modelID.startsWith("magi-2.5-")) return `magi-2-5/${modelID.replaceAll(".", "-")}`;
  if (modelID.startsWith("magi-2-lite-")) return `magi-2-lite/${modelID}`;
  if (modelID.startsWith("magi-2-")) return `magi-2/${modelID}`;
  if (modelID.startsWith("muse-video-2-")) return `muse-video-2/${modelID}`;
  if (modelID.startsWith("pixverse-v7-")) return `pixverse-v7/${modelID}`;
  if (modelID.startsWith("video-upscaler-")) return `video-upscaler/${modelID}`;
  if (modelID.startsWith("happywan-prime-lite-")) return `happywan-prime-lite/${modelID}`;
  if (modelID === "happywan-prime-spicy") return "happywan-prime-spicy/happywan-prime-spicy";
  if (modelID === "happywan-prime" || modelID.startsWith("happywan-prime-")) return `happywan-prime/${modelID}`;
  if (modelID.startsWith("happywan-lite-")) return `happywan-lite/${modelID}`;
  if (modelID === "happywan-spicy") return "happywan-spicy/happywan-spicy";
  if (modelID === "happywan" || modelID.startsWith("happywan-")) return `happywan/${modelID}`;
  if (modelID.startsWith("grok-imagine-1.5-")) return `grok-imagine-1-5/${modelID.replace("grok-imagine-1.5-", "grok-imagine-1-5-").replaceAll(".", "-")}`;
  if (modelID.startsWith("sora-2")) return `sora-2/${modelID}`;
  const klingSeries = modelID.match(/^(kling-(?:3\.0|4\.0|4\.5))-.+$/);
  if (klingSeries) return `${klingSeries[1]}/${modelID}`;
  if (modelID.startsWith("kling-")) return `kling/${modelID.replaceAll(".", "-")}`;
  if (modelID.startsWith("z-image-")) return `z-image/${modelID}`;
  if (modelID.startsWith("qwen-image-")) return `qwen-image/${modelID}`;
  if (modelID.startsWith("midjourney-")) return `midjourney/${modelID}`;
  if (modelID === "ai-influencer") return "ai-influencer/ai-influencer";
  if (modelID === "muse-image-2") return "muse-image-2/muse-image-2";
  if (modelID === "motion-control-m1") return "motion-control/motion-control-m1";
  // gemini-omni-flash-1.2-t2v → gemini-omni-flash-1.2/gemini-omni-flash-1.2-t2v（与 1.1 / Lite 目录保持一致）
  const omniFlash = modelID.match(/^(gemini-omni-flash-[\d.]+(?:-lite)?)-[a-z0-9]+$/);
  if (omniFlash) return `${omniFlash[1]}/${modelID}`;
  return `models/${modelID.replaceAll(".", "-")}`;
}

function sourceSnapshotPath(slug) {
  return path.join(root, "api-reference/specs", `${slug.replaceAll("/", "--")}.yaml.txt`);
}

function extractModelID(slug) {
  return `api-reference/openapi/${slug.replaceAll("/", "--")}.yaml`;
}

function operation(spec) {
  for (const item of Object.values(spec.paths || {})) {
    for (const method of ["post", "get"]) if (item?.[method]) return item[method];
  }
  return null;
}

function modelIDFromSpec(spec) {
  return spec.info?.["x-apipod-metadata"]?.modelId ||
    spec.components?.schemas?.Input?.properties?.model?.const ||
    operation(spec)?.requestBody?.content?.["application/json"]?.schema?.properties?.model?.const;
}

async function fetchCatalog(language) {
  const result = new Map();
  for (const classification of classifications) {
    const response = await getJSON(`/public/models?lang=${encodeURIComponent(language)}&classification=${encodeURIComponent(classification)}`);
    for (const model of response.data || []) {
      const current = result.get(model.model_id) || { ...model, classifications: [] };
      current.classifications = [...new Set([...current.classifications, classification])];
      result.set(model.model_id, current);
    }
  }
  return result;
}

const catalog = await fetchCatalog("en");
const catalogZh = await fetchCatalog("zh-CN");
for (const modelID of excludedPublicModelIDs) {
  catalog.delete(modelID);
  catalogZh.delete(modelID);
}

for (const modelID of extraModelIDs) {
  if (catalog.has(modelID) || excludedDocumentationModelIDs.has(modelID)) continue;
  const schema = await getJSON(`/public/schemas/${encodeURIComponent(modelID)}`);
  const info = schema?.data?.info || {};
  const meta = info["x-apipod-metadata"] || {};
  const category = meta.category || (modelID.endsWith("-i2v") ? "image_to_video" : modelID.endsWith("-r2v") ? "reference_to_video" : "text_to_video");
  const inputTypes = category === "text_to_video" ? ["text"] : category === "image_to_video" ? ["text", "image"] : ["text", "image", "video", "audio"];
  const synthetic = {
    model_id: modelID,
    display_name: info.title || modelID,
    description: info.description || "",
    provider_id: meta.provider || "apipod",
    classifications: [category],
    input_types: inputTypes,
    output_types: [meta.modelType || "video"],
    lifecycle: "ga",
  };
  catalog.set(modelID, synthetic);
  catalogZh.set(modelID, synthetic);
}

function cleanDescription(value, language) {
  const normalized = String(value || "").replace(/Gooles's/g, "Google's").replace(/\s+/g, " ").trim();
  if (normalized.length <= 680) return normalized;
  const sentences = normalized.split(language === "zh" ? /(?<=[。！？])/ : /(?<=[.!?])\s+/);
  let result = "";
  for (const sentence of sentences) {
    if (result && result.length + sentence.length > 680) break;
    result += `${result && language !== "zh" ? " " : ""}${sentence}`;
    if (result.length >= 420) break;
  }
  return result || `${normalized.slice(0, 677).trim()}...`;
}

const classificationLabels = {
  en: {
    text_to_image: "text-to-image",
    image_to_image: "image generation and editing",
    text_to_video: "text-to-video",
    image_to_video: "image-to-video",
    reference_to_video: "reference-to-video",
    video_to_video: "video-to-video",
    image_to_3d: "image-to-3D",
  },
  zh: {
    text_to_image: "文生图",
    image_to_image: "图片生成与编辑",
    text_to_video: "文生视频",
    image_to_video: "图生视频",
    reference_to_video: "参考生视频",
    video_to_video: "视频到视频",
    image_to_3d: "图片生成 3D",
  },
};

const inputLabels = {
  en: { text: "text", image: "image", video: "video", audio: "audio", file: "file" },
  zh: { text: "文本", image: "图片", video: "视频", audio: "音频", file: "文件" },
};

const descriptionOverrides = {
  "gpt-image-2": {
    en: "GPT Image 2 is OpenAI's image generation and editing model, exposed through APIPod's primary official-route public ID. It supports prompt-driven generation and reference-image editing in the same asynchronous workflow.",
    zh: "GPT Image 2 是 OpenAI 的图片生成与编辑模型，APIPod 通过主官方路由公开 ID 提供该能力，同一套异步工作流同时支持提示词生图和参考图编辑。",
  },
  "gpt-image-2-fast": {
    en: "GPT Image 2 Fast is APIPod's latency-oriented routing variant for GPT Image 2 rather than a separate OpenAI model. It keeps the shared generation and editing request shape while favoring faster configured channels.",
    zh: "GPT Image 2 Fast 是 APIPod 面向低延迟通道提供的 GPT Image 2 路由版本，并非独立的 OpenAI 模型；它沿用统一的图片生成与编辑请求结构。",
  },
  "gpt-image-2-saver": {
    en: "GPT Image 2 Saver is APIPod's cost-oriented routing variant for GPT Image 2 rather than a separate OpenAI model. It uses the shared generation and editing contract with lower-cost configured channels.",
    zh: "GPT Image 2 Saver 是 APIPod 面向低成本通道提供的 GPT Image 2 路由版本，并非独立的 OpenAI 模型；它沿用统一的图片生成与编辑契约。",
  },
  "gpt-image-2-1k": {
    en: "GPT Image 2 1K is a special-offer, low-price GPT Image 2 model dedicated to 1K resolution. It is ultra-fast and ultra-cheap but slightly less stable, making it ideal for quick previews and testing; it is not recommended for production use.",
    zh: "GPT Image 2 1K 是一个针对 1K 分辨率的特价 gpt-image-2 低价生图模型，超低价格、速度超快，但稳定性稍差，适用于快速预览测试，不建议用于生产环境。",
  },
  "gpt-image-2.5-flare": {
    en: "GPT Image 2.5 Flare is the speed-focused tier of OpenAI's GPT Image 2.5 image generation and editing family, exposed through APIPod's official-route public ID. It sharpens detail, lighting and texture over GPT Image 2 and supports the extra xhigh/max fidelity tiers, making it the default choice for high-volume generation and creator content.",
    zh: "GPT Image 2.5 Flare 是 OpenAI GPT Image 2.5 系列中注重速度的档位，通过 APIPod 官方转发通道提供。相比 2.0 细节更锐利、光影更自然、纹理更丰富，并新增 xhigh / max 保真档，是高并发出图与创作者内容的默认选择。",
  },
  "gpt-image-2.5-flare-saver": {
    en: "GPT Image 2.5 Flare Saver is APIPod's cost-oriented routing variant for GPT Image 2.5 Flare rather than a separate OpenAI model. It uses the shared generation and editing contract with lower-cost configured channels, suited to high-volume batch generation on a budget.",
    zh: "GPT Image 2.5 Flare 折扣版是 APIPod 面向低成本通道提供的 GPT Image 2.5 Flare 路由版本，并非独立的 OpenAI 模型。沿用相同的生成与编辑参数契约，适合对成本敏感的高并发批量出图。",
  },
  "gpt-image-2.5-sunburst": {
    en: "GPT Image 2.5 Sunburst is the precision tier of OpenAI's GPT Image 2.5 image generation and editing family, exposed through APIPod's official-route public ID. It builds on Flare with tighter editing accuracy and multi-round controllability, suited to production-ready campaign key visuals and polished product imagery.",
    zh: "GPT Image 2.5 Sunburst 是 OpenAI GPT Image 2.5 系列中注重精度的档位，通过 APIPod 官方转发通道提供。在 Flare 之上强化编辑精度与多轮可控性——只改指定区域、多轮编辑不走样，适合营销主视觉与精修商品图。",
  },
  "gpt-image-2.5-sunburst-saver": {
    en: "GPT Image 2.5 Sunburst Saver is APIPod's cost-oriented routing variant for GPT Image 2.5 Sunburst rather than a separate OpenAI model. It uses the shared generation and editing contract with lower-cost configured channels, suited to iterative creative work on a budget.",
    zh: "GPT Image 2.5 Sunburst 折扣版是 APIPod 面向低成本通道提供的 GPT Image 2.5 Sunburst 路由版本，并非独立的 OpenAI 模型。沿用相同的生成与编辑参数契约，适合对成本敏感的反复打磨类创作。",
  },
  "gemini-omni-t2v": {
    en: "Gemini Omni T2V is APIPod's text-to-video routing mode for the configured Gemini Omni channel. It uses text instructions to create video without requiring reference media.",
    zh: "Gemini Omni T2V 是 APIPod 为已配置 Gemini Omni 通道提供的文生视频路由模式，仅使用文本指令生成视频，不要求参考素材。",
  },
  "gemini-omni-i2v": {
    en: "Gemini Omni I2V is APIPod's first/last-frame image-to-video routing mode for the configured Gemini Omni channel. It accepts one required first frame and one optional last frame.",
    zh: "Gemini Omni I2V 是 APIPod 为已配置 Gemini Omni 通道提供的首尾帧图生视频路由模式，要求提供首帧，并可选提供尾帧。",
  },
  "gemini-omni-r2v": {
    en: "Gemini Omni R2V is APIPod's reference-to-video routing mode for the configured Gemini Omni channel. It uses one to five reference images to guide subject and visual consistency.",
    zh: "Gemini Omni R2V 是 APIPod 为已配置 Gemini Omni 通道提供的参考生视频路由模式，支持使用 1 至 5 张参考图引导主体和视觉一致性。",
  },
  "gemini-omni-extend": {
    en: "Gemini Omni Extend is APIPod's video extension and editing routing mode for the configured Gemini Omni channel. It requires a source video and can attach up to five reference images.",
    zh: "Gemini Omni Extend 是 APIPod 为已配置 Gemini Omni 通道提供的视频续写与编辑路由模式，要求提供源视频，并可附带最多 5 张参考图。",
  },
  "grok-imagine-1.5-vip": {
    en: "Grok Imagine 1.5 VIP is APIPod's official-channel image-to-video route for Grok Imagine 1.5. It requires a source image and supports 480p or 720p clips up to 15 seconds.",
    zh: "Grok Imagine 1.5 VIP 是 APIPod 为 Grok Imagine 1.5 提供的官方通道路由，仅支持图生视频，要求提供源图片，可生成最长 15 秒的 480p 或 720p 视频。",
  },
  "motion-control-m1": {
    en: "Motion Control M1 transfers the action and timing of a reference video to a subject supplied in a reference image, producing a new asynchronous video result.",
    zh: "Motion Control M1 将参考视频中的动作与节奏迁移到参考图片中的主体，生成新的异步视频结果。",
  },
  "minimax-h3-t2v": {
    en: "MiniMax H3 T2V is the prompt-only text-to-video mode of MiniMax H3. APIPod exposes 768P and native 2K output with 4-to-15-second generation for this public ID.",
    zh: "MiniMax H3 T2V 是 MiniMax H3 的纯文生视频模式；APIPod 为该公开 ID 开放 768P、原生 2K 输出和 4 至 15 秒视频生成。",
  },
  "seedance-2.0-t2v-vip": {
    en: "Seedance 2.0 T2V VIP is APIPod's full-capability text-to-video route for Seedance 2.0, intended for prompt-driven generation with synchronized audio and the configured standard-quality channel.",
    zh: "Seedance 2.0 T2V VIP 是 APIPod 为 Seedance 2.0 提供的完整能力文生视频路由，面向提示词驱动、同步音频和已配置标准质量通道的生成任务。",
  },
  // Seedance X 低价版：familyDescription 的家族推断不覆盖 X 档位（且不识别 2.5 前缀），
  // 这里显式给出与公开契约一致的介绍。
  "seedance-2.0-x-t2v": {
    en: "Seedance 2.0 X Text to Video is APIPod's lowest-cost Seedance 2.0 route, billed at a flat price per request regardless of duration. It turns text prompts into 5-15 second 720p videos in 16:9, 9:16, 4:3, 3:4, 1:1 or 21:9. It is less stable than the official and deal editions, with longer queues and higher failure rates at peak times; seed, generate_audio and watermark are not supported.",
    zh: "Seedance 2.0 X 低价版文生视频是 APIPod 中成本最低的 Seedance 2.0 路由，按次固定计费、与时长无关。根据文本提示词生成 5–15 秒、720P 的视频，画幅支持 16:9、9:16、4:3、3:4、1:1 和 21:9。稳定性低于官方版与特价版，高峰期排队更长、失败率更高；不支持 seed、generate_audio 与 watermark 参数。",
  },
  "seedance-2.0-x-r2v": {
    en: "Seedance 2.0 X Reference to Video is APIPod's lowest-cost Seedance 2.0 multimodal route, billed at a flat price per request regardless of duration or reference length. It combines up to 9 reference images, 3 videos and 3 audios into a 5-15 second 720p video; audio must be paired with at least one image or video. First/last-frame image-to-video is not offered on this tier because the upstream has no dedicated frame fields.",
    zh: "Seedance 2.0 X 低价版参考生视频是 APIPod 中成本最低的 Seedance 2.0 多模态路由，按次固定计费，与时长和参考素材长度无关。最多组合 9 张参考图、3 段视频与 3 段音频，生成 5–15 秒、720P 的视频；音频需搭配至少一张图片或一段视频。由于上游没有独立的首尾帧字段，该档位不提供首尾帧图生视频。",
  },
  "seedance-2.5-x-t2v": {
    en: "Seedance 2.5 X Text to Video is the lowest-cost route in APIPod's Seedance 2.5 family, billed per second. It turns text prompts into 5-30 second 720p videos in 1:1, 2:3, 3:2, 3:4, 4:3, 9:16, 16:9 or 21:9. It is less stable than the discount and special-offer editions, with longer queues and higher failure rates at peak times; seed, generate_audio and watermark are not supported.",
    zh: "Seedance 2.5 X 低价版文生视频是 APIPod Seedance 2.5 系列中成本最低的路由，按秒计费。根据文本提示词生成 5–30 秒、720P 的视频，画幅支持 1:1、2:3、3:2、3:4、4:3、9:16、16:9 和 21:9。稳定性低于折扣版与特价版，高峰期排队更长、失败率更高；不支持 seed、generate_audio 与 watermark 参数。",
  },
  "seedance-2.5-x-r2v": {
    en: "Seedance 2.5 X Reference to Video is the lowest-cost multimodal route in APIPod's Seedance 2.5 family, billed per second. It combines up to 30 reference images, 10 videos and 10 audios into a 5-30 second 720p video in eight aspect ratios; audio must be paired with at least one image or video, and reference video duration is billed together with the output duration. First/last-frame image-to-video is not offered on this tier because the upstream has no dedicated frame fields.",
    zh: "Seedance 2.5 X 低价版参考生视频是 APIPod Seedance 2.5 系列中成本最低的多模态路由，按秒计费。最多组合 30 张参考图、10 段视频与 10 段音频，生成 5–30 秒、720P 的视频，支持 8 种画幅；音频需搭配至少一张图片或一段视频，参考视频时长会与输出时长合并计费。由于上游没有独立的首尾帧字段，该档位不提供首尾帧图生视频。",
  },
  "sora-2-vip": {
    en: "Sora 2 VIP is APIPod's official-provider routing ID for Sora 2. Its public contract supports 4-, 8-, or 12-second clips and an optional first-frame image.",
    zh: "Sora 2 VIP 是 APIPod 为 Sora 2 提供的官方供应商路由 ID，公开契约支持 4、8、12 秒视频以及可选首帧图片。",
  },
  "veo3-1-lite": {
    en: "Veo 3.1 Lite is APIPod's efficiency-oriented routing variant for Google Veo 3.1, not a separate Google model name. It supports text- or image-guided video generation with audio through the shared Veo contract.",
    zh: "Veo 3.1 Lite 是 APIPod 面向效率优化提供的 Google Veo 3.1 路由版本，并非独立的 Google 模型名称；它通过统一 Veo 契约支持文本或图片引导的带音频视频生成。",
  },
  "veo3-1-lite-4k": {
    en: "Veo 3.1 Lite 4K is APIPod's efficiency-oriented Veo 3.1 route with a 4K output target, not a separate Google model name.",
    zh: "Veo 3.1 Lite 4K 是 APIPod 面向效率优化并以 4K 输出为目标的 Veo 3.1 路由版本，并非独立的 Google 模型名称。",
  },
};

function familyDescription(modelID, language) {
  const zh = language === "zh";

  if (modelID === "nano-banana-2") {
    return zh
      ? "Nano Banana 2 是 Google Gemini 图片系列的通用型生成与编辑模型，重点兼顾生成速度、指令理解、文字渲染和多张参考图下的主体一致性。"
      : "Nano Banana 2 is Google's general-purpose Gemini image generation and editing model, balancing fast generation with instruction following, text rendering, and subject consistency across reference images.";
  }
  if (modelID === "nano-banana-pro") {
    return zh
      ? "Nano Banana Pro 是 Google Gemini 图片系列中面向复杂创作的高质量模型，强调多模态推理、现实世界知识、精细文字渲染、多图融合和高分辨率输出。"
      : "Nano Banana Pro is Google's high-quality Gemini image model for complex creative work, with an emphasis on multimodal reasoning, real-world knowledge, precise text rendering, multi-image composition, and high-resolution output.";
  }

  const seedream = {
    "seedream-v4.5": {
      en: "Seedream 4.5 is ByteDance's text-to-image model for prompt-faithful composition, detailed visual styles, and text rendering.",
      zh: "Seedream 4.5 是字节跳动的文生图模型，重点提升提示词遵循、画面构图、视觉风格和文字渲染能力。",
    },
    "seedream-v4.5-edit": {
      en: "Seedream 4.5 Edit is ByteDance's reference-image editing model, designed to preserve subjects and fine details while following transformation instructions across one or more source images.",
      zh: "Seedream 4.5 Edit 是字节跳动的参考图编辑模型，适合在一张或多张源图片之间保持主体和细节，并按提示词完成可控修改。",
    },
    "seedream-5.0-lite": {
      en: "Seedream 5.0 Lite is APIPod's efficiency-oriented text-to-image route in the Seedream 5 family, intended for prompt-driven generation with flexible high-resolution output.",
      zh: "Seedream 5.0 Lite 是 APIPod 在 Seedream 5 系列中开放的效率型文生图路由，面向提示词驱动和灵活的高分辨率图片生成。",
    },
    "seedream-5.0-lite-edit": {
      en: "Seedream 5.0 Lite Edit is APIPod's efficiency-oriented Seedream 5 route for reference-guided image editing and subject-consistent transformations.",
      zh: "Seedream 5.0 Lite Edit 是 APIPod 在 Seedream 5 系列中开放的效率型图片编辑路由，用于参考图引导和保持主体一致性的图像修改。",
    },
    "seedream-5.0-pro": {
      en: "Seedream 5.0 Pro is the flagship tier of ByteDance's Seedream 5 family, focused on prompt fidelity, legible text rendering, and photorealistic detail at 1K/2K resolution.",
      zh: "Seedream 5.0 Pro 是字节跳动 Seedream 5 系列的旗舰档位，重点提升提示词遵循、文字渲染清晰度和写实细节，支持 1K/2K 分辨率。",
    },
    "seedream-5.0-pro-edit": {
      en: "Seedream 5.0 Pro Edit is the reference-guided editing mode of Seedream 5.0 Pro, supporting multi-image composition and interactive edits driven by hand-drawn marks or coordinates in the prompt.",
      zh: "Seedream 5.0 Pro Edit 是 Seedream 5.0 Pro 的参考图编辑模式，支持多图融合，以及基于手绘标记或提示词坐标的交互式编辑。",
    },
    "seedream-5.0-pro-layer": {
      en: "Seedream 5.0 Pro Layer decomposes one design image into a base image and up to 16 transparent PNG layers, returning each layer's z_index, bounding box, name, and description for re-editing posters and covers.",
      zh: "Seedream 5.0 Pro 图层拆分可将 1 张设计图拆成底图和最多 16 个透明 PNG 图层，并返回每个图层的 z_index、位置框、名称和描述，适合海报、封面的二次编辑。",
    },
    "seedream-5.0-flash": {
      en: "Seedream 5.0 Flash is the faster tier of ByteDance's Seedream 5 family, matching Pro's prompt fidelity and text rendering at 1K/1.5K/2K resolution with lower latency.",
      zh: "Seedream 5.0 Flash 是字节跳动 Seedream 5 系列的极速档位，提示词遵循与文字渲染能力与 Pro 一致，支持 1K/1.5K/2K 分辨率且时延更低。",
    },
    "seedream-5.0-flash-edit": {
      en: "Seedream 5.0 Flash Edit is the faster reference-guided editing mode of the Seedream 5 family, supporting multi-image composition, interactive edits, and transparent-background editing.",
      zh: "Seedream 5.0 Flash Edit 是 Seedream 5 系列中更快速的参考图编辑模式，支持多图融合、交互式编辑和透明背景编辑。",
    },
    "seedream-5.0-flash-layer": {
      en: "Seedream 5.0 Flash Layer is the faster layer-decomposition mode: one design image in, a base image plus up to 16 transparent PNG layers out, each with z_index, bounding box, name, and description.",
      zh: "Seedream 5.0 Flash 图层拆分是更快速的图层拆分模式：输入 1 张设计图，输出底图和最多 16 个透明 PNG 图层，每个图层附带 z_index、位置框、名称和描述。",
    },
    "seedream-5.5": {
      en: "Seedream 5.5 is ByteDance's latest image model with native RGBA transparent PNG output, 15 aspect ratios, and 1K/1.5K/2K/3K resolution tiers.",
      zh: "Seedream 5.5 是字节跳动新一代图片生成模型，原生支持 RGBA 透明背景 PNG 输出、15 种画幅比例以及 1K/1.5K/2K/3K 分辨率档位。",
    },
    "seedream-5.5-edit": {
      en: "Seedream 5.5 Edit is the reference-guided editing mode supporting 1–10 reference images, 100-round editing stability, native RGBA PNG, and 1K–3K output.",
      zh: "Seedream 5.5 Edit 是 Seedream 5.5 的参考图编辑模式，支持 1–10 张参考图、百轮像素保真编辑、原生 RGBA 透明通道以及 1K/1.5K/2K/3K 输出。",
    },
    "seedream-5.5-layer": {
      en: "Seedream 5.5 Layer decomposes one image into a base image and up to 100 transparent PNG layers (max_images 2–100) with optional <bbox> targeting.",
      zh: "Seedream 5.5 图层拆分可将 1 张设计图拆成底图和最多 100 个透明 PNG 图层（通过 max_images 指定 2–100，默认 30），支持使用可选 <bbox> 坐标精确定位文字或主体。",
    },
    "seedream-5.5-spicy": {
      en: "Seedream 5.5 Spicy is APIPod's relaxed-moderation text-to-image route (18+, region-restricted) with native RGBA PNG, 15 aspect ratios, and 1K–3K output.",
      zh: "Seedream 5.5 Spicy 是 APIPod 为 Seedream 5.5 提供的放宽审核文生图路由（18+、地区受限），与标准版共享完全一致的公开契约，支持原生 RGBA 透明通道、15 种画幅和 1K/1.5K/2K/3K 输出。",
    },
    "seedream-5.5-spicy-edit": {
      en: "Seedream 5.5 Spicy Edit is APIPod's relaxed-moderation editing route (18+, region-restricted) supporting 1–10 reference images, native RGBA PNG, and 1K–3K output.",
      zh: "Seedream 5.5 Spicy Edit 是 APIPod 为 Seedream 5.5 提供的放宽审核参考图编辑路由（18+、地区受限），支持 1–10 张参考图、原生 RGBA 透明通道和 1K/1.5K/2K/3K 输出。",
    },
  }[modelID];
  if (seedream) return seedream[language];

  const wanImage = {
    "wan2.7-image": {
      en: "Wan 2.7 Image is Alibaba's text-to-image model with an optional reasoning stage for interpreting prompts and planning composition before rendering.",
      zh: "Wan 2.7 Image 是阿里的文生图模型，可通过可选的生成前推理理解提示词并规划构图。",
    },
    "wan2.7-image-edit": {
      en: "Wan 2.7 Image Edit is Alibaba's instruction-based image editing model for controlled changes that preserve the source structure and principal subjects.",
      zh: "Wan 2.7 Image Edit 是阿里的指令式图片编辑模型，用于在保留原图结构和主要主体的同时完成可控修改。",
    },
    "wan2.7-image-pro": {
      en: "Wan 2.7 Image Pro is the high-resolution text-to-image route in APIPod's Wan 2.7 image family, with a 4K output tier for detailed or large-format assets.",
      zh: "Wan 2.7 Image Pro 是 APIPod Wan 2.7 图片系列中的高分辨率文生图路由，提供 4K 输出档位，适合细节丰富或大尺寸素材。",
    },
    "wan2.7-image-pro-edit": {
      en: "Wan 2.7 Image Pro Edit is the quality-oriented editing route in APIPod's Wan 2.7 image family, combining reference images with text instructions for high-fidelity changes.",
      zh: "Wan 2.7 Image Pro Edit 是 APIPod Wan 2.7 图片系列中的质量优先编辑路由，通过参考图片和文本指令完成高保真修改。",
    },
  }[modelID];
  if (wanImage) return wanImage[language];

  if (modelID.startsWith("veo3-1-")) {
    const reference = modelID.endsWith("fast-ref");
    const quality = modelID.includes("quality");
    const lite = modelID.includes("lite");
    const k4 = modelID.endsWith("-4k");
    if (zh) {
      if (reference) return "Veo 3.1 Fast Ref 是 Google Veo 3.1 的多参考图视频路由，可使用最多 3 张主体或风格参考图控制角色、光线和色调的一致性。";
      const tier = quality ? "质量优先" : lite ? "APIPod 效率优先" : "快速生成";
      return `Veo 3.1 ${quality ? "Quality" : lite ? "Lite" : "Fast"}${k4 ? " 4K" : ""} 基于 Google Veo 3.1，属于${tier}路由，支持文本或首尾帧图片引导，并可生成带音频的视频${k4 ? "；该公开 ID 以 4K 输出为目标" : ""}。`;
    }
    if (reference) return "Veo 3.1 Fast Ref is Google Veo 3.1's multi-reference video route, using up to three subject or style images to guide character, lighting, and color consistency.";
    const tier = quality ? "quality-focused" : lite ? "APIPod efficiency-oriented" : "fast-generation";
    return `Veo 3.1 ${quality ? "Quality" : lite ? "Lite" : "Fast"}${k4 ? " 4K" : ""} is a ${tier} route based on Google Veo 3.1. It supports text or first/last-frame image guidance and can generate video with audio${k4 ? ", with this public ID targeting 4K output" : ""}.`;
  }

  if (modelID.startsWith("seedance-") || modelID.startsWith("doubao-seedance-")) {
    const normalized = modelID.replace(/^doubao-/, "");
    // Seedance 2.5、2.6 与 2.0-x 直接使用线上数据库精写的双语描述，避免落入旧 1.0 Lite 兜底文案。
    if (normalized.startsWith("seedance-2.5") || normalized.startsWith("seedance-2.6") || normalized.startsWith("seedance-2.0-x")) {
      return "";
    }
    const mode = normalized.includes("-r2v") ? "r2v" : normalized.includes("-i2v") ? "i2v" : "t2v";
    const family = normalized.startsWith("seedance-2.0-mini")
      ? "Seedance 2.0 Mini"
      : normalized.startsWith("seedance-2.0-fast")
        ? "Seedance 2.0 Fast"
        : normalized.startsWith("seedance-2.0")
          ? "Seedance 2.0"
          : normalized.startsWith("seedance-1.5-pro")
            ? "Seedance 1.5 Pro"
            : normalized.startsWith("seedance-1.0-pro-fast")
              ? "Seedance 1.0 Pro Fast"
              : normalized.startsWith("seedance-1.0-pro")
                ? "Seedance 1.0 Pro"
                : "Seedance 1.0 Lite";
    const route = modelID.startsWith("doubao-")
      ? (zh ? "豆包供应商路由" : "Doubao provider route")
      : modelID.endsWith("-vip")
        ? (zh ? "APIPod 完整能力路由" : "APIPod full-capability route")
        : family.includes("Mini")
          ? (zh ? "面向规模化调用的效率型路由" : "efficiency-oriented route for scaled workloads")
          : family.includes("Fast")
            ? (zh ? "低延迟路由" : "lower-latency route")
            : (zh ? "标准路由" : "standard route");
    const modeText = {
      t2v: {
        en: "turns text instructions into video without requiring source media",
        zh: "根据文本指令生成视频，不要求提供源媒体",
      },
      i2v: {
        en: "animates a required first-frame image and can use an optional last frame where the public schema allows it",
        zh: "以必填首帧图片生成视频，并在公开 schema 允许时使用可选尾帧",
      },
      r2v: {
        en: "uses reference images, video, or audio to guide subjects, motion, visual style, and sound",
        zh: "使用参考图片、视频或音频引导主体、动作、视觉风格和声音",
      },
    }[mode];
    return zh
      ? `${family} ${mode === "t2v" ? "文生视频" : mode === "i2v" ? "图生视频" : "参考生视频"}是${route}，${modeText.zh}。Seedance 系列强调提示词遵循、连贯运动、多镜头叙事和音画同步。`
      : `${family} ${mode === "t2v" ? "Text to Video" : mode === "i2v" ? "Image to Video" : "Reference to Video"} is a ${route} that ${modeText.en}. The Seedance family emphasizes prompt following, coherent motion, multi-shot storytelling, and synchronized audio.`;
  }

  if (modelID.startsWith("grok-imagine")) {
    const mode = modelID.endsWith("-t2v") ? "t2v" : "i2v";
    const variant = modelID.includes("1.5-fast") ? "Grok Imagine 1.5 Fast" : modelID.includes("1.5-preview") ? "Grok Imagine 1.5 Preview" : "Grok Imagine";
    const route = modelID.includes("1.5-fast")
      ? (zh ? "面向较长片段和多参考图的快速路由" : "fast route for longer clips and multiple reference images")
      : modelID.includes("1.5-preview")
        ? (zh ? "要求单张源图片的预览路由" : "preview route that requires one source image")
        : mode === "t2v"
          ? (zh ? "文生视频路由" : "text-to-video route")
          : (zh ? "图生视频路由" : "image-to-video route");
    return zh
      ? `${variant} 是 xAI Grok Imagine 视频系列的${route}，用于生成带连贯运动和同步音频的短视频。`
      : `${variant} is a ${route} in xAI's Grok Imagine video family, intended for short clips with coherent motion and synchronized audio.`;
  }

  if (modelID.startsWith("minimax-h3-")) {
    const mode = modelID.endsWith("-t2v") ? "t2v" : modelID.endsWith("-i2v") ? "i2v" : "r2v";
    const detail = {
      t2v: { en: "uses prompts without reference media", zh: "仅使用提示词，不接受参考素材" },
      i2v: { en: "uses a required first frame and an optional last frame", zh: "使用必填首帧和可选尾帧" },
      r2v: { en: "combines image, video, and audio references", zh: "组合图片、视频和音频参考素材" },
    }[mode];
    return zh
      ? `MiniMax H3 ${mode === "t2v" ? "文生视频" : mode === "i2v" ? "图生视频" : "参考生视频"}是 MiniMax H3 多模态视频系列的独立模式，${detail.zh}；APIPod 当前为该系列提供 768P 或 2K、4 至 15 秒的异步生成契约。`
      : `MiniMax H3 ${mode === "t2v" ? "Text to Video" : mode === "i2v" ? "Image to Video" : "Reference to Video"} is a dedicated mode in MiniMax's multimodal H3 video family that ${detail.en}. APIPod currently exposes a 768P or 2K, 4-to-15-second asynchronous contract for this family.`;
  }

  if (modelID === "kling-2.6-motion-control") {
    return zh
      ? "Kling 2.6 Motion Control 是可灵的动作控制模型，将参考视频中的动作和时序迁移到参考图片中的人物或主体，并可按请求保留参考视频音频。"
      : "Kling 2.6 Motion Control transfers motion and timing from a reference video to a character or subject in a reference image, with optional preservation of the reference video's audio.";
  }

  if (modelID.startsWith("wan2.7-image")) {
    return "";
  }

  if (modelID.startsWith("wan2.7-") || modelID.startsWith("wan3.0-")) {
    const family = modelID.startsWith("wan3.0-") ? "Wan 3.0" : "Wan 2.7";
    const mode = modelID.endsWith("-t2v") ? "t2v" : modelID.endsWith("-i2v") ? "i2v" : modelID.endsWith("-r2v") ? "r2v" : "edit";
    const detail = {
      t2v: { en: "creates video directly from text prompts without source media", zh: "直接根据文本提示词生成视频，不要求源媒体" },
      i2v: { en: "animates a first-frame image and supports last-frame control where exposed", zh: "将首帧图片生成视频，并在公开契约中支持尾帧控制" },
      r2v: { en: "uses image, video, audio, file, or web references to guide generation", zh: "使用图片、视频、音频、文件或网页参考素材引导生成" },
      edit: { en: "edits a source video from text instructions and optional image references", zh: "根据文本指令和可选图片参考编辑源视频" },
    }[mode];
    return zh
      ? `${family} ${mode === "t2v" ? "文生视频" : mode === "i2v" ? "图生视频" : mode === "r2v" ? "参考生视频" : "视频编辑"}是阿里 Wan Video模型的独立任务模式，${detail.zh}。`
      : `${family} ${mode === "t2v" ? "Text to Video" : mode === "i2v" ? "Image to Video" : mode === "r2v" ? "Reference to Video" : "Video Edit"} is a dedicated task mode in Alibaba's Wan video family that ${detail.en}.`;
  }

  return "";
}

function listText(values, language) {
  if (language === "zh") return values.join("、");
  if (values.length < 2) return values[0] || "";
  return `${values.slice(0, -1).join(", ")} and ${values.at(-1)}`;
}

function modelIntroduction(modelID, language) {
  const localizedCatalog = language === "zh" ? catalogZh : catalog;
  const model = localizedCatalog.get(modelID) || catalog.get(modelID);
  const peerID = modelID.startsWith("doubao-") ? modelID.replace(/^doubao-/, "") : "";
  const peer = peerID ? localizedCatalog.get(peerID) || catalog.get(peerID) : null;
  const rawDescription = descriptionOverrides[modelID]?.[language] || familyDescription(modelID, language) || model?.i18n?.description || model?.description || peer?.i18n?.description || peer?.description;
  const provider = model?.provider?.name || model?.provider_id || "APIPod";
  const base = cleanDescription(rawDescription, language) || (language === "zh"
    ? `${model?.i18n?.display_name || model?.display_name || modelID} 是由 ${provider} 提供、并通过 APIPod 开放的异步生成模型。`
    : `${model?.i18n?.display_name || model?.display_name || modelID} is an asynchronous generation model from ${provider}, exposed through APIPod.`);
  const modes = [...new Set((model?.classifications || []).map((item) => classificationLabels[language][item] || item))];
  const derivedInputs = [];
  if ((model?.classifications || []).some((item) => item.startsWith("text_to_"))) derivedInputs.push("text");
  if ((model?.classifications || []).some((item) => item.startsWith("image_to_"))) derivedInputs.push("image");
  if ((model?.classifications || []).some((item) => item.startsWith("video_to_"))) derivedInputs.push("video");
  const inputs = [...new Set([...(model?.input_types || []), ...derivedInputs])].map((item) => inputLabels[language][item] || item);
  const media = (model?.classifications || []).some((item) => item.includes("video")) ? (language === "zh" ? "视频" : "video") : (language === "zh" ? "图片" : "image");
  const contract = language === "zh"
    ? `在 APIPod 中，公开模型 ID 为 ${modelID}，支持${listText(modes, language)}；接受${listText(inputs, language)}输入，并通过异步${media}任务返回结果。`
    : `In APIPod, the public model ID is ${modelID}. It supports ${listText(modes, language)}, accepts ${listText(inputs, language)} inputs, and returns results through asynchronous ${media} tasks.`;
  const lifecycle = model?.lifecycle && model.lifecycle !== "ga"
    ? (language === "zh" ? `当前 APIPod 模型目录将其标记为${model.lifecycle === "offline" ? "离线" : model.lifecycle}。` : `The current APIPod model catalog marks it as ${model.lifecycle}.`)
    : "";
  return [base, contract, lifecycle].filter(Boolean).join(language === "zh" ? "" : " ");
}

const existing = new Set();
for (const page of manifest.pages.filter((item) => item.schema && !item.handwritten && !item.slug.startsWith("query-"))) {
  let modelID = page.modelId;
  try {
    const spec = YAML.parse(await fs.readFile(path.join(root, extractModelID(page.slug)), "utf8"));
    const model = modelIDFromSpec(spec);
    if (model) modelID ||= model;
  } catch {
    // The normal docs validator reports missing or invalid existing snapshots.
  }
  if (modelID) {
    page.modelId = modelID;
    existing.add(modelID);
  }
}

const missing = [...catalog.values()]
  .filter((model) => !excludedDocumentationModelIDs.has(model.model_id))
  .filter((model) => !existing.has(model.model_id))
  .filter((model) => inSyncScope(model.model_id))
  .sort((a, b) => modelSlug(a.model_id).localeCompare(modelSlug(b.model_id)));

await fs.mkdir(path.join(root, "api-reference/specs"), { recursive: true });
for (const model of missing) {
  const slug = modelSlug(model.model_id);
  manifest.pages.push({
    slug,
    title: model.display_name || model.model_id,
    legacy: `/${slug}`,
    schema: true,
    modelId: model.model_id,
    classifications: model.classifications,
    source: "localhost:8080/public/models",
  });
}

for (const page of manifest.pages.filter((item) => item.schema && !item.handwritten && !item.slug.startsWith("query-") && inSyncScope(item.modelId))) {
  const model = catalog.get(page.modelId);
  if (!model) {
    console.warn(`Skipping offline/unlisted model metadata refresh: ${page.modelId || page.slug}`);
    continue;
  }
  const zhModel = catalogZh.get(page.modelId) || model;
  page.classifications = model.classifications;
  page.modelInfo = {
    providerId: model.provider_id,
    inputTypes: model.input_types || [],
    outputTypes: model.output_types || [],
    lifecycle: model.lifecycle,
    displayName: {
      en: model.i18n?.display_name || model.display_name,
      zh: zhModel.i18n?.display_name || zhModel.display_name,
    },
  };
  page.introduction = {
    en: modelIntroduction(page.modelId, "en"),
    zh: modelIntroduction(page.modelId, "zh"),
  };
}

const refreshPages = manifest.pages.filter((page) => page.schema && !page.handwritten && !page.slug.startsWith("query-") && inSyncScope(page.modelId || legacyModelIDs[page.slug]));
let refreshedCount = 0;
for (const page of refreshPages) {
  const modelID = page.modelId || legacyModelIDs[page.slug];
  const model = catalog.get(modelID);
  if (!model) {
    console.warn(`Skipping offline/unlisted model schema refresh: ${modelID}`);
    continue;
  }
  const schema = await getJSON(`/public/schemas/${encodeURIComponent(model.model_id)}`);
  const source = schema.data;
  if (!source?.openapi || !source?.paths) throw new Error(`Schema missing for ${model.model_id}`);
  page.source = `localhost:8080/public/schemas/${model.model_id}`;
  await fs.writeFile(sourceSnapshotPath(page.slug), `${JSON.stringify(source, null, 2)}\n`);
  refreshedCount += 1;
}

manifest.generatedAt = new Date().toISOString();
manifest.publicPageCount = manifest.pages.length;
await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Fetched ${catalog.size} public async models; refreshed ${refreshedCount}/${refreshPages.length} schemas and added ${missing.length} models.`);
