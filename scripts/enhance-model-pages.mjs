#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(await fs.readFile(path.join(root, "migration-manifest.json"), "utf8"));

function localizedPagePath(language, slug) {
  return language === "en" ? slug : `zh-CN/${slug}`;
}

const sources = {
  gpt: ["OpenAI image generation guide", "https://developers.openai.com/api/docs/guides/image-generation"],
  nano: ["Google Gemini image generation guide", "https://ai.google.dev/gemini-api/docs/image-generation"],
  seedream: ["Volcengine Seedream documentation", "https://www.volcengine.com/docs/82379/1666945"],
  wan: ["Alibaba Cloud Model Studio image generation", "https://help.aliyun.com/zh/model-studio/wan-image-generation-api-reference"],
  veo: ["Google Gemini video generation documentation", "https://ai.google.dev/gemini-api/docs/video"],
  seedance: ["BytePlus Dreamina Seedance 2.0", "https://ai.byteplus.com/en/activity/seedance2-0"],
  grok: ["xAI Imagine video generation documentation", "https://docs.x.ai/developers/model-capabilities/video/generation"],
  sora: ["OpenAI Sora 2 model documentation", "https://developers.openai.com/api/docs/models/sora-2"],
  gemini: ["Google Gemini video generation documentation", "https://ai.google.dev/gemini-api/docs/video"],
  minimax: ["MiniMax H3 video generation documentation", "https://platform.minimax.io/docs/guides/video-generation"],
  kling: ["Kling AI model documentation", "https://app.klingai.com/global/dev/document-api"],
  motionControl: ["APIPod motion control model contract", "https://docs.apipod.ai/models"],
  apipod: ["APIPod Video Upscaler model series", "https://www.apipod.ai/models/video-upscaler"],
  higgsfield: ["Higgsfield AI Influencer model series", "https://www.apipod.ai/models/ai-influencer"],
  meta: ["Meta Muse Image 2 model series", "https://www.apipod.ai/models/muse-image-2"],
  sandAi: ["Sand AI MAGI-2.5 model series", "https://www.apipod.ai/models/magi-2.5"],
};

function profile(page) {
  const slug = page.slug;
  const title = page.title;
  if (page.introduction?.en && page.introduction?.zh) {
    const providerSources = {
      openai: sources.gpt,
      google: slug.startsWith("nano-banana/") ? sources.nano : sources.veo,
      bytedance: slug.startsWith("seedream/") ? sources.seedream : sources.seedance,
      doubao: sources.seedance,
      alibaba: sources.wan,
      xai: sources.grok,
      minimax: sources.minimax,
      kling: sources.kling,
      apipod: sources.apipod,
      higgsfield: sources.higgsfield,
      meta: sources.meta,
      "sand-ai": sources.sandAi,
    };
    return {
      source: providerSources[page.modelInfo?.providerId] || sources.motionControl,
      en: page.introduction.en,
      zh: page.introduction.zh,
    };
  }
  if (slug.startsWith("gpt-image-2/")) {
    const variant = slug.endsWith("-lite") ? "This APIPod public ID is a compatibility alias for a configured lower-cost channel route" : slug.endsWith("-fast") ? "This APIPod public ID is a compatibility alias for a configured latency-oriented channel route" : slug.endsWith("-edit") ? "This legacy public ID remains for existing image-editing integrations and requires reference images" : "This is the primary public ID for the GPT Image 2 route; the same request shape supports generation and editing";
    const variantZh = slug.endsWith("-lite") ? "该 APIPod 公开 ID 是配置的低成本通道路由兼容别名" : slug.endsWith("-fast") ? "该 APIPod 公开 ID 是配置的低延迟导向通道路由兼容别名" : slug.endsWith("-edit") ? "该旧公开 ID 为兼容现有图片编辑接入而保留，并要求提供参考图" : "这是 GPT Image 2 路由的主公开 ID；同一种请求结构同时支持生成和编辑";
    return { source: sources.gpt, en: `${title} brings OpenAI's GPT Image 2 image generation and editing workflow to APIPod's asynchronous image endpoint. ${variant}. APIPod exposes prompts up to 4,000 characters, up to six reference images, 1K/2K/4K resolution tiers, common aspect ratios, and PNG, JPEG, or WebP output; Lite/Fast performance and pricing depend on the configured channel.`, zh: `${title} 通过 APIPod 异步图片接口提供 OpenAI GPT Image 2 的图片生成和编辑工作流。${variantZh}。APIPod 开放最长 4,000 字符提示词、最多 6 张参考图、1K/2K/4K 分辨率、常用宽高比以及 PNG、JPEG、WebP 输出；Lite/Fast 的性能和价格取决于配置的通道。` };
  }
  if (slug.startsWith("nano-banana/")) {
    const is2 = slug.endsWith("nano-banana-2");
    const upstream = is2 ? "Google's Gemini 3.1 Flash Image, the general-purpose Nano Banana 2 workhorse" : "Google's Gemini 3 Pro Image, the premium Nano Banana Pro model for complex visual tasks";
    const upstreamZh = is2 ? "Google Gemini 3.1 Flash Image，面向通用场景的 Nano Banana 2 主力模型" : "Google Gemini 3 Pro Image，面向复杂视觉任务的高端 Nano Banana Pro 模型";
    return { source: sources.nano, en: `${title} maps to ${upstream} in APIPod's Gemini-family image workflow. It supports text-to-image, reference-image editing, text rendering, and subject consistency in one asynchronous endpoint; ${is2 ? "Nano Banana 2 is the versatile generalist" : "Nano Banana Pro is intended for harder prompts, world knowledge, localization, and brand consistency"}. APIPod currently allows ${is2 ? "up to 14 reference images and 512px/1K/2K/4K output" : "up to eight reference images and 1K/2K/4K output"}, with optional Google Search grounding.`, zh: `${title} 在 APIPod Gemini 系列图片工作流中映射到${upstreamZh}。它在同一个异步接口中支持文生图、参考图编辑、文字渲染和主体一致性；${is2 ? "Nano Banana 2 更适合作为通用主力模型" : "Nano Banana Pro 面向更复杂的提示词、世界知识、地域化和品牌一致性任务"}。APIPod 当前支持${is2 ? "最多 14 张参考图及 512px/1K/2K/4K 输出" : "最多 8 张参考图及 1K/2K/4K 输出"}，并提供可选的 Google Search 联网能力。` };
  }
  if (slug.startsWith("seedream/")) {
    const v5 = slug.includes("5-0") || page.modelId?.startsWith("seedream-5");
    const flash = v5 && (slug.includes("5-0-flash") || page.modelId?.startsWith("seedream-5.0-flash"));
    const pro = v5 && (slug.includes("5-0-pro") || page.modelId?.startsWith("seedream-5.0-pro"));
    const layer = slug.endsWith("-layer") || page.modelId?.endsWith("-layer");
    const edit = slug.includes("image-to-image") || slug.endsWith("-edit") || page.modelId?.endsWith("-edit");
    const mode = layer
      ? { en: "layer decomposition: exactly one source image is split into a base image and up to 16 transparent PNG layers, and each result item is an object with the layer's url, z_index, bounding_box, name, and description", zh: "图层拆分模式：恰好 1 张源图片会被拆成一张底图和最多 16 个透明 PNG 图层，result 中每一项都是包含图层 url、z_index、bounding_box、名称和描述的对象" }
      : edit
        ? { en: "reference-guided editing, where at least one source image is required", zh: "参考图驱动的编辑模式，至少需要 1 张源图片" }
        : { en: "text-to-image generation, with optional reference inputs for composition or consistency", zh: "文生图，并可使用参考素材辅助构图或保持一致性" };
    const family = flash ? "Flash" : "Pro";
    const contract = layer
      ? { en: `The APIPod Seedream 5.0 ${family} Layer contract accepts auto/1K/1.5K/2K output tiers and is billed once per request.`, zh: `APIPod 的 Seedream 5.0 ${family} 图层拆分契约支持 auto/1K/1.5K/2K 输出档位，按次计费。` }
      : pro || flash
        ? { en: `The APIPod Seedream 5.0 ${family} contract supports 1K/1.5K/2K output, PNG or JPEG, a single output image per request, up to 10 reference images, and transparent-background editing of a single PNG input.`, zh: `APIPod 的 Seedream 5.0 ${family} 契约支持 1K/1.5K/2K、PNG 或 JPEG 输出，每次请求生成 1 张图片，最多 10 张参考图，并支持对单张透明 PNG 的透明背景编辑。` }
        : v5
          ? { en: "The APIPod Seedream 5.0 Lite contract supports 2K/3K output, PNG or JPEG, and 1-15 images per request.", zh: "APIPod 的 Seedream 5.0 Lite 契约支持 2K/3K、PNG 或 JPEG 输出，每次请求生成 1–15 张图片。" }
          : { en: "The APIPod Seedream V4.5 contract supports 2K/4K output, PNG or JPEG, and a single output image per request.", zh: "APIPod 的 Seedream V4.5 契约支持 2K/4K、PNG 或 JPEG 输出，每次请求生成 1 张图片。" };
    return { source: sources.seedream, en: `${title} uses ByteDance's Seedream image stack through APIPod's asynchronous image API. This page covers ${mode.en}. ${contract.en}`, zh: `${title} 通过 APIPod 异步图片接口接入字节跳动 Seedream 图片能力。本页对应${mode.zh}。${contract.zh}` };
  }
  if (slug.startsWith("wan/")) {
    const video = /(?:t2v|i2v|r2v|videoedit)/.test(page.modelId || slug);
    if (video) {
      const i2v = /(?:i2v|r2v)/.test(page.modelId || slug);
      const r2v = /r2v/.test(page.modelId || slug);
      return { source: sources.wan, en: `${title} exposes Alibaba's Wan video generation workflow through APIPod's asynchronous video API. Alibaba's Wan family covers text-to-video, image-to-video, reference-to-video, and video editing with controllable motion and scene consistency. This public ID selects ${r2v ? "reference-to-video with image, video, audio, or file references" : i2v ? "image-to-video with a required first frame and optional last frame" : "text-to-video without reference media"}; the exact duration, resolution, audio, and reference-file limits follow the configured APIPod model Schema.`, zh: `${title} 通过 APIPod 异步视频接口提供阿里 Wan Video生成工作流。Wan 系列覆盖文生视频、图生视频、参考生视频和视频编辑，并支持可控运动与场景一致性。该公开 ID 对应${r2v ? "支持图片、视频、音频或文件参考素材的参考生视频" : i2v ? "必须提供首帧、可选提供尾帧的图生视频" : "不使用参考素材的文生视频"}；具体时长、分辨率、音频和参考文件限制以配置的 APIPod 模型 Schema 为准。` };
    }
    const edit = slug.includes("image-to-image");
    const pro = slug.endsWith("-pro");
    const pro4k = pro && !edit;
    return { source: sources.wan, en: `${title} exposes Alibaba's Wan 2.7 image model through APIPod. It is designed for ${edit ? "controlled editing while preserving supplied subjects and composition" : "prompt-driven generation with optional reasoning before rendering"}. The current contract supports up to four outputs, color-palette control, and ${edit ? "one to nine source images" : "a deterministic seed"}${pro4k ? "; this Pro text-to-image route also exposes the 4K quality tier" : ""}.`, zh: `${title} 通过 APIPod 接入阿里 Wan 2.7 图片模型，适用于${edit ? "在保持主体和构图的同时进行可控编辑" : "带可选生成前推理的提示词生图"}。当前契约支持一次最多 4 张输出、色板控制，以及${edit ? "1 至 9 张源图片" : "确定性随机种子"}${pro4k ? "；该 Pro 文生图路由还开放 4K 质量档位" : ""}。` };
  }
  if (slug.startsWith("veo/")) {
    const ref = slug.endsWith("fast-ref");
    const quality = slug.includes("quality");
    const k4 = slug.endsWith("4k");
    return { source: sources.veo, en: `${title} provides Google Veo 3.1 through APIPod's async video endpoint. Google's current Gemini documentation describes Veo 3.1 as video generation with native audio, first/last-frame control, image-based direction, and extension. In APIPod, this public ID selects the ${quality ? "quality-focused" : "fast"} route${k4 ? " with a 4K target" : ""}; the configured Schema exposes ${ref ? "up to three subject or style reference images" : "optional first/last-frame images"} at 16:9 or 9:16, while clip duration is fixed at 8 seconds and is not a request field.`, zh: `${title} 通过 APIPod 异步视频接口提供 Google Veo 3.1。Google 当前 Gemini 文档将 Veo 3.1 定位为支持原生音频、首尾帧控制、图片引导和视频续写的视频生成模型。在 APIPod 中，该公开 ID 选择${quality ? "质量优先" : "快速"}路由${k4 ? "并以 4K 为目标" : ""}；配置 Schema ${ref ? "开放最多 3 张主体或风格参考图" : "开放可选首尾帧图片"}以及 16:9、9:16 宽高比，视频时长固定为 8 秒，因此不作为请求字段暴露。` };
  }
  if (slug.startsWith("seedance/")) {
    const modelID = page.modelId || "";
    const fast = modelID.includes("fast") || slug.includes("fast");
    const v1 = modelID.includes("1.0") || modelID.includes("1.5");
    const mini = modelID.includes("2.0-mini");
    const vip = modelID.includes("vip");
    const image = /i2v/.test(modelID) || slug.includes("image-to");
    const ref = /r2v/.test(modelID) || slug.includes("reference-to");
    const mode = ref ? "multi-asset reference-to-video" : image ? "first/last-frame image-to-video" : "text-to-video";
    const modeZh = ref ? "多素材参考生视频" : image ? "首尾帧图生视频" : "文生视频";
    const family = v1 ? "Seedance 1.x" : mini ? "Seedance 2.0 Mini" : "Seedance 2.0";
    return { source: sources.seedance, en: `${title} is the ${mode} entry in APIPod's ${family} family${vip ? " VIP route" : ""}. BytePlus describes Seedance as a multimodal video model family for controllable motion, camera direction, and synchronized audio; the 2.0 generation adds image, video, and audio references and intelligent editing. APIPod exposes ${mode === "text-to-video" ? "prompt-only generation for this ID" : mode === "first/last-frame image-to-video" ? "first-frame and optional last-frame inputs" : "up to nine image, three video, and three audio references"}. ${fast ? "Fast routes are limited to 480p/720p." : "The available resolution follows the selected channel."}`, zh: `${title} 是 APIPod ${family}${vip ? " VIP 路由" : ""}中的${modeZh}入口。BytePlus 将 Seedance 定位为支持可控运动、镜头指令和同步音频的多模态视频模型系列；2.0 系列进一步支持图片、视频和音频参考素材及智能编辑。APIPod 为该 ID 开放${mode === "text-to-video" ? "仅使用提示词的生成" : mode === "first/last-frame image-to-video" ? "首帧和可选尾帧输入" : "最多 9 张图片、3 个视频和 3 个音频参考素材"}。${fast ? "Fast 路由限制为 480p/720p。" : "可用分辨率以所选通道为准。"}` };
  }
  if (slug.startsWith("grok-imagine")) {
    const preview = slug.includes("preview");
    const fast = slug.includes("fast");
    const vip = slug.includes("1-5-vip");
    const i2v = slug.endsWith("i2v") || preview || fast || vip;
    return { source: sources.grok, en: `${title} brings xAI's Grok Imagine video workflow to APIPod. xAI's current video documentation describes asynchronous text-to-video, image-to-video, reference-to-video, editing, and extension workflows; its 1.5 family can use an image as a first frame and animate it with synchronized motion. APIPod currently exposes 480p/720p and the following model-specific limits: ${preview ? "Preview is image-to-video only and requires exactly one image" : vip ? "VIP requires a source image and supports up to 15 seconds" : fast ? "1.5 Fast supports 6-30 seconds and up to seven reference images" : i2v ? "the image-to-video ID accepts either image URLs or a prior APIPod task ID, but not both" : "the text-to-video ID rejects image references"}.`, zh: `${title} 通过 APIPod 提供 xAI Grok Imagine 视频工作流。xAI 当前视频文档覆盖异步文生视频、图生视频、参考生视频、视频编辑和续写；1.5 系列可以使用图片作为首帧并生成连贯运动。APIPod 当前开放 480p/720p，并按模型设置以下限制：${preview ? "Preview 仅支持图生视频，必须且只能提供 1 张图片" : vip ? "VIP 必须提供源图片，支持最长 15 秒" : fast ? "1.5 Fast 支持 6–30 秒和最多 7 张参考图" : i2v ? "图生视频可使用图片 URL 或历史 APIPod 任务 ID，但不能同时使用" : "文生视频 ID 拒绝图片引用"}。` };
  }
  if (slug.startsWith("sora-2/")) return { source: sources.sora, en: `${title} exposes OpenAI's Sora 2 video generation through APIPod's asynchronous video endpoint. OpenAI describes Sora 2 as a model that creates videos with synchronized audio from natural language or an image. APIPod keeps this route explicit: prompts are limited to 4,000 characters, the public model ID is fixed in the request, and duration, aspect ratio, image input, and callback behavior follow the live schema for this route.`, zh: `${title} 通过 APIPod 异步视频接口提供 OpenAI Sora 2 视频生成能力。OpenAI 将 Sora 2 定位为可根据自然语言或图片生成带同步音频的视频模型。APIPod 对该路由保持契约明确：提示词最长 4,000 字符，请求中的公开模型 ID 固定，时长、宽高比、图片输入和回调行为以该路由的实时 schema 为准。` };
  if (slug.startsWith("gemini-omni/")) {
    const mode = slug.endsWith("t2v") ? "text-to-video without image input" : slug.endsWith("i2v") ? "first/last-frame generation with one or two images" : slug.endsWith("r2v") ? "reference-to-video with one to five images" : "video extension, which requires a source video and allows up to five reference images";
    const modeZh = slug.endsWith("t2v") ? "不接受图片输入的文生视频" : slug.endsWith("i2v") ? "使用 1–2 张首尾帧图片的视频生成" : slug.endsWith("r2v") ? "使用 1–5 张图片的参考生视频" : "必须提供源视频、并可附带最多 5 张参考图的视频续写";
    return { source: sources.gemini, en: `${title} is an APIPod public routing ID for the configured Gemini Omni video channel, not a separate Google model name. Google's current Gemini video documentation positions Gemini Omni Flash as a multimodal, coherent video model that can reason over text, images, audio, and video and support conversational editing. This page exposes ${mode}; all four IDs share APIPod's async lifecycle, 4,000-character prompt limit, 1-30 second duration range, and 720p/1080p channel limits.`, zh: `${title} 是 APIPod 为配置的 Gemini Omni 视频通道提供的公开路由 ID，并不是独立的 Google 模型名称。Google 当前 Gemini 视频文档将 Gemini Omni Flash 定位为支持文本、图片、音频和视频多模态推理、连贯生成及对话式编辑的视频模型。本页开放${modeZh}；四个 ID 共享 APIPod 异步任务生命周期、4,000 字符提示词上限、1–30 秒时长范围和通道对应的 720p/1080p 限制。` };
  }
  if (slug.startsWith("minimax-h3/")) {
    const mode = slug.endsWith("t2v") ? "pure text-to-video; reference media is rejected" : slug.endsWith("i2v") ? "first-frame generation with one required image and one optional last frame" : "reference-to-video with up to nine images, three videos, and three audio files";
    const modeZh = slug.endsWith("t2v") ? "纯文生视频，不允许参考素材" : slug.endsWith("i2v") ? "首帧生视频，必须提供首帧并可选提供尾帧" : "参考生视频，最多支持 9 张图片、3 个视频和 3 个音频";
    return { source: sources.minimax, en: `${title} exposes MiniMax H3 through APIPod's asynchronous multimodal video endpoint. MiniMax describes H3 as an open general-purpose model that understands text, image, video, and audio together, supports text-to-video, first/last-frame image-to-video, reference generation, and video editing, with 768P/2K output and 4-15 second clips. APIPod's public contract supports both 768P and 2K, and this ID is for ${mode}.`, zh: `${title} 通过 APIPod 异步多模态视频接口接入 MiniMax H3。MiniMax 将 H3 定位为可统一理解文本、图片、视频和音频的开放通用模型，支持文生视频、首尾帧图生视频、参考生成和视频编辑，官方输出规格为 768P/2K、4–15 秒。APIPod 公开契约同时支持 768P 和 2K，本 ID 对应${modeZh}。` };
  }
  if (slug.startsWith("kling/")) return { source: sources.kling, en: `${title} exposes Kling's motion-control workflow through APIPod's asynchronous video API. The model transfers the motion and timing of a reference video to a character or subject in a reference image while preserving the source audio when requested. APIPod requires one image and one video, accepts character orientation and standard/pro quality controls, and applies the model's media size and duration limits.`, zh: `${title} 通过 APIPod 异步视频接口提供 Kling 动作控制工作流。该模型将参考视频中的动作和节奏迁移到参考图片中的人物或主体，并可按请求保留原始音频。APIPod 要求同时提供 1 张图片和 1 个视频，支持人物朝向、标准/专业质量控制，并遵循模型的素材大小及时长限制。` };
  if (slug.startsWith("motion-control/")) return { source: sources.motionControl, en: `${title} is an APIPod public video-to-video motion-control route. It combines a reference image with a motion video and returns an asynchronous generation task; use the task status endpoint to retrieve the generated artifact. Public fields and limits are defined by the configured APIPod model Schema.`, zh: `${title} 是 APIPod 的公开视频到视频动作控制路由。它结合参考图片和动作视频创建异步生成任务，完成后通过任务状态接口获取结果。公开字段和限制以配置的 APIPod 模型 Schema 为准。` };
  return null;
}

function operation(spec) {
  for (const [route, item] of Object.entries(spec.paths || {})) for (const method of ["post", "get"]) if (item[method]) return { route, method, op: item[method] };
}

function resolve(spec, schema) {
  if (!schema?.$ref) return schema || {};
  return schema.$ref.split("/").slice(1).reduce((value, key) => value?.[key], spec) || {};
}

function normalizeConfiguredValue(value, type) {
  if (type === "integer" || type === "number") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : value;
  }
  if (type === "boolean" && typeof value === "string") {
    if (value === "true") return true;
    if (value === "false") return false;
  }
  return value;
}

function configuredSchema(spec, source, page, { request = false } = {}) {
  const dereference = (schema, seen = new Set()) => {
    if (!schema || typeof schema !== "object") return schema;
    if (schema.$ref) {
      if (seen.has(schema.$ref)) return {};
      return dereference(resolve(spec, schema), new Set([...seen, schema.$ref]));
    }

    const normalized = structuredClone(schema);
    const order = normalized["x-apipod-order-properties"] || Object.keys(normalized.properties || {});
    if (normalized.properties) {
      const names = [...new Set([...order, ...Object.keys(normalized.properties)])].filter((name) => normalized.properties[name]);
      normalized.properties = Object.fromEntries(names.map((name) => [name, dereference(normalized.properties[name], seen)]));
    }
    if (normalized.items) normalized.items = dereference(normalized.items, seen);
    if (normalized.type === "array" && !normalized.items) normalized.items = { type: "string" };
    if (normalized.enum) normalized.enum = normalized.enum.map((value) => normalizeConfiguredValue(value, normalized.type));
    if (normalized.default !== undefined) {
      normalized.default = normalizeConfiguredValue(normalized.default, normalized.type);
      if (normalized.type === "array" && !Array.isArray(normalized.default)) delete normalized.default;
    }
    for (const key of Object.keys(normalized)) if (key.startsWith("x-apipod-")) delete normalized[key];
    return normalized;
  };

  const schema = dereference(source);
  if (request && schema.properties?.model) {
    schema.properties.model.const = page.modelId;
    schema.properties.model.description = "Public APIPod model ID.";
    delete schema.properties.model.default;
  }
  if (request && schema.properties?.prompt) {
    delete schema.properties.prompt.default;
  }
  return schema;
}

const IMAGE_RESULT_DESCRIPTION = "Generated image results returned after completion. Items are URL strings; models that return per-image metadata, such as layer decomposition (seedream-5.0-pro-layer / seedream-5.0-flash-layer / seedream-5.5-layer), return objects with the URL and metadata instead.";
const string = (description, extra = {}) => ({ type: "string", description, ...extra });
const integer = (description, extra = {}) => ({ type: "integer", description, ...extra });
const strings = (description, extra = {}) => ({ type: "array", items: { type: "string" }, description, ...extra });

function objectSchema(properties, required = []) {
  return { type: "object", properties, required };
}

function displayType(schema) {
  if (schema.type === "array") return `${schema.items?.type || "string"}[]`;
  return schema.type || (schema.properties ? "object" : "any");
}

function exampleValue(name, schema, page) {
  const slug = page.slug;
  if (schema.const !== undefined) return schema.const;
  const configuredExample = schema.example ?? schema.examples?.[0] ?? schema.default;
  if (configuredExample !== undefined && configuredExample !== "") {
    return normalizeConfiguredValue(configuredExample, schema.type);
  }
  if (name === "prompt") {
    if (slug.startsWith("ai-influencer/")) return "Editorial studio lighting, minimalist beige tailoring, relaxed natural expression.";
    if (slug.startsWith("muse-image-2/")) return 'A retro travel poster of a harbour town at dusk, with the words "PORT ELLIS" in bold serif type, a white lighthouse on a cliff, flat screen-print colours with paper grain.';
    return slug.includes("image-to") || slug.endsWith("i2v") ? "Animate the subject with a slow camera push-in, natural motion, and soft cinematic lighting." : slug.includes("image") || slug.includes("nano") || slug.includes("seedream") || slug.startsWith("wan/") || slug.startsWith("gpt-") ? "A premium product photograph on a dark studio set, precise typography, soft rim lighting, highly detailed." : "A cinematic tracking shot through a rain-soaked neon street, realistic motion, synchronized ambient sound.";
  }
  if (name === "image_url") return "https://cdn.example.com/reference.jpg";
  if (name === "image_urls") return ["https://cdn.example.com/reference-1.jpg"];
  if (name === "video_url") return "https://cdn.example.com/source.mp4";
  if (name === "video_urls") return ["https://cdn.example.com/reference.mp4"];
  if (name === "audio_urls") return ["https://cdn.example.com/reference.mp3"];
  if (name === "callback_url") return "https://example.com/webhooks/apipod";
  if (name === "duration") return slug.includes("minimax") ? 8 : slug.includes("sora") ? 8 : schema.default > 0 ? schema.default : schema.enum?.find((v) => Number(v) > 0) || 8;
  if (name === "resolution") return slug.includes("minimax") ? "2K" : slug.includes("4k") ? "4k" : schema.default || schema.enum?.find((v) => /720|2K/i.test(String(v))) || schema.enum?.[0] || "720p";
  if (name === "quality") return schema.default || schema.enum?.find((v) => /2K|auto/i.test(String(v))) || schema.enum?.[0];
  if (name === "aspect_ratio") return schema.default === "adaptive" ? "adaptive" : schema.enum?.includes("16:9") ? "16:9" : schema.default || schema.enum?.[0];
  if (name === "fps" && slug.startsWith("video-upscaler/")) return 60;
  if (name === "size") return slug.startsWith("muse-image-2/") ? "1280x720" : schema.default || "2K";
  if (name === "n") return 1;
  if (schema.enum?.length) return schema.enum[0];
  if (schema.type === "boolean") return name === "generate_audio";
  if (schema.type === "integer" || schema.type === "number") return schema.minimum || 1;
  if (schema.type === "array") return [];
  return "value";
}

function requestExample(schema, spec, page) {
  schema = resolve(spec, schema);
  const required = new Set(schema.required || []);
  const slug = page.slug;
  const important = new Set(["model", "prompt", "aspect_ratio", "resolution", "quality", "duration", "generate_audio", "n", "size"]);
  const modelID = page.modelId || "";
  // resolution + aspect_ratio 是推荐路径；同时展示 size 会与其矛盾（size 优先级最高，会把两者变成无效参数）。
  if (schema.properties?.resolution && schema.properties?.aspect_ratio) important.delete("size");
  if (slug.includes("image-to-image") || slug.endsWith("-edit") || slug.endsWith("/grok-imagine-i2v") || slug.includes("preview") || slug.includes("image-to-video") || slug.endsWith("gemini-omni-i2v") || slug.endsWith("gemini-omni-r2v") || slug.endsWith("minimax-h3-i2v") || slug.endsWith("minimax-h3-r2v") || slug.includes("reference-to-video") || slug.endsWith("fast-ref") || /(?:i2v|r2v)/.test(modelID)) important.add("image_urls");
  if (slug.includes("preview") || slug.includes("1-5-vip") || slug.startsWith("sora-2/") || slug.startsWith("kling/") || slug.startsWith("motion-control/")) important.add("image_url");
  if (/(?:t2v|i2v|r2v|videoedit)/.test(modelID) && slug.startsWith("wan/")) {
    important.add("image_urls");
    important.add("video_urls");
    important.add("audio_urls");
    important.add("file_urls");
  }
  if (slug.startsWith("kling/") || slug.startsWith("motion-control/")) important.add("video_url");
  if (slug.startsWith("video-upscaler/")) {
    important.add("video_url");
    important.add("preset");
    important.add("fps");
    important.add("keep_original_sound");
  }
  if (slug.startsWith("ai-influencer/")) {
    important.add("prompt");
    important.add("style");
    important.add("image_urls");
    important.add("seed");
  }
  if (slug.startsWith("muse-image-2/")) {
    important.add("output_format");
  }
  if (slug.startsWith("magi-2-5/")) {
    important.add("prompt_extend");
  }
  if (slug.endsWith("gemini-omni-extend")) important.add("video_url");
  if (slug.endsWith("minimax-h3-r2v") || slug.includes("reference-to-video") || /r2v/.test(modelID)) {
    important.add("video_urls");
    important.add("audio_urls");
  }
  return Object.fromEntries(Object.entries(schema.properties || {}).filter(([name]) => required.has(name) || important.has(name)).map(([name, raw]) => [name, exampleValue(name, resolve(spec, raw), page)]).filter(([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0)));
}

const fieldDescriptions = {
  model: ["Public APIPod model ID.", "APIPod 公开模型 ID。"],
  prompt: ["Generation or editing instructions.", "生成或编辑指令。"],
  image_url: ["Publicly accessible source image URL.", "可公开访问的源图片 URL。"],
  image_urls: ["Publicly accessible source or reference image URLs.", "可公开访问的源图片或参考图 URL。"],
  video_url: ["Publicly accessible source video URL.", "可公开访问的源视频 URL。"],
  video_urls: ["Publicly accessible reference video URLs.", "可公开访问的参考视频 URL。"],
  audio_urls: ["Publicly accessible reference audio URLs.", "可公开访问的参考音频 URL。"],
  file_urls: ["Publicly accessible reference file URLs.", "可公开访问的参考文件 URL。"],
  aspect_ratio: ["Output aspect ratio.", "输出宽高比。"],
  resolution: ["Output resolution tier.", "输出分辨率档位。"],
  quality: ["Output quality or image resolution tier.", "输出质量或图片分辨率档位。"],
  size: ["Output size or resolution shorthand.", "输出尺寸或分辨率简写。"],
  duration: ["Video duration in seconds.", "视频时长，单位为秒。"],
  generate_audio: ["Generate synchronized audio with the video.", "为视频生成同步音频。"],
  audio: ["Generate or preserve audio when supported.", "在模型支持时生成或保留音频。"],
  audio_setting: ["Video audio handling mode.", "视频音频处理方式。"],
  audio_url: ["Publicly accessible source audio URL.", "可公开访问的源音频 URL。"],
  camera_fixed: ["Keep the camera view fixed.", "是否保持镜头视角固定。"],
  file_url: ["Publicly accessible reference file URL.", "可公开访问的参考文件 URL。"],
  link_url: ["Public web page URL used as reference context.", "作为参考上下文的公开网页 URL。"],
  prompt_extend: ["Enable intelligent prompt rewriting.", "是否启用智能提示词改写。"],
  web_search: ["Allow retrieval of current information when supported.", "在通道支持时允许检索实时信息。"],
  google_search: ["Allow Google Search grounding when supported.", "在通道支持时允许使用 Google Search 联网。"],
  callback_url: ["HTTPS endpoint that receives task completion notifications.", "接收任务完成通知的 HTTPS 地址。"],
  watermark: ["Add an upstream watermark.", "添加上游水印。"],
  n: ["Number of images to generate.", "生成图片数量。"],
  seed: ["Deterministic random seed.", "用于复现结果的随机种子。"],
  thinking_mode: ["Allow reasoning before rendering.", "允许模型在渲染前进行推理。"],
  output_format: ["Output image format.", "输出图片格式。"],
  output_compression: ["Output compression percentage.", "输出压缩百分比。"],
  background: ["Background handling mode.", "背景处理模式。"],
  task_id: ["Prior APIPod task ID used as the source.", "作为输入来源的历史 APIPod 任务 ID。"],
  index: ["Result index within the source task.", "源任务结果中的索引。"],
  mode: ["Generation mode.", "生成模式。"],
  character_orientation: ["Character orientation source.", "人物朝向参考来源。"],
  keep_original_sound: ["Keep the original reference-video audio.", "保留源视频的原始音频。"],
  preset: [
    "Enhancement preset tuned for AI-generated clips (aigc), live-action camera footage (general), or 2D animation (anime).",
    "画质增强风格预设：aigc（默认，AI 生成视频）、general（实拍视频）或 anime（2D 动漫）。",
  ],
  fps: [
    "Optional target frame rate via optical-flow interpolation (30 or 60). Omit to preserve original FPS; 60 applies a 1.5x billing multiplier.",
    "可选目标帧率（30 或 60 光流插帧）；省略时保持原帧率，选择 60 时按 1.5 倍费率计费。",
  ],
  color_palette: ["Optional target color palette.", "可选目标色板。"],
  enable_safety_checker: [
    "Enable APIPod content moderation for request inputs (default: false for non-restricted API requests; also accepts alias safety_checker). Set to true to enable input moderation. Restricted regions always enforce moderation and return HTTP 403 if set to false. Upstream provider safety checks are unaffected.",
    "是否启用 APIPod 输入内容安全预检（非受限地区 API 默认 false，仅在显式设为 true 时执行预检；同时兼容 safety_checker 别名）。受限地区始终强制审核，传 false 将返回 403。此参数仅控制 APIPod 预检，不会透传给上游。",
  ],
};

const zhSchemaDescriptions = {
  ...Object.fromEntries(Object.entries(fieldDescriptions).map(([name, descriptions]) => [name, descriptions[1]])),
  code: "HTTP 状态码。",
  message: "响应消息。",
  data: "响应数据。",
  progress: "任务完成进度，范围为 0 到 100。",
  result: "任务完成后返回的生成结果 URL 列表。",
  completed_at: "任务完成时间，Unix 秒级时间戳。",
  status: "任务当前状态。",
  error: "可安全返回给客户端的异步错误信息。",
  error_code: "稳定、可供程序识别的异步错误代码。",
  error_message: "可安全返回给客户端的异步错误信息。",
};

const zhDescriptionTranslations = {
  "Number of images to generate per request. Each returned image is billed separately.": "单次请求生成的图片数量；每张返回的图片分别计费。",
  "Prompt rewriting strategy when prompt_extend is enabled. direct (the default) supports both text-to-image and editing; agent rewrites in more detail and is supported for text-to-image only.": "prompt_extend 开启时的提示词改写方式。direct（默认）文生图与编辑均可用；agent 改写更精细，仅支持文生图。",
  "Enable reasoning before rendering to improve output quality at the cost of latency. Takes effect only when prompt_extend is enabled; the upstream default is on.": "渲染前先推理以提升出图质量，但会增加耗时。仅在 prompt_extend 开启时生效；上游默认开启。",
  "Optional. Omit for text-to-image; pass 1 to 3 images to switch the same model into instruction-based editing. Each input image is billed at $0.003 on top of the per-image output price.": "可选。不传即为文生图；传入 1 到 3 张图片后，同一模型切换为指令式编辑。每张输入图片在出图价格之外另行计费 $0.003。",
  "Optional. Omit for text-to-image; pass 1 to 10 images to switch the same model into instruction-based editing.": "可选。不传即为文生图；传入 1 到 10 张图片后，同一模型切换为指令式编辑。",
  "Output aspect ratio, used together with resolution. Any ratio from 1:8 to 8:1 is accepted.": "输出宽高比，与 resolution 搭配使用；接受 1:8 到 8:1 的任意比例。",
  "Recommended output tier. Combined with aspect_ratio the API derives the exact pixel size.": "推荐的输出档位；与 aspect_ratio 搭配时由 API 换算出精确像素。",
  "Recommended output tier. Combined with aspect_ratio the API derives the exact pixel size. Requests without size are billed at the 2K tier.": "推荐的输出档位；与 aspect_ratio 搭配时由 API 换算出精确像素。未传 size 的请求按 2K 档计费。",
  "What to generate, or how to edit the reference images when image_urls is present. Prompts up to about 4.5k tokens are accepted.": "要生成的内容；传入 image_urls 时则为编辑指令。提示词最长约 4.5k token。",
  "Exact pixel override, WIDTHxHEIGHT. Total pixels must stay between 512*512 and 2048*2048 at 1:8 to 8:1. Takes precedence over resolution and aspect_ratio; omit to let the model choose.": "精确像素覆盖，格式为「宽*高」；总像素须在 512*512 到 2048*2048 之间、比例 1:8 到 8:1。优先级高于 resolution 与 aspect_ratio；不传则由模型自选。",
  "Random seed from 0 to 2147483647. Reuse a seed for more stable results.": "随机种子；复用同一种子可获得更稳定的结果。",
  "Expand short prompts before rendering (adds 3 to 5 seconds). Disable for precise, already-detailed prompts.": "渲染前先扩写简短提示词（增加 3 到 5 秒）；提示词已精确详尽时建议关闭。",
  "Add an AI-generated watermark in the bottom right corner.": "在右下角添加 AI 生成的水印。",
  "Final usage snapshot for this task; present only when status is completed.": "任务终态用量快照，仅在 status 为 completed 时返回。",
  "Prompt token count, present only when the upstream provider reports token usage.": "输入 token 数，仅在上游上报 token 用量时返回。",
  "Completion token count, present only when the upstream provider reports token usage.": "输出 token 数，仅在上游上报 token 用量时返回。",
  "Total token count, present only when the upstream provider reports token usage.": "总 token 数，仅在上游上报 token 用量时返回。",
  "Final amount charged for this task, in USD.": "本任务最终实际扣费金额，单位美元。",
  [IMAGE_RESULT_DESCRIPTION]: "任务完成后返回的图片结果。每一项为 URL 字符串；返回逐图元数据的模型（如图层拆分 seedream-5.0-pro-layer / seedream-5.0-flash-layer）则返回包含 URL 与元数据的对象。",
  "Generated image URL.": "生成的图片 URL。",
  "Image URL with per-image metadata.": "附带逐图元数据的图片。",
  "Image URL.": "图片 URL。",
  "Publicly accessible URL of the image to decompose into a base image and up to 16 transparent PNG layers.": "待拆分图片的公网可访问 URL，将被拆成一张底图和最多 16 个透明 PNG 图层。",
  "Stacking order; 0 is the base image.": "图层叠放顺序，0 为底图。",
  "Layer position on the base image.": "图层在底图上的位置。",
  "Pixel coordinates [x1, y1, x2, y2].": "像素坐标 [x1, y1, x2, y2]。",
  "0-1000 normalized coordinates [x1, y1, x2, y2].": "0-1000 归一化坐标 [x1, y1, x2, y2]。",
  "Layer name generated by the model.": "模型给出的图层名称。",
  "Description of the layer content.": "图层内容描述。",
  "Add an upstream watermark to the result.": "为生成结果添加上游水印。",
  "Add an upstream watermark.": "添加上游水印。",
  "Alias for the output resolution tier.": "输出分辨率档位的兼容别名。",
  "Allow reasoning before rendering in text-to-image mode.": "在文生图模式下允许模型先推理再渲染。",
  "Allow the model to retrieve current information when needed.": "允许模型在需要时检索实时信息。",
  "Allow the model to use Google Search grounding when the selected channel supports it.": "所选通道支持时，允许模型使用 Google Search 联网增强。",
  "Background handling.": "背景处理方式。",
  "Client-safe asynchronous error message.": "可安全返回给客户端的异步错误信息。",
  "Enable to keep the camera view static and stable. Disable for dynamic camera movement.": "启用后保持镜头视角静止稳定；关闭后允许动态镜头运动。",
  "Clip duration in seconds.": "视频片段时长，单位为秒。",
  "Clip duration in seconds. Veo output is fixed at 8 seconds.": "视频片段时长固定为 8 秒。",
  "Clip duration in seconds. Use -1 only for automatic duration on supported routes.": "视频片段时长，单位为秒；仅在支持自动时长的路由中可使用 -1。",
  "Completion progress when available.": "任务完成进度（提供商返回时可用）。",
  "Compression percentage for formats that support it.": "支持压缩的输出格式所使用的压缩百分比。",
  "Describe the content, motion, camera, and audio.": "描述视频内容、运动、镜头和音频。",
  "Describe the content you do not wish to see in the video frame, which can be used to restrict the video frame.": "描述不希望出现在视频画面中的内容，用于限制生成画面。",
  "Describe the desired scene, motion, or extension.": "描述目标场景、运动效果或视频续写要求。",
  "Describe the image or requested edit.": "描述要生成的图片或编辑要求。",
  "Describe the image to create or the edit to apply.": "描述要创建的图片或要执行的编辑。",
  "Describe the image to generate or the edit to apply.": "描述要生成的图片或要执行的编辑。",
  "Describe the image to generate or the edit to perform.": "描述要生成的图片或要执行的编辑。",
  "Describe the motion, scene, and camera behavior.": "描述运动、场景和镜头行为。",
  "Describe the scene, action, camera, and audio.": "描述场景、动作、镜头和音频。",
  "Describe the scene, action, camera, and sound.": "描述场景、动作、镜头和声音。",
  "Describe the scene, motion, camera, dialogue, and sound.": "描述场景、运动、镜头、对白和声音。",
  "First frame and optional last frame.": "首帧图片，以及可选的尾帧图片。",
  "Generate synchronized audio.": "生成与视频同步的音频。",
  "Generated artifact URLs returned after completion.": "任务完成后返回的生成结果 URL 列表。",
  "Reference File, maximum one, cannot be input together with link url. support format：docx、doc、xlsx、xls、pptx、ppt、pdf、txt、key、pages、numbers、md。": "参考文件最多一个，不能与 link_url 同时提供；支持 docx、doc、xlsx、xls、pptx、ppt、pdf、txt、key、pages、numbers 和 md 格式。",
  "Generation mode for the base Grok Imagine models.": "基础 Grok Imagine 模型使用的生成模式。",
  "HTTP status code.": "HTTP 状态码。",
  "HTTPS endpoint that receives task completion notifications.": "接收任务完成通知的 HTTPS 地址。",
  "Include the generated last frame as the first result item.": "将生成视频的尾帧作为结果列表的第一项返回。",
  "MiniMax H3 currently requires native 2K output.": "MiniMax H3 当前要求使用原生 2K 输出。",
  "Video resolution. Available values: 768P and 2K.": "视频分辨率，可选 768P 或 2K。",
  "Number of images to generate.": "要生成的图片数量。",
  "Number of images to generate. Seedream 5.0 Lite supports up to 15.": "要生成的图片数量；Seedream 5.0 Lite 最多支持 15 张。",
  "One required first frame and one optional last frame.": "必须提供一张首帧图片，可选提供一张尾帧图片。",
  "Optional deterministic random seed.": "可选的确定性随机种子，用于复现结果。",
  "Optional explicit output size accepted by the selected channel.": "所选通道接受的可选明确输出尺寸。",
  "Optional first and last frame images.": "可选的首帧和尾帧图片。",
  "Optional palette of 3-10 colors with hexadecimal values and target ratios.": "可选色板，包含 3 到 10 个十六进制颜色值及其目标占比。",
  "Optional reference image.": "可选的参考图片。",
  "Output aspect ratio, or adaptive selection.": "输出宽高比，也可由模型自适应选择。",
  "Output aspect ratio.": "输出宽高比。",
  "Output format.": "输出格式。",
  "Output image format.": "输出图片格式。",
  "Output quality tier.": "输出质量档位。",
  "Output resolution supported by the selected channel.": "所选通道支持的输出分辨率。",
  "Output resolution tier.": "输出分辨率档位。",
  "Output resolution.": "输出分辨率。",
  "Output size or resolution shorthand.": "输出尺寸或分辨率简写。",
  "Prior APIPod task ID to reuse as the source instead of image URLs.": "要复用为输入素材的历史 APIPod 任务 ID；提供后无需再传图片 URL。",
  "Public APIPod model ID.": "APIPod 公开模型 ID。",
  "Public APIPod task ID used for status queries.": "用于查询任务状态的 APIPod 任务 ID。",
  "Public APIPod task ID.": "APIPod 任务 ID。",
  "Public task status.": "任务当前状态。",
  "Publicly accessible reference images. The main model supports both generation and editing.": "可公开访问的参考图片；主模型同时支持图片生成和编辑。",
  "Reference audio files.": "参考音频文件。",
  "Reference images for editing, composition, or subject consistency.": "用于编辑、构图或保持主体一致性的参考图片。",
  "Reference images.": "参考图片。",
  "Reference videos.": "参考视频。",
  "Rendering fidelity. Legacy 1K/2K/4K values remain accepted on gpt-image-2 when resolution is omitted.": "渲染质量；gpt-image-2 未提供 resolution 时仍兼容旧版 1K、2K、4K 值。",
  "Required first frame and optional last frame.": "必须提供首帧图片，可选提供尾帧图片。",
  "Required output ratio for text and reference modes.": "文生视频和参考生成模式必填的输出宽高比。",
  "Response message.": "响应消息。",
  "Result index from task_id, from 0 through 5.": "task_id 对应结果中的索引，范围为 0 到 5。",
  "Single source image.": "单张源图片。",
  "Source images for editing.": "用于编辑的源图片。",
  "Source or reference images.": "源图片或参考图片。",
  "Source video URL required for extension.": "视频续写必填的源视频 URL。",
  "The URL address of the public web page. Only public web pages that do not require login are supported for parsing. Cannot be input together with file.": "公开网页 URL，仅支持无需登录即可访问的页面，不能与 file_url 同时提供。",
  "The model will generate a video using this audio. If the audio length exceeds the duration value (e.g., 5 seconds), the first 5 seconds will be automatically captured and the rest discarded. If the audio length is shorter than the video duration, the part beyond the audio length will be silent video. For example, if the audio is 3 seconds long and the video duration is 5 seconds, the output video will have sound in the first 3 seconds and be silent in the remaining 2 seconds.": "模型使用该音频生成视频。音频长于视频时长时会截取前段，音频短于视频时长时，超出音频长度的部分将保持静音。",
  "Video audio settings. auto (default): The model makes an intelligent judgment based on the prompt content. If the prompt involves audio descriptions, it may regenerate the audio; otherwise, it may retain the original audio of the input material. origin: Forcefully retain the original audio of the input video without regeneration.": "视频音频设置。auto（默认）会根据提示词判断是重新生成音频还是保留输入素材的原音；origin 强制保留输入视频的原音，不重新生成。",
  "Whether to enable intelligent prompt rewriting. After enabling, a large model will be used to intelligently rewrite the input prompt. The generation effect is significantly improved for short prompts, but it will increase time consumption.": "是否启用智能提示词改写。启用后会使用大模型改写输入提示词，可改善短提示词的生成效果，但会增加处理时间。",
  "Stable machine-readable asynchronous error code.": "稳定、可供程序识别的异步错误代码。",
  "Unix completion timestamp in seconds.": "任务完成时间，Unix 秒级时间戳。",
  "Up to three subject or style reference images.": "最多三张主体或风格参考图片。",
  "Video aspect ratio.": "视频宽高比。",
  "Output aspect ratio, one of 15 supported values.": "输出宽高比，支持 15 种画幅比例。",
  "Optional output aspect ratio; omit to keep the first reference image ratio. One of 15 supported values.": "可选输出宽高比；省略时沿用首张参考图比例。支持 15 种画幅比例。",
  "auto (default), transparent, or opaque. transparent returns an image with an alpha channel and needs png.": "背景模式：auto（默认）、transparent（透明背景）或 opaque（不透明）。选择 transparent 会返回带透明通道的 RGBA 图片，需搭配 png 输出格式。",
  "Output resolution tier.": "输出分辨率档位（1K / 1.5K / 2K）。",
  "Output resolution tier, layers are always transparent PNG.": "底图输出分辨率档位（1K / 1.5K / 2K）；拆出的图层固定为透明 PNG。",
  "1-10 reference images (public URL).": "1 至 10 张参考图片（可公开访问的 URL）。",
  "Describe the content of the image to be edit.": "描述需要编辑的图片内容与修改指令。",
  "Publicly accessible URL of the image to decompose into a base image and up to max_images transparent PNG layers.": "待拆分为底图和最多 max_images 个透明 PNG 图层的图片 URL（需可公开访问）。",
  "Upper bound of decomposed layers (2-100, default 30). Billing counts max_images regardless of the actual layer count.": "拆分图层的数量上限（2–100，默认 30）。计费按 max_images 计算，与实际拆出的图层数无关。",
  "Describe the layers to extract; use <bbox>x1 y1 x2 y2</bbox> (0-1000 normalized) to target text or subjects.": "可选。描述要拆出的主体或文字；可使用 <bbox>x1 y1 x2 y2</bbox>（0–1000 归一化坐标）精确定位目标元素。",
  "Independent of image quality, defaults to high, with no additional fees and no increase in image token consumption. It mainly controls the complexity of generated images.": "独立于图片质量，默认值为 high，不产生额外费用，也不增加图片 token 消耗，主要用于控制生成画面的复杂程度。",
  "Optional context enhancement switch; inherits default behavior when omitted.": "可选的上下文增强开关；省略时沿用默认行为。",
  "Platform task ID of a completed draft created within the last 7 days by the same user. When set, creates the 1080p final video and reuses the draft prompt, media, duration, aspect ratio, seed, and audio setting; those fields cannot be set again.": "同一用户在最近 7 天内完成的样片任务 ID。设置后将生成 1080p 成片并复用样片的提示词、素材、时长、画幅、seed 和音频设置，这些字段不可再次传入。",
  "Platform task ID of a completed seedance-2.5-spicy-draft preview created within the last 7 days by the same user. When set, creates the 1080p or 4k final video and reuses the draft prompt, media, duration, aspect ratio, seed, and audio setting; those fields cannot be set again.": "同一用户在最近 7 天内完成的 seedance-2.5-spicy-draft 样片任务 ID。设置后将生成 1080p 或 4k 成片并复用样片的提示词、素材、时长、画幅、seed 和音频设置，这些字段不可再次传入。",
  "when enabled, the model will enhance reasoning capabilities to improve image generation quality, but it will increase generation time.": "开启后模型会增强推理能力以提升出图质量，但会增加生成耗时。",
  "Transcribe audio to guide lip sync. Disable for singing, music, laughter, or non-speech audio.": "转录音频以引导口型同步；如果是唱歌、音乐、笑声或非语音音频，建议关闭。",
  "Explicit first frame image (mutually exclusive with reference media).": "显式指定的首帧图片（与参考素材互斥）。",
  "Explicit first frame image URL or base64 data URI.": "显式指定的首帧图片 URL 或 base64 Data URI。",
  "Explicit first frame image URL.": "显式指定的首帧图片 URL。",
  "Optional explicit first frame image URL.": "可选的显式首帧图片 URL。",
  "Enable Google Image Search grounding for real-world visual references.": "开启 Google 图片搜索联网增强，以获取真实世界的视觉参考。",
  "Middle-frame image URLs, in chronological order. Up to 8 images, also limited by duration. Mention them in the prompt as @keyframe_1, @keyframe_2, ….": "按时间顺序排列的中间关键帧图片 URL，最多 8 张（同时受时长限制）；可在提示词中通过 @keyframe_1、@keyframe_2 等引用。",
  "Referenced elements. Detailed information about elements referenced in the prompt. A single task can reference a maximum of three elements.": "提示词中引用的主体元素详情，单次任务最多引用 3 个元素。",
  "Subjects used only for this task. Up to 7 items, of which at most 3 can be video subjects. Mention them in the prompt as @name. image_urls, video_urls, elements, and voices together cannot exceed 15 items.": "仅用于本次任务的主体列表，最多 7 项（其中视频主体不超过 3 项），在提示词中用 @name 引用。image_urls、video_urls、elements 与 voices 总数不能超过 15 项。",
  "Explicit last frame image (can be used alone for last-frame-only I2V).": "显式指定的尾帧图片（可单独传入实现仅尾帧图生视频）。",
  "Explicit last frame image URL or base64 data URI. Can be passed alone for last-frame-only generation.": "显式指定的尾帧图片 URL 或 base64 Data URI，可单独传入用于仅尾帧生成。",
  "Explicit last frame image URL. Can be passed alone for last-frame-only generation.": "显式指定的尾帧图片 URL，可单独传入用于仅尾帧生成。",
  "Optional explicit last frame image URL (paired with first_frame_image).": "可选的显式尾帧图片 URL（需与 first_frame_image 搭配使用）。",
  "Optional explicit last frame image URL (requires first_frame_image).": "可选的显式尾帧图片 URL（须同时提供 first_frame_image）。",
  "Optional explicit last frame public image URL. Must be paired with first_frame_image and cannot be combined with image_urls.": "可选的显式尾帧公网图片 URL，须与 first_frame_image 搭配使用，不能与 image_urls 同时传入。",
  "Optional binary black/white PNG mask (same size as image_urls[0]). White pixels are edited; black pixels stay strictly locked. Cannot be combined with task=upscale or task=svg_layering.": "可选的黑白二值 PNG 蒙版（尺寸须与 image_urls[0] 一致）。白色区域会被编辑，黑色区域严格锁定。不能与 task=upscale 或 task=svg_layering 同时使用。",
  "Amount of motion. Use less for smaller gestures and calmer expressions; prompt takes precedence where they overlap.": "动作幅度控制。选择较小幅度可获得更克制的手势和平稳表情；与提示词冲突时以提示词为准。",
  "Shot prompts. Takes effect when multi_shots is true. Used to describe the text and duration of each shot. Supports up to 5 shots. Each shot duration is 1-12 seconds. If you need to use elements, add them after the prompt.": "分镜提示词，在 multi_shots 为 true 时生效，用于描述各镜头的文本与时长（最多 5 个分镜，每镜 1–12 秒）。如需引用元素，请附在提示词之后。",
  "Enable multi-shot generation (alias `multi_shots`). Without `multi_prompt`, the model splits the prompt into shots automatically.": "启用多镜头生成（兼容别名 multi_shots）。未传 multi_prompt 时，模型会自动将提示词拆分为多个镜头。",
  "Whether to use multi-shot mode. true enables multi-shot mode, false enables single-shot mode.": "是否启用多镜头模式：true 为多镜头模式，false 为单镜头模式。",
  "disabled skips prompt expansion; balanced rewrites in ~1s; quality spends up to ~30s on a richer prompt.": "提示词扩写模式：disabled 跳过扩写；balanced 约 1 秒完成改写；quality 耗时最长约 30 秒生成更丰富的提示词。",
  "Prompt rewriting modes when prompt_extend is enabled. direct (default) is available for both text-to-image and image editing; agent provides more refined rewriting and only supports text-to-image.": "prompt_extend 开启时的提示词改写模式：direct（默认）同时支持文生图与图片编辑；agent 改写更精细，仅支持文生图。",
  "Whether the reference materials contain real people (human faces). Defaults to true: materials are submitted to the asset review service and replaced with assetId:// references before task creation. Set to false only when the materials are confirmed face-free to skip review and pass material URLs through as-is.": "参考素材是否包含真人（人脸）。默认为 true，会在创建任务前送审并替换为 assetId:// 引用；仅在确认素材不含人脸时设为 false，以跳过审核并直接透传素材 URL。",
  "Task mode: auto (T2V/I2V or auto-detect), reference (R2V), edit (video editing; requires video + adaptive ratio + duration -1), extend (video extension; requires video + adaptive ratio).": "任务模式：auto（文生/图生视频或自动识别）、reference（参考生视频）、edit（视频编辑，须提供视频、adaptive 画幅且 duration 为 -1）、extend（视频延长，须提供视频和 adaptive 画幅）。",
  "Return the last frame image (JPEG, no watermark) alongside the video.": "在返回视频的同时返回尾帧图片（JPEG 格式，无水印）。",
  "Whether to return the last frame image of the generated video. Using this parameter enables the generation of multiple consecutive videos: taking the last frame of the previous generated video as the first frame of the next video task to quickly generate multiple consecutive videos, and the first item in the returned result is this image.": "是否返回生成视频的尾帧图片。开启后可将上一段视频的尾帧作为下一段任务的首帧以连续生成视频，返回结果的第一项即为该尾帧图片。",
  "Explicit interpretation of image_urls. reference_images: all images are treated as reference images regardless of count. first_last_frame: images are treated as the first frame plus an optional last frame (max 2; cannot be combined with reference videos or audios). When omitted, the scenario is inferred from the materials.": "显式指定 image_urls 的解析方式：reference_images 表示所有图片均按参考图处理；first_last_frame 表示按首帧加可选尾帧处理（最多 2 张，不能与参考视频或音频混用）。省略时由系统根据素材自动推断。",
  "1-2 public JPG/PNG image URLs (first frame required, optional second image as last frame). Short side >=300 px, long side <=6000 px, aspect ratio 0.4-2.5.": "1 至 2 张可公开访问的 JPG/PNG 图片 URL（首帧必填，第二张为可选尾帧）。短边 >=300 px，长边 <=6000 px，宽高比 0.4–2.5。",
  "Provide a first frame, an end-only last frame (via last_frame_image), or both. Output aspect ratio follows the input frame.": "可提供首帧、仅尾帧（通过 last_frame_image）或同时提供首尾帧；输出画幅跟随输入帧。",
  "Optional audio clip (>=2s, max 15 MB) pinned as output soundtrack. Cannot be combined with reference audio_urls.": "可选音频片段（>=2 秒，最大 15 MB），作为输出视频的固定配乐，不能与参考音频 audio_urls 同时使用。",
  "Optional audio clip (>=2s, max 15 MB) pinned as the output soundtrack. Requires duration >= 2s.": "可选音频片段（>=2 秒，最大 15 MB），作为输出视频的固定配乐，要求 duration >= 2 秒。",
  "Configurable visual reasoning depth before rendering.": "可配置的渲染前视觉推理深度。",
  "Public HTTP/HTTPS MP4 or MOV video URL to upscale (1-60 seconds, <=200MB).": "待超分的公网 HTTP/HTTPS MP4 或 MOV 视频 URL（时长 1–60 秒，大小 <=200MB）。",
  "Target short-edge output resolution (preserves source aspect ratio without cropping).": "目标输出短边分辨率档位（自动锁定源视频长宽比，不裁切不变形）。",
  "Super-resolution model preset tuned for AI-generated clips (aigc), real camera footage (general), or 2D animation (anime).": "超分模型风格预设：面向 AI 生成短片（aigc，默认）、真实摄影机实拍（general）或二维动漫（anime）专项调校。",
  "Optional target frame rate via RIFE v4.25 optical-flow interpolation. Omit to preserve original FPS; 60fps applies a 1.5x billing multiplier.": "基于 RIFE v4.25 光流插帧的可选目标帧率。不传默认保持源帧率；设为 60fps 时按当前分辨率单价的 1.5 倍计费。",
  "Preserve and remux the source audio track when present (default true).": "当源视频包含音轨时是否无损保留并回混原声（默认 true）。",
  "Fast GPU video super-resolution up to 2K (720p $0.004/s, 1080p $0.006/s, 2K $0.010/s) with AIGC, live-action, and anime presets plus optional RIFE 60fps optical-flow interpolation.": "高速 GPU 视频超分辨率增强，最高输出 2K（720p $0.004/秒、1080p $0.006/秒、2K $0.010/秒），提供 AIGC、实拍与动漫三大预设，可选 RIFE 60fps 光流插帧（1.5x 倍率）。",
  "One-step diffusion temporal video super-resolution powered by FlashVSR+ and 6-block Anime RRDB up to 2K (720p $0.018/s, 1080p $0.030/s, 2K $0.050/s) with optional RIFE 60fps optical-flow interpolation (1.5x).": "基于 FlashVSR+ 一步时序扩散与 6-block 动漫 RRDB 的高精视频超分辨率增强，最高输出 2K（720p $0.018/秒、1080p $0.030/秒、2K $0.050/秒），可选 RIFE 60fps 光流插帧（1.5x 倍率）。",
  "Standard response for task submission": "异步任务提交标准响应。",
  "Data content for task submission": "任务提交响应数据。",
  "generation task id": "用于查询任务状态的 APIPod 任务 ID。",
  "Standalone voice references used only for this task. Up to 3 items. Mention them in the prompt as @name. Audio bound on a subject via voice_url is separate and does not count toward this quota.": "仅用于本次任务的独立音色参考，最多 3 项，在提示词中用 @name 引用。通过 voice_url 绑定在主体上的音频独立计算，不占用此配额。",
  "Generate a 2K 16:9 studio character reference sheet (close-up portrait + full-body view) across 9 human and animal styles ($0.05 flat per sheet).": "单次请求生成一张 2K 16:9 棚拍角色设定表（近景人像特写 + 全身视图），支持 9 种人类与动物风格，统一 $0.05 / 张。",
  "Create a 2K 16:9 character reference sheet with a close-up portrait and a full-body view across 9 human and animal character styles ($0.05 flat per sheet).": "创建包含近景特写与全身视图的 2K 16:9 角色设定表，支持 9 种人类与动物角色类型，统一 $0.05 / 张。",
  "Optional character direction (up to 4,000 characters). Mapped to upstream brief.": "可选角色方向描述（最多 4,000 字符），将映射到上游 brief 字段。",
  "Character type: human (normal=Average, freak=Bold, total=Extreme) or animal (insects, frogs, cats, dogs, capybaras, birds).": "角色类型：人类 3 档（normal=自然、freak=个性、total=极致）或动物 6 档（insects、frogs、cats、dogs、capybaras、birds）。",
  "Optional up to 4 public JPEG/PNG/WebP URLs: 1st image guides character identity, 2nd to 4th guide clothing, footwear, or items.": "可选最多 4 张公网非动图 JPEG/PNG/WebP URL：第 1 张用于锁定人物身份脸型，第 2–4 张用于参考服饰、鞋履或道具。",
  "Optional character-selection seed from 0 to 1,000,000 (0 = auto random seed).": "可选角色选择种子，范围 0–1,000,000（传 0 时由后台自动生成 1–1,000,000 的随机种子）。",
  "Generate or edit one image with Meta Muse Image 2. Supports quoted typography, up to 10 reference images (@Image1-@Image10), 1K/2K presets, and exact WxH pixel sizes.": "使用 Meta Muse Image 2 生成或编辑单张高清图片，支持双引号精准文字排版、最多 10 张参考图融合（@Image1–@Image10）、1K/2K 比例预设及精确 WxH 像素尺寸。",
  "What to generate or change (1-32,000 characters). Enclose exact text to render in quotes; reference uploaded images as @Image1 through @Image10.": "要生成或修改的画面描述（1–32,000 字符）。需在画面中准确呈现的文字请用英文双引号括起；可通过 @Image1 至 @Image10 引用已上传的参考图。",
  "Optional 1 to 10 public JPEG/PNG/WebP image URLs. Send 1 to edit or up to 10 to blend using @Image1-@Image10 tags.": "可选 1 至 10 张公网可访问的 JPEG/PNG/WebP 图片 URL。传 1 张进入自然语言局部编辑，传 2–10 张可搭配 @Image1–@Image10 标签进行多图融合合成。",
  "Output aspect ratio. Use auto to match the prompt or reference image. Ignored when size is set.": "输出画幅比例；设为 auto 时由模型按提示词或参考图自动决定。设置 size 时本字段被忽略。",
  "Output detail tier (1K or 2K). Applies with a specific aspect_ratio; ignored when size is set.": "输出清晰度档位（1K 或 2K），搭配 aspect_ratio 使用；设置 size 时本字段被忽略。",
  "Optional exact output pixels such as 1280x720 (ratio 1:4 to 4:1, 16-aligned total pixels 262,144 to 4,608,000). Overrides aspect_ratio and resolution. Sizes above 1,069,056 aligned pixels are billed at the 2K tier.": "可选精确输出像素（如 1280x720），要求宽高比在 1:4 至 4:1 之间，且每边向上对齐到 16 倍数后的总像素位于 262,144 至 4,608,000 之间。优先级高于 aspect_ratio 与 resolution；16px 对齐后总像素超过 1,069,056 按 2K 档计费。",
  "Image file format: webp (default), png, or jpeg.": "输出图片格式：webp（默认）、png 或 jpeg。",
  "Required non-empty prompt up to 15,000 characters.": "必填非空提示词，最长 15,000 字符。",
  "Required non-empty prompt describing motion and transition (up to 15,000 characters).": "必填非空提示词，用于描述运动与镜头过渡（最长 15,000 字符）。",
  "Required non-empty prompt coordinating your multimodal references (up to 15,000 characters).": "必填非空提示词，用于协同调度多模态参考素材（最长 15,000 字符）。",
  "Output video duration in seconds (4-30, default 4).": "输出视频时长（秒），支持 4–30 秒整数，默认 4 秒。",
  "Fixed 1080p Full HD output.": "固定输出 1080p 全高清分辨率。",
  "Six fixed aspect ratios (adaptive and auto are not supported).": "六档固定画幅比例（21:9 / 16:9 / 4:3 / 1:1 / 3:4 / 9:16），不支持 adaptive 与 auto。",
  "Optional fixed aspect ratio. Omit to auto-match the closest ratio from the first frame.": "可选固定画幅比例；省略时自动按首帧图片尺寸匹配最接近的支持画幅。",
  "Generate synchronized native audio alongside the video.": "随视频同步生成原生音轨（对白、拟音与环境声）。",
  "Enable intelligent prompt rewriting.": "是否开启提示词智能改写。",
  "Optional webhook URL notified on task completion.": "可选回调地址，任务完成时接收 Webhook 通知。",
  "1 public HTTPS image for first frame, or 2 images for first + last frame.": "1 张公开 HTTPS 首帧图片，或 2 张公开 HTTPS 首尾帧图片。",
  "Explicit first-frame public HTTPS image URL.": "显式首帧公开 HTTPS 图片链接。",
  "Optional last-frame public HTTPS image URL (must be paired with first frame).": "可选尾帧公开 HTTPS 图片链接（须搭配首帧传入）。",
  "Up to 50 public HTTPS reference images.": "最多 50 张公开 HTTPS 参考图片链接。",
  "Up to 10 public HTTPS reference videos (billed at output + total reference video duration).": "最多 10 段公开 HTTPS 参考视频链接（计费时长 = 输出时长 + 所有参考视频时长之和）。",
  "Up to 10 public HTTPS reference audio clips (audio-only reference supported).": "最多 10 段公开 HTTPS 参考音频链接（支持仅传音频参考）。",
  "Required prompt (up to 8,000 characters). Cite reference images in order as @image_1 to @image_6 (each @image_N counts as 13 characters).": "必填提示词（最长 8,000 字符），按传入顺序使用 @image_1 至 @image_6 引用参考图（每个 @image_N 按 13 个字符计）。",
  "1 to 6 public HTTPS reference image URLs (reference_images is also accepted as an alias).": "1 至 6 张公开 HTTPS 参考图片链接（兼容 reference_images 别名）。",
  "Output video duration in integer seconds (3-45, default 5).": "输出视频时长（整数秒），支持 3–45 秒，默认 5 秒。",
  "480p preview resolution or 1080p Full HD output (default 1080p; draft promotion is not supported for reference-to-video).": "480p 预览分辨率或 1080p 全高清成片（默认 1080p；参考生视频不支持 480p 草稿转正）。",
  "Output aspect ratio (default 16:9; auto or adaptive lets the model decide).": "输出画幅比例（默认 16:9；auto 或 adaptive 由模型自动决定，不跟随参考图）。",
};

function localizedSchema(schema, language, context = "request") {
  const localized = structuredClone(schema);
  if (language !== "zh") return localized;

  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.description === "string" && zhDescriptionTranslations[node.description]) {
      node.description = zhDescriptionTranslations[node.description];
    }
    for (const [name, property] of Object.entries(node.properties || {})) {
      if (context === "response" && name === "task_id") {
        property.description = "用于查询任务状态的 APIPod 任务 ID。";
      } else {
        property.description = zhDescriptionTranslations[property.description] || zhSchemaDescriptions[name] || property.description;
      }
      const constraints = [];
      if (property.maxLength !== undefined) constraints.push(`最大字符串长度：${property.maxLength}。`);
      if (property.minLength !== undefined) constraints.push(`最小字符串长度：${property.minLength}。`);
      if (property.minimum !== undefined) constraints.push(`最小值：${property.minimum}。`);
      if (property.maximum !== undefined) constraints.push(`最大值：${property.maximum}。`);
      if (property.exclusiveMinimum !== undefined) constraints.push(`必须大于：${property.exclusiveMinimum}。`);
      if (property.exclusiveMaximum !== undefined) constraints.push(`必须小于：${property.exclusiveMaximum}。`);
      if (property.minItems !== undefined) constraints.push(`最少项目数：${property.minItems}。`);
      if (property.maxItems !== undefined) constraints.push(`最多项目数：${property.maxItems}。`);
      if (constraints.length) {
        property.description = [property.description, ...constraints].filter(Boolean).join(" ");
        for (const key of ["maxLength", "minLength", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "minItems", "maxItems"]) delete property[key];
      }
      visit(property);
    }
    visit(node.items);
    for (const variant of node.oneOf || []) {
      variant.description = zhDescriptionTranslations[variant.description] || variant.description;
      visit(variant);
    }
  };
  visit(localized);
  return localized;
}

function fieldRows(schema, spec, language) {
  schema = resolve(spec, schema);
  const required = new Set(schema.required || []);
  const heading = language === "zh" ? "| 字段 | 类型 | 必填 | 说明 |\n| --- | --- | --- | --- |" : "| Field | Type | Required | Description |\n| --- | --- | --- | --- |";
  const rows = [];
  const visit = (properties, requiredSet, prefix = "") => Object.entries(properties || {}).forEach(([name, raw]) => {
    const field = resolve(spec, raw);
    const qualified = prefix ? `${prefix}.${name}` : name;
    const localized = fieldDescriptions[name]?.[language === "zh" ? 1 : 0];
    const details = [localized || field.description?.replace(/\s+/g, " ").trim()];
    if (field.const !== undefined) details.push(`${language === "zh" ? "固定值" : "Fixed"}: \`${field.const}\``);
    if (field.default !== undefined) details.push(`${language === "zh" ? "默认值" : "Default"}: \`${field.default}\``);
    if (field.enum?.length) details.push(`${language === "zh" ? "可选值" : "Values"}: ${field.enum.map((v) => `\`${v}\``).join(", ")}`);
    if (field.minItems !== undefined || field.maxItems !== undefined) details.push(language === "zh" ? `数量${field.minItems !== undefined ? `至少 ${field.minItems}` : ""}${field.minItems !== undefined && field.maxItems !== undefined ? "，" : ""}${field.maxItems !== undefined ? `最多 ${field.maxItems}` : ""}。` : `Items: ${field.minItems !== undefined ? `minimum ${field.minItems}` : ""}${field.minItems !== undefined && field.maxItems !== undefined ? ", " : ""}${field.maxItems !== undefined ? `maximum ${field.maxItems}` : ""}.`);
    if (field.minimum !== undefined || field.maximum !== undefined) details.push(language === "zh" ? `范围：${field.minimum ?? "不限"}–${field.maximum ?? "不限"}。` : `Range: ${field.minimum ?? "unbounded"}–${field.maximum ?? "unbounded"}.`);
    rows.push(`| \`${qualified}\` | \`${displayType(field)}\` | ${requiredSet.has(name) ? (language === "zh" ? "是" : "Yes") : (language === "zh" ? "否" : "No")} | ${details.filter(Boolean).join(" ").replaceAll("|", "\\|")} |`);
    if (field.properties) visit(field.properties, new Set(field.required || []), qualified);
  });
  visit(schema.properties, required);
  return [heading, ...rows].join("\n");
}

function metaDescription(text, limit = 160) {
  if (text.length <= limit) return text;
  const candidate = text.slice(0, limit + 1);
  const sentenceEnd = Math.max(candidate.lastIndexOf("。"), candidate.lastIndexOf(". "));
  if (sentenceEnd >= 80) return candidate.slice(0, sentenceEnd + 1).trim();
  const wordEnd = candidate.lastIndexOf(" ");
  return `${candidate.slice(0, wordEnd >= 80 ? wordEnd : limit).trim()}...`;
}

function modelIntroductionSections(text, language) {
  const marker = language === "zh"
    ? "在 APIPod 中，公开模型 ID 为"
    : "In APIPod, the public model ID is";
  const markerIndex = text.indexOf(marker);
  if (markerIndex < 0) {
    return { summary: metaDescription(text), support: "" };
  }
  return {
    summary: metaDescription(text.slice(0, markerIndex).trim()),
    support: text.slice(markerIndex).trim(),
  };
}

function requestCodeExamples(route, json) {
  const javascriptPayload = json.split("\n").map((line) => `  ${line}`).join("\n");
  const examples = {
    curl: `curl https://api.apipod.ai${route} \\\n+  -H "Authorization: Bearer $APIPOD_API_KEY" \\\n+  -H "Content-Type: application/json" \\\n+  -d '${json}'`,
    python: `import os\n+import requests\n+\n+payload = ${json.replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None")}\n+\n+response = requests.post(\n+    "https://api.apipod.ai${route}",\n+    headers={\n+        "Authorization": f"Bearer {os.environ['APIPOD_API_KEY']}",\n+        "Content-Type": "application/json",\n+    },\n+    json=payload,\n+    timeout=60,\n+)\n+response.raise_for_status()\n+print(response.json())`,
    go: `package main\n+\n+import (\n+    "bytes"\n+    "encoding/json"\n+    "fmt"\n+    "net/http"\n+    "os"\n+)\n+\n+func main() {\n+    payload := map[string]any{}\n+    if err := json.Unmarshal([]byte(\`${json}\`), &payload); err != nil {\n+        panic(err)\n+    }\n+    body, err := json.Marshal(payload)\n+    if err != nil {\n+        panic(err)\n+    }\n+\n+    req, err := http.NewRequest(http.MethodPost, "https://api.apipod.ai${route}", bytes.NewReader(body))\n+    if err != nil {\n+        panic(err)\n+    }\n+    req.Header.Set("Authorization", "Bearer "+os.Getenv("APIPOD_API_KEY"))\n+    req.Header.Set("Content-Type", "application/json")\n+\n+    resp, err := http.DefaultClient.Do(req)\n+    if err != nil {\n+        panic(err)\n+    }\n+    defer resp.Body.Close()\n+    fmt.Println(resp.Status)\n+}`,
    rust: `use reqwest::Client;\n+use serde_json::json;\n+use std::env;\n+\n+#[tokio::main]\n+async fn main() -> Result<(), Box<dyn std::error::Error>> {\n+    let payload = json!(${json});\n+    let response = Client::new()\n+        .post("https://api.apipod.ai${route}")\n+        .bearer_auth(env::var("APIPOD_API_KEY")?)\n+        .json(&payload)\n+        .send()\n+        .await?\n+        .error_for_status()?;\n+\n+    println!("{}", response.text().await?);\n+    Ok(())\n+}`,
    javascript: `const response = await fetch("https://api.apipod.ai${route}", {\n+  method: "POST",\n+  headers: {\n+    Authorization: \`Bearer \${process.env.APIPOD_API_KEY}\`,\n+    "Content-Type": "application/json",\n+  },\n+  body: JSON.stringify(\n+${javascriptPayload}\n+  ),\n+});\n+\n+if (!response.ok) {\n+  throw new Error(\`APIPod request failed: \${response.status} \${await response.text()}\`);\n+}\n+\n+console.log(await response.json());`,
  };
  return Object.fromEntries(Object.entries(examples).map(([name, source]) => [name, source.replace(/^\+/gm, "")]));
}

function pageBody(page, language) {
  const p = profile(page);
  const zh = language === "zh";
  const introduction = modelIntroductionSections(p[language], language);
  const conditions = [];
  if (page.slug.endsWith("/grok-imagine-i2v")) conditions.push(zh ? "`image_url`/`image_urls` 与 `task_id` 二选一；两种来源不能同时使用。`index` 仅可与 `task_id` 一起使用。" : "Provide either `image_url`/`image_urls` or `task_id`, but not both. `index` is valid only with `task_id`.");
  if (page.slug.includes("reference-to-video") || page.slug.endsWith("minimax-h3-r2v")) conditions.push(zh ? "必须至少提供一种参考素材；图片、视频和音频的数量上限以 API 参数定义为准。" : "Provide at least one reference asset. The per-media limits are defined by the API schema.");
  if (page.slug.endsWith("gemini-omni-r2v")) conditions.push(zh ? "必须提供 1–5 张参考图。" : "Provide between one and five reference images.");
  const isSpicy = /(?:^|[-/])spicy(?:$|[-/])/.test(page.modelId || page.slug);
  const blocks = [];
  if (isSpicy) {
    blocks.push(
      zh
        ? `<Warning title="仅限 18 岁以上成人，适用地区限制">这是该模型的 spicy 版本：接入审核宽松的上游，面向成人向创作，仅面向 18 岁以上成人，不对中国大陆、香港或澳门地区开放。</Warning>`
        : `<Warning title="Adults only (18+) and region-restricted">This is the spicy variant of the model: it routes to a relaxed-moderation upstream for mature-theme creative work and is intended for adult audiences (18+) only. It is not available in mainland China, Hong Kong, or Macau.</Warning>`
    );
  }
  if (conditions.length) {
    blocks.push(`<Warning title=${JSON.stringify(zh ? "条件校验" : "Conditional validation")}>${conditions.join(" ")}</Warning>`);
  }
  const trailing = blocks.length ? `\n\n${blocks.join("\n\n")}\n` : "\n";

  return `---\ntitle: ${JSON.stringify(page.title)}\ndescription: ${JSON.stringify(introduction.summary)}\n---${trailing}`;
}

// 图片任务的 result：普通模型为 URL 字符串，带逐图元数据的模型（图层拆分
// z_index / bounding_box 等）为 {url, …} 对象。
function imageResultSchema() {
  const box = (description) => ({ type: "array", items: { type: "integer" }, minItems: 4, maxItems: 4, description });
  const withMetadata = {
    ...objectSchema({
      url: string("Image URL."),
      z_index: integer("Stacking order; 0 is the base image."),
      bounding_box: {
        ...objectSchema({
          absolute: box("Pixel coordinates [x1, y1, x2, y2]."),
          normalized: box("0-1000 normalized coordinates [x1, y1, x2, y2]."),
        }),
        description: "Layer position on the base image.",
      },
      name: string("Layer name generated by the model."),
      description: string("Description of the layer content."),
    }, ["url"]),
    description: "Image URL with per-image metadata.",
  };
  return {
    type: "array",
    description: IMAGE_RESULT_DESCRIPTION,
    items: { oneOf: [string("Generated image URL."), withMetadata] },
  };
}

function statusResponseSchema(media) {
  const data = {
    task_id: string("Public APIPod task ID."),
    status: string("Public task status.", { enum: ["pending", "processing", "completed", "failed", "cancelled"] }),
    progress: integer("Completion progress when available.", { minimum: 0, maximum: 100 }),
    result: media === "image" ? imageResultSchema() : strings("Generated artifact URLs returned after completion."),
  };
  data.completed_at = integer("Unix completion timestamp in seconds.");
  if (media === "image") {
    data.error_code = string("Stable machine-readable asynchronous error code.");
    data.error_message = string("Client-safe asynchronous error message.");
  } else {
    data.error = string("Client-safe asynchronous error message.");
  }
  data.usage = {
    ...objectSchema({
      prompt_tokens: integer("Prompt token count, present only when the upstream provider reports token usage."),
      completion_tokens: integer("Completion token count, present only when the upstream provider reports token usage."),
      total_tokens: integer("Total token count, present only when the upstream provider reports token usage."),
      cost: { type: "number", description: "Final amount charged for this task, in USD." },
    }, ["cost"]),
    description: "Final usage snapshot for this task; present only when status is completed.",
  };
  return objectSchema({
    code: integer("HTTP status code.", { const: 200 }),
    message: string("Response message.", { const: "success" }),
    data: objectSchema(data, ["task_id", "status"]),
  }, ["code", "message", "data"]);
}

function codeSamples(route, example) {
  const examples = requestCodeExamples(route, JSON.stringify(example, null, 2));
  return [
    { lang: "Shell", label: "cURL", source: examples.curl },
    { lang: "Python", label: "Python", source: examples.python },
    { lang: "Go", label: "Go", source: examples.go },
    { lang: "Rust", label: "Rust", source: examples.rust },
    { lang: "JavaScript", label: "JavaScript", source: examples.javascript },
  ];
}

function mintlifyCreateSpec(page, sourceSpec, language) {
  const found = operation(sourceSpec);
  const requestSchema = configuredSchema(sourceSpec, found.op.requestBody?.content?.["application/json"]?.schema, page, { request: true });
  const example = requestExample(requestSchema, sourceSpec, page);
  const media = found.route.includes("images") ? "image" : "video";
  const taskID = media === "image" ? "img_task_01JEXAMPLE" : "vid_task_01JEXAMPLE";
  const zh = language === "zh";
  const sourceResponse = Object.entries(found.op.responses || {}).find(([code]) => /^2/.test(code))?.[1];
  const sourceResponseSchema = sourceResponse?.content?.["application/json"]?.schema;
  if (!sourceResponseSchema) throw new Error(`Configured response schema missing for ${page.modelId}`);
  const responseSchema = configuredSchema(sourceSpec, sourceResponseSchema, page);
  return {
    openapi: "3.1.0",
    info: { title: `${page.title} API`, version: "1.0.0", description: profile(page)[language] },
    servers: [{ url: "https://api.apipod.ai", description: zh ? "生产环境" : "Production" }],
    paths: {
      [found.route]: {
        [found.method]: {
          summary: zh ? "创建生成任务" : "Create Generation Task",
          description: profile(page)[language],
          operationId: `create-${page.slug.replaceAll("/", "-")}`,
          tags: [page.title],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: localizedSchema(requestSchema, language), example } },
          },
          responses: {
            "200": {
              description: zh ? "任务已受理" : "Task accepted",
              content: {
                "application/json": {
                  schema: localizedSchema(responseSchema, language, "response"),
                  example: { code: 200, message: "success", data: { task_id: taskID } },
                },
              },
            },
          },
          "x-codeSamples": codeSamples(found.route, example),
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "APIPod API key",
          description: zh ? "在 Authorization 请求头中使用 Bearer APIPod_API_KEY。" : "Use your APIPod API key as a Bearer token in the Authorization header.",
        },
      },
    },
  };
}

function mintlifyQuerySpec(page, sourceSpec, language) {
  const found = operation(sourceSpec);
  const media = page.slug.includes("image") ? "image" : "video";
  const taskID = media === "image" ? "img_task_01JEXAMPLE" : "vid_task_01JEXAMPLE";
  const resultURL = media === "image" ? "https://cdn.example.com/generated.png" : "https://cdn.example.com/generated.mp4";
  const zh = language === "zh";
  return {
    openapi: "3.1.0",
    info: { title: `${zh ? (media === "image" ? "查询图片任务" : "查询视频任务") : page.title} API`, version: "1.0.0" },
    servers: [{ url: "https://api.apipod.ai", description: zh ? "生产环境" : "Production" }],
    paths: {
      [found.route]: {
        [found.method]: {
          summary: zh ? "查询生成任务" : "Get Generation Task",
          operationId: `get-${page.slug}`,
          tags: [zh ? (media === "image" ? "图片任务" : "视频任务") : (media === "image" ? "Image tasks" : "Video tasks")],
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "task_id", in: "path", required: true, description: zh ? "创建接口返回的 APIPod 异步任务 ID。" : "APIPod asynchronous task ID returned by the create endpoint.", schema: { type: "string" }, example: taskID }],
          responses: {
            "200": {
              description: zh ? "任务状态" : "Task status",
              content: {
                "application/json": {
                  schema: localizedSchema(statusResponseSchema(media), language, "response"),
                  example: { code: 200, message: "success", data: { task_id: taskID, status: "completed", progress: 100, result: [resultURL], completed_at: 1786358400, usage: { completion_tokens: 123, total_tokens: 456, cost: 0.053 } } },
                },
              },
            },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "APIPod API key",
          description: zh ? "在 Authorization 请求头中使用 Bearer APIPod_API_KEY。" : "Use your APIPod API key as a Bearer token in the Authorization header.",
        },
      },
    },
  };
}

const mintlifySpecDir = path.join(root, "api-reference/openapi");
await fs.mkdir(mintlifySpecDir, { recursive: true });

async function readSourceSpec(slug) {
  const basename = slug.replaceAll("/", "--");
  for (const candidate of [
    path.join(root, "api-reference/specs", `${basename}.yaml.txt`),
    path.join(root, "api-reference/openapi", `${basename}.yaml`),
  ]) {
    try {
      return YAML.parse(await fs.readFile(candidate, "utf8"));
    } catch {
      // Try the normalized OpenAPI source when a legacy raw snapshot is absent.
    }
  }
  throw new Error(`Source OpenAPI snapshot missing for ${slug}`);
}

const syncOnlyPrefixes = (process.env.SYNC_ONLY || "").split(",").map((item) => item.trim()).filter(Boolean);
const inSyncScope = (modelID) => !syncOnlyPrefixes.length || syncOnlyPrefixes.some((prefix) => String(modelID || "").startsWith(prefix));

const targetModelPages = manifest.pages.filter(
  (item) => item.schema && !item.handwritten && !item.slug.startsWith("query-") && inSyncScope(item.modelId)
);

async function writePreservingCustomBody(targetPath, generatedContent) {
  let finalContent = generatedContent;
  try {
    const existing = await fs.readFile(targetPath, "utf8");
    const existingBody = existing.replace(/^---[\s\S]*?---\s*/, "").trim();
    const isAutoConditionOnly =
      existingBody.startsWith('<Warning title="Conditional validation">') ||
      existingBody.startsWith('<Warning title="条件校验">');
    if (existingBody && !isAutoConditionOnly) {
      const generatedFrontmatter = generatedContent.match(/^---[\s\S]*?---/)?.[0];
      if (generatedFrontmatter) {
        finalContent = `${generatedFrontmatter}\n\n${existingBody}\n`;
      }
    }
  } catch {
    // New page; write generatedContent directly.
  }
  await fs.writeFile(targetPath, finalContent);
}

for (const page of targetModelPages) {
  const spec = await readSourceSpec(page.slug);
  const found = operation(spec);
  const mintlifySpecName = `${page.slug.replaceAll("/", "--")}.yaml`;
  const zhMintlifySpecName = mintlifySpecName.replace(/\.yaml$/, ".zh.yaml");
  await fs.writeFile(path.join(mintlifySpecDir, mintlifySpecName), YAML.stringify(mintlifyCreateSpec(page, spec, "en")));
  await fs.writeFile(path.join(mintlifySpecDir, zhMintlifySpecName), YAML.stringify(mintlifyCreateSpec(page, spec, "zh")));
  const addOpenAPI = (source, specName) => {
    const openapiTarget = `api-reference/openapi/${specName} ${found.method.toUpperCase()} ${found.route}`;
    return source.replace(/^description: .*$/m, `$&\nopenapi: ${JSON.stringify(openapiTarget)}`);
  };
  await fs.mkdir(path.dirname(path.join(root, `${page.slug}.mdx`)), { recursive: true });
  await fs.mkdir(path.dirname(path.join(root, `zh-CN/${page.slug}.mdx`)), { recursive: true });
  await writePreservingCustomBody(path.join(root, `${page.slug}.mdx`), addOpenAPI(pageBody(page, "en"), mintlifySpecName));
  await writePreservingCustomBody(path.join(root, `zh-CN/${page.slug}.mdx`), addOpenAPI(pageBody(page, "zh"), zhMintlifySpecName));
}

function queryPageWithInlineApiReference(page, language, spec) {
  const found = operation(spec);
  const response = Object.entries(found.op.responses || {}).find(([code]) => /^2/.test(code))?.[1];
  const responseSchema = resolve(spec, response?.content?.["application/json"]?.schema);
  const zh = language === "zh";
  const media = page.slug.includes("image") ? (zh ? "图片" : "image") : (zh ? "视频" : "video");
  const exampleTask = page.slug.includes("image") ? "img_task_01JEXAMPLE" : "vid_task_01JEXAMPLE";
  return `---\ntitle: ${JSON.stringify(zh ? `查询${media}任务` : `Query ${media} task`)}\ndescription: ${JSON.stringify(zh ? `使用 task_id 查询异步${media}生成任务的状态、进度、结果和错误信息。` : `Retrieve status, progress, results, and errors for an asynchronous ${media} generation task by task_id.`)}\n---\n\n**${zh ? "接口" : "Endpoint"}:** \`GET ${found.route}\`\n\n${zh ? `创建${media}任务后，使用响应中的 \`task_id\` 调用本接口。任务完成前可以按合理间隔轮询；生产环境优先在创建请求中设置 \`callback_url\`。` : `After creating a ${media} task, call this endpoint with the returned \`task_id\`. Poll at a reasonable interval until the task reaches a terminal state; for production workloads, prefer \`callback_url\` on the create request.`}\n\n## ${zh ? "路径参数" : "Path parameter"}\n\n| ${zh ? "字段" : "Field"} | ${zh ? "类型" : "Type"} | ${zh ? "必填" : "Required"} | ${zh ? "说明" : "Description"} |\n| --- | --- | --- | --- |\n| \`task_id\` | \`string\` | ${zh ? "是" : "Yes"} | ${zh ? "创建接口返回的异步任务 ID。" : "Asynchronous task ID returned by the create endpoint."} |\n\n## cURL\n\n\`\`\`bash\ncurl https://api.apipod.ai${found.route.replace("{task_id}", exampleTask)} \\\n  -H "Authorization: Bearer $APIPOD_API_KEY"\n\`\`\`\n\n## ${zh ? "任务状态" : "Task statuses"}\n\n| \`status\` | ${zh ? "含义" : "Meaning"} | ${zh ? "建议动作" : "Recommended action"} |\n| --- | --- | --- |\n| \`pending\` | ${zh ? "任务正在排队。" : "The task is queued."} | ${zh ? "继续等待或轮询。" : "Wait and poll again."} |\n| \`processing\` | ${zh ? "提供商正在生成。" : "The provider is generating the result."} | ${zh ? "继续等待或轮询。" : "Wait and poll again."} |\n| \`completed\` | ${zh ? "任务完成，结果位于 \`data.result\`。" : "The task completed; outputs are in \`data.result\`."} | ${zh ? "下载并持久化结果。" : "Download and persist the outputs."} |\n| \`failed\` | ${zh ? "任务失败。" : "The task failed."} | ${zh ? "检查错误字段和请求日志。" : "Inspect the error fields and request log."} |\n| \`cancelled\` | ${zh ? "任务已取消。" : "The task was cancelled."} | ${zh ? "停止轮询。" : "Stop polling."} |\n\n## ${zh ? "响应体" : "Response body"}\n\n${fieldRows(responseSchema, spec, language)}\n\n## ${zh ? "完成响应示例" : "Completed response example"}\n\n\`\`\`json\n{\n  "code": 200,\n  "message": "success",\n  "data": {\n    "task_id": "${exampleTask}",\n    "status": "completed",\n    "progress": 100,\n    "result": [\n      "https://cdn.example.com/generated.${page.slug.includes("image") ? "png" : "mp4"}"\n    ]\n  }\n}\n\`\`\`\n`;
}

// 查询页的手写补充章节（用量与费用、图片元数据等）放在 scripts/query-pages/
// <slug>.<en|zh>.md，生成时接在任务状态表之后；请改那里，不要改生成的 .mdx。
async function queryPageSections(page, language) {
  try {
    return (await fs.readFile(path.join(root, "scripts/query-pages", `${page.slug}.${language}.md`), "utf8")).trim();
  } catch {
    return "";
  }
}

function queryPage(page, language, sections = "") {
  const zh = language === "zh";
  const media = page.slug.includes("image") ? (zh ? "图片" : "image") : (zh ? "视频" : "video");
  return `---\ntitle: ${JSON.stringify(zh ? `查询${media}任务` : `Query ${media} task`)}\ndescription: ${JSON.stringify(zh ? `使用 task_id 查询异步${media}生成任务的状态、进度、结果和错误信息。` : `Retrieve status, progress, results, and errors for an asynchronous ${media} generation task by task_id.`)}\n---\n\n${zh ? `创建${media}任务后，使用响应中的 \`task_id\` 调用本接口。任务完成前可以按合理间隔轮询；生产环境优先在创建请求中设置 \`callback_url\`。` : `After creating a ${media} task, call this endpoint with the returned \`task_id\`. Poll at a reasonable interval until the task reaches a terminal state; for production workloads, prefer \`callback_url\` on the create request.`}\n\n## ${zh ? "任务状态" : "Task statuses"}\n\n| \`status\` | ${zh ? "含义" : "Meaning"} | ${zh ? "建议动作" : "Recommended action"} |\n| --- | --- | --- |\n| \`pending\` | ${zh ? "任务正在排队。" : "The task is queued."} | ${zh ? "继续等待或轮询。" : "Wait and poll again."} |\n| \`processing\` | ${zh ? "提供商正在生成。" : "The provider is generating the result."} | ${zh ? "继续等待或轮询。" : "Wait and poll again."} |\n| \`completed\` | ${zh ? "任务完成，结果位于 \`data.result\`。" : "The task completed; outputs are in \`data.result\`."} | ${zh ? "下载并持久化结果。" : "Download and persist the outputs."} |\n| \`failed\` | ${zh ? "任务失败。" : "The task failed."} | ${zh ? "检查错误字段和请求日志。" : "Inspect the error fields and request log."} |\n| \`cancelled\` | ${zh ? "任务已取消。" : "The task was cancelled."} | ${zh ? "停止轮询。" : "Stop polling."} |\n${sections ? `\n${sections}\n` : ""}`;
}

const targetQueryPages = syncOnlyPrefixes.length ? [] : manifest.pages.filter((item) => item.slug.startsWith("query-"));
for (const page of targetQueryPages) {
  const spec = await readSourceSpec(page.slug);
  const found = operation(spec);
  const mintlifySpecName = `${page.slug}.yaml`;
  const zhMintlifySpecName = mintlifySpecName.replace(/\.yaml$/, ".zh.yaml");
  await fs.writeFile(path.join(mintlifySpecDir, mintlifySpecName), YAML.stringify(mintlifyQuerySpec(page, spec, "en")));
  await fs.writeFile(path.join(mintlifySpecDir, zhMintlifySpecName), YAML.stringify(mintlifyQuerySpec(page, spec, "zh")));
  const addOpenAPI = (source, specName) => {
    const openapiTarget = `api-reference/openapi/${specName} ${found.method.toUpperCase()} ${found.route}`;
    return source.replace(/^description: .*$/m, `$&\nopenapi: ${JSON.stringify(openapiTarget)}`);
  };
  await fs.mkdir(path.dirname(path.join(root, `${page.slug}.mdx`)), { recursive: true });
  await fs.mkdir(path.dirname(path.join(root, `zh-CN/${page.slug}.mdx`)), { recursive: true });
  await fs.writeFile(path.join(root, `${page.slug}.mdx`), addOpenAPI(queryPage(page, "en", await queryPageSections(page, "en")), mintlifySpecName));
  await fs.writeFile(path.join(root, `zh-CN/${page.slug}.mdx`), addOpenAPI(queryPage(page, "zh", await queryPageSections(page, "zh")), zhMintlifySpecName));
}

const modelPageCount = targetModelPages.length;
const taskPageCount = targetQueryPages.length;
console.log(`Enhanced ${modelPageCount} model pages and ${taskPageCount} task-query pages with localized English and Simplified Chinese OpenAPI sources.`);
